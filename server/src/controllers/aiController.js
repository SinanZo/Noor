const QuranEmbedding = require('../models/QuranEmbedding');
const HadithEmbedding = require('../models/HadithEmbedding');
const { OpenAI } = require('openai');

// Initialize OpenAI client
let openai;
try {
  if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
} catch (error) {
  console.error('OpenAI initialization failed:', error.message);
}

async function embedQuery(text) {
  const model = process.env.OPENAI_EMBEDDINGS_MODEL || 'text-embedding-3-large';
  const response = await openai.embeddings.create({
    model,
    input: text,
  });
  return response.data[0].embedding;
}

/**
 * @desc    Ask AI a question about Islam with Quran and Hadith references
 * @route   POST /api/ai/ask
 * @access  Public
 */
exports.askAI = async (req, res) => {
  try {
    const q = typeof req.body?.q === 'string' ? req.body.q.trim() : '';
    
    if (!q || q.length > 1000) {
      return res.status(400).json({
        success: false,
        error: 'Question must contain 1–1000 characters'
      });
    }

    // Check if OpenAI is configured
    if (process.env.NOOR_AI_ENABLED !== 'true' || !openai) {
      return res.status(503).json({ success: false, error: 'AI service unavailable' });
    }

    // Generate embedding for question
    const queryVector = await embedQuery(q);
    
    // Search Quran embeddings
    let quranResults = [];
    try {
      quranResults = await QuranEmbedding.aggregate([
        {
          $vectorSearch: {
            index: 'quran_embeddings_index',
            path: 'embedding',
            queryVector: queryVector,
            numCandidates: 200,
            limit: 6,
          },
        },
        {
          $project: {
            surah: 1,
            ayah: 1,
            text: 1,
            score: { $meta: 'vectorSearchScore' },
          },
        },
      ]);
    } catch (vectorErr) {
      console.warn('Quran vector search failed, falling back to empty results:', vectorErr.message);
    }
    
    // Search Hadith embeddings
    let hadithResults = [];
    try {
      hadithResults = await HadithEmbedding.aggregate([
        {
          $vectorSearch: {
            index: 'hadith_embeddings_index',
            path: 'embedding',
            queryVector: queryVector,
            numCandidates: 200,
            limit: 6,
          },
        },
        {
          $project: {
            refId: 1,
            collection: 1,
            book: 1,
            number: 1,
            text: 1,
            score: { $meta: 'vectorSearchScore' },
          },
        },
      ]);
    } catch (vectorErr) {
      console.warn('Hadith vector search failed, falling back to empty results:', vectorErr.message);
    }
    
    // Fail closed if retrieval has no evidence. Never fabricate a sourced answer.
    if (!quranResults.length && !hadithResults.length) {
      return res.status(503).json({ success: false, error: 'Source retrieval unavailable' });
    }

    // Build context
    const contextQuran = quranResults
      .map(r => `QURAN (${r.surah}:${r.ayah}) ${r.text}`)
      .join('\n\n');
    
    const contextHadith = hadithResults
      .map(r => `HADITH [${r.collection} ${r.book}:${r.number}] ${r.text}`)
      .join('\n\n');
    
    // System prompt
    const systemPrompt = `You are an Islamic assistant. Base answers ONLY on the provided Quran ayat and authentic hadith excerpts.
- Always cite sources inline: (2:255) for Quran, and [Bukhari 1:2] for hadith.
- If the question requires scholarly judgement, say: "Consult a qualified scholar."
- Answer briefly and clearly in the user's language (Arabic if Arabic input detected).
- Distinguish between facts from sources and scholarly opinions.`;
    
    // User prompt with context
    const userContent = `Question:\n${q}\n\nQuran passages:\n${contextQuran || 'None'}\n\nHadith passages:\n${contextHadith || 'None'}\n\nCompose a concise answer with citations.`;
    
    // Call OpenAI API
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      temperature: 0.2,
      max_tokens: 1000,
    });
    
    const answer = completion.choices[0]?.message?.content?.trim();
    if (!answer) return res.status(503).json({ success: false, error: 'AI service unavailable' });
    
    res.json({
      success: true,
      answer,
      quranRefs: quranResults.map(r => ({
        surah: r.surah,
        ayah: r.ayah,
        score: r.score,
      })),
      hadithRefs: hadithResults.map(r => ({
        refId: r.refId,
        collection: r.collection,
        book: r.book,
        number: r.number,
        score: r.score,
      })),
      model
    });

  } catch (error) {
    console.error('AI request failed');
    res.status(500).json({
      success: false,
      error: 'Failed to process AI request'
    });
  }
};

module.exports = exports;

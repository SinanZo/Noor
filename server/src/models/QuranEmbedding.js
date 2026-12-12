const mongoose = require('mongoose');

// Matches the existing controller's retrieval contract. Data ingestion and
// vector-search index provisioning are separate, explicitly gated operations.
const schema = new mongoose.Schema({
  surah: { type: Number, required: true, min: 1, max: 114 },
  ayah: { type: Number, required: true, min: 1 },
  text: { type: String, required: true },
  embedding: { type: [Number], required: true },
}, { timestamps: true });
schema.index({ surah: 1, ayah: 1 }, { unique: true });
module.exports = mongoose.models.QuranEmbedding || mongoose.model('QuranEmbedding', schema, 'quran_embeddings');

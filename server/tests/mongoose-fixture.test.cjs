const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const QuranEmbedding = require('../src/models/QuranEmbedding');
const HadithEmbedding = require('../src/models/HadithEmbedding');

test('Mongoose upgrade preserves embedding model persistence in isolated fixture', async () => {
  // Deliberately fixed local URI; never access a deployment database.
  await mongoose.connect('mongodb://127.0.0.1:27017/noor_ci_fixture', { serverSelectionTimeoutMS: 10000 });
  try {
    await QuranEmbedding.init();
    await HadithEmbedding.init();
    const q = await QuranEmbedding.create({ surah: 1, ayah: 1, text: 'TEST FIXTURE ONLY — NOT SCRIPTURE', embedding: [0.1, 0.2] });
    const h = await HadithEmbedding.create({ refId: 'ci-fixture', collection: 'TEST', book: 1, number: '1', text: 'TEST FIXTURE ONLY — NOT HADITH', embedding: [0.2, 0.1] });
    assert.deepEqual((await QuranEmbedding.findById(q._id).lean()).embedding, [0.1, 0.2]);
    assert.equal((await HadithEmbedding.findById(h._id).lean()).refId, 'ci-fixture');
    await QuranEmbedding.updateOne({ _id: q._id }, { $set: { embedding: [0.3, 0.4] } });
    assert.deepEqual((await QuranEmbedding.findById(q._id).lean()).embedding, [0.3, 0.4]);
    await QuranEmbedding.deleteOne({ _id: q._id });
    await HadithEmbedding.deleteOne({ _id: h._id });
    assert.equal(await QuranEmbedding.countDocuments(), 0);
    assert.equal(await HadithEmbedding.countDocuments(), 0);
  } finally {
    await mongoose.disconnect();
  }
});

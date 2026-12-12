const { test } = require('node:test');
const assert = require('node:assert/strict');
const { askAI } = require('../src/controllers/aiController');
function response() { return { code: 200, body: null, status(code) { this.code=code; return this; }, json(body) { this.body=body; return this; } }; }
test('disabled service does not produce a mock answer', async () => {
  delete process.env.NOOR_AI_ENABLED;
  const res=response(); await askAI({body:{q:'Question'}},res);
  assert.equal(res.code,503); assert.equal(res.body.success,false); assert.equal(res.body.answer,undefined);
});
test('invalid and oversized questions are rejected before provider access', async () => {
  for(const q of ['',{},'a'.repeat(1001)]) {
    const res=response(); await askAI({body:{q}},res);
    assert.equal(res.code,400);
  }
});

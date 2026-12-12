const { test } = require('node:test');
const assert = require('node:assert/strict');
const { authenticate } = require('../src/lib/auth-client');
test('rejects missing and insecure configuration before transmitting credentials', async () => {
  for (const url of ['', 'http://example.invalid/api/v1', 'https://example.invalid/other', 'https://user:pass@example.invalid/api/v1']) {
    await assert.rejects(authenticate(url, 'test@example.invalid', 'fake', async () => { assert.fail('unexpected network call'); }), /Secure API configuration/);
  }
});
test('uses the existing login contract and retains only intended session fields', async () => {
  const session = await authenticate('https://example.invalid/api/v1/', ' test@example.invalid ', 'fake', async (url, options) => {
    assert.equal(url, 'https://example.invalid/api/v1/auth/login');
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.deepEqual(JSON.parse(options.body), { email: 'test@example.invalid', password: 'fake' });
    return { ok: true, json: async () => ({ success: true, token: 'fixture', user: { id: '1', email: 'test@example.invalid', name: 'Test', role: 'admin' } }) };
  });
  assert.deepEqual(session, { token: 'fixture', user: { id: '1', email: 'test@example.invalid', name: 'Test' } });
});
test('rejects invalid credentials and malformed success responses', async () => {
  await assert.rejects(authenticate('https://example.invalid/api/v1', 'test@example.invalid', 'fake', async () => ({ ok: false })), /Sign-in failed/);
  await assert.rejects(authenticate('https://example.invalid/api/v1', 'test@example.invalid', 'fake', async () => ({ ok: true, json: async () => ({ success: true, user: {} }) })), /Invalid authentication response/);
});

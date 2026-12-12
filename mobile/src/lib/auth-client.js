// Explicitly configured HTTPS API; credentials never enter logs or storage.
async function authenticate(base, email, password, fetchImpl = fetch, signal) {
  let url;
  try { url = new URL(base); } catch { throw new Error('Secure API configuration is required'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || !url.pathname.replace(/\/$/, '').endsWith('/api/v1')) {
    throw new Error('Secure API configuration is required');
  }
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) throw new Error('Enter your email and password');
  const endpoint = url.href.replace(/\/$/, '') + '/auth/login';
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: email.trim(), password }),
    redirect: 'error',
    signal,
  });
  if (!response.ok) throw new Error('Sign-in failed');
  const data = await response.json();
  if (data?.success !== true || typeof data.token !== 'string' || !data.token || typeof data.user?.email !== 'string' || typeof data.user?.id !== 'string') {
    throw new Error('Invalid authentication response');
  }
  return { token: data.token, user: { id: data.user.id, email: data.user.email, name: typeof data.user.name === 'string' ? data.user.name : undefined } };
}
module.exports = { authenticate };

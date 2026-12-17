// Start the server with a TEST database, then run: npm test
import test from 'node:test';
import assert from 'node:assert';
const base = 'http://localhost:5000/api';
const call = async (path, method = 'GET', body, token) => {
  const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
};
const account = (tag) => ({ name: tag, email: `${tag}.${Date.now()}@test.com`, password: 'secret1' });
const register = async (tag) => (await call('/auth/register', 'POST', account(tag))).data;
const item = { title: 'Books', category: 'Books', quantity: '5', location: 'Tirupati' };

test('register and login validation', async () => {
  const user = account('auth');
  assert.equal((await call('/auth/register', 'POST', { ...user, password: '123' })).status, 400);
  assert.equal((await call('/auth/register', 'POST', user)).status, 201);
  assert.equal((await call('/auth/register', 'POST', user)).status, 409);
  assert.equal((await call('/auth/login', 'POST', { email: user.email, password: 'wrong00' })).status, 401);
  assert.equal((await call('/auth/login', 'POST', user)).status, 200);
});

test('donation validation and ownership', async () => {
  const [donor, other] = [await register('owner'), await register('other')];
  assert.equal((await call('/donations', 'POST', { ...item, title: '' }, donor.token)).status, 400);
  assert.equal((await call('/donations', 'POST', { ...item, category: 'Cars' }, donor.token)).status, 400);
  const post = await call('/donations', 'POST', item, donor.token);
  assert.equal(post.status, 201);
  const path = `/donations/${post.data._id}`;
  assert.equal((await call(path + '/claim', 'PATCH', null, donor.token)).status, 409);
  assert.equal((await call(path, 'DELETE', null, other.token)).status, 404);
  assert.equal((await call(path, 'DELETE', null, donor.token)).status, 204);
});

test('drive publish, list and remove', async () => {
  const [owner, other] = [await register('organiser'), await register('visitor')];
  const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const drive = await call('/drives', 'POST', { title: 'Test drive', items: 'Books', venue: 'Tirupati', contact: 'test', date }, owner.token);
  assert.equal(drive.status, 201);
  assert.ok((await call('/drives')).data.some((d) => d._id === drive.data._id));
  assert.equal((await call(`/drives/${drive.data._id}`, 'DELETE', null, other.token)).status, 404);
  assert.equal((await call(`/drives/${drive.data._id}`, 'DELETE', null, owner.token)).status, 204);
});
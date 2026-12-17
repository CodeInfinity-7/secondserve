// Start the server first, then run: npm test
import test from 'node:test';
import assert from 'node:assert';
const api = 'http://localhost:5000/api';
const call = async (path, method = 'GET', body, token) => {
  const res = await fetch(api + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
};
const user = async (tag) => (await call('/auth/register', 'POST', { name: tag, email: `${tag}${Date.now()}@test.com`, password: 'secret1' })).data;

test('blocks posting without login', async () => assert.equal((await call('/donations', 'POST', {})).status, 401));

test('claim, waitlist, auto-promotion, collect, repeat, certificate', async () => {
  const [donor, a, b] = [await user('donor'), await user('a'), await user('b')];
  const post = await call('/donations', 'POST', { title: 'Rice', category: 'Food', quantity: '10', location: 'Tirupati', lat: 13.63, lng: 79.42, repeat: 'daily' }, donor.token);
  assert.equal(post.status, 201);
  const path = `/donations/${post.data._id}`;
  assert.equal((await call(path + '/claim', 'PATCH', null, a.token)).status, 200);
  assert.equal((await call(path + '/claim', 'PATCH', null, b.token)).status, 409);
  assert.equal((await call(path + '/waitlist', 'POST', null, b.token)).data.waitlistCount, 1);
  assert.equal((await call(path + '/messages', 'GET', null, a.token)).status, 409);
  const moved = await call(path + '/unclaim', 'PATCH', null, a.token);
  assert.equal(moved.data.claimedBy, b.user.id);
  assert.equal(moved.data.waitlistCount, 0);
  assert.equal((await call(path + '/accept', 'PATCH', null, donor.token)).data.status, 'claimed');
  assert.equal((await fetch(api + path + '/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${b.token}` }, body: '{"text":"hi"}' })).status, 201);
  assert.equal((await call(path + '/messages', 'GET', null, donor.token)).data.messages.length, 1);
  assert.equal((await call(path + '/collected', 'PATCH', null, donor.token)).data.status, 'collected');
  assert.equal((await call(path + '/certificate', 'GET', null, donor.token)).data.receiver, 'b');
  assert.equal((await call('/donations/mine', 'GET', null, donor.token)).data.posted.length, 2);
  assert.ok((await call('/donations?lat=13.63&lng=79.42&km=5')).data.length >= 1);
});
// Needs a MongoDB *replica set* (publishing uses transactions), e.g. a free Atlas cluster:
//   MONGODB_TEST_URI="mongodb+srv://.../wishcraft_test" npm test
// Skipped automatically when MONGODB_TEST_URI is not set. NOT executed in the authoring sandbox.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setTokenVerifier } from '../src/middleware/auth.middleware.js';
import { Template } from '../src/modules/templates/template.model.js';
import { templates } from '../src/modules/templates/seed.data.js';

const uri = process.env.MONGODB_TEST_URI;
const opts = { skip: !uri && 'MONGODB_TEST_URI not set' };
const app = createApp();
const as = (uid) => ({ Authorization: `Bearer ${uid}` });

before(async () => {
  if (!uri) return;
  setTokenVerifier(async (t) => ({ uid: t, email: `${t}@test.dev`, name: t, firebase: { sign_in_provider: 'password' } }));
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await mongoose.syncIndexes();
  for (const t of templates) await Template.create(t);
});
after(async () => { if (uri) { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); } });

async function createSite(uid, templateId = 'birthday_001') {
  const r = await request(app).post('/api/v1/websites').set(as(uid)).send({ templateId });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return r.body.data;
}

test('user cannot read, edit, delete or publish another user\'s website', opts, async () => {
  const site = await createSite('alice');
  const id = site.id;
  assert.equal((await request(app).get(`/api/v1/websites/${id}`).set(as('bob'))).status, 404);
  assert.equal((await request(app).patch(`/api/v1/websites/${id}`).set(as('bob')).send({ title: 'x' })).status, 404);
  assert.equal((await request(app).delete(`/api/v1/websites/${id}`).set(as('bob'))).status, 404);
  assert.equal((await request(app).post(`/api/v1/websites/${id}/publish`).set(as('bob')).send({ slug: 'bobs-try' })).status, 404);
  const list = await request(app).get('/api/v1/websites').set(as('bob'));
  assert.deepEqual(list.body.data, []);
});

test('free plan cannot use premium templates', opts, async () => {
  const r = await request(app).post('/api/v1/websites').set(as('carol')).send({ templateId: 'birthday_004' });
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'PREMIUM_REQUIRED');
});

test('unpublished websites are not public; draft edits do not change the live snapshot; slugs are unique', opts, async () => {
  const site = await createSite('dave');
  assert.equal((await request(app).get('/api/v1/public/dave-party')).status, 404);

  const pub = await request(app).post(`/api/v1/websites/${site.id}/publish`).set(as('dave')).send({ slug: 'dave-party' });
  assert.equal(pub.status, 200, JSON.stringify(pub.body));
  let live = await request(app).get('/api/v1/public/dave-party'); // no auth header
  assert.equal(live.status, 200);
  const originalTitle = live.body.data.document.sections[0].data.title;

  const doc = structuredClone(site.document);
  doc.sections[0].data.title = 'Edited draft title';
  assert.equal((await request(app).patch(`/api/v1/websites/${site.id}`).set(as('dave')).send({ document: doc })).status, 200);
  live = await request(app).get('/api/v1/public/dave-party');
  assert.equal(live.body.data.document.sections[0].data.title, originalTitle);

  const other = await createSite('erin');
  const dup = await request(app).post(`/api/v1/websites/${other.id}/publish`).set(as('erin')).send({ slug: 'dave-party' });
  assert.equal(dup.status, 409);

  await request(app).post(`/api/v1/websites/${site.id}/unpublish`).set(as('dave'));
  assert.equal((await request(app).get('/api/v1/public/dave-party')).status, 404);
});

test('free plan allows only one published website', opts, async () => {
  const a = await createSite('frank'); const b = await createSite('frank');
  assert.equal((await request(app).post(`/api/v1/websites/${a.id}/publish`).set(as('frank')).send({ slug: 'frank-one' })).status, 200);
  const second = await request(app).post(`/api/v1/websites/${b.id}/publish`).set(as('frank')).send({ slug: 'frank-two' });
  assert.equal(second.status, 403);
  assert.equal(second.body.error.code, 'PLAN_LIMIT');
});

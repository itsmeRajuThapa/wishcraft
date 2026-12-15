
import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import { createApp } from '../src/app.js';
import {
  setTokenVerifier,
} from '../src/middleware/auth.middleware.js';

const app = createApp();

test('health check', async () => {
  const res = await request(app).get('/health');

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: 'ok' });
});

const protectedRoutes = [
  ['get', '/api/v1/users/me'],
  ['get', '/api/v1/templates'],
  ['get', '/api/v1/websites'],
  ['post', '/api/v1/websites'],
  ['patch', '/api/v1/websites/507f1f77bcf86cd799439011'],
  ['delete', '/api/v1/websites/507f1f77bcf86cd799439011'],
  ['post', '/api/v1/websites/507f1f77bcf86cd799439011/publish'],
  ['post', '/api/v1/media/signature'],
  ['get', '/api/v1/websites/507f1f77bcf86cd799439011/analytics'],
];

for (const [method, path] of protectedRoutes) {
  test(`${method.toUpperCase()} ${path} requires authentication`, async () => {
    const res = await request(app)[method](path);

    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'UNAUTHORIZED');
  });
}

test('invalid Firebase token is rejected', async (t) => {
  setTokenVerifier(async () => {
    throw new Error('Invalid token');
  });

  t.after(() => {
    setTokenVerifier(null);
  });

  const res = await request(app)
    .get('/api/v1/users/me')
    .set('Authorization', 'Bearer invalid-token');

  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'UNAUTHORIZED');
});

test('public endpoint rejects malformed slugs', async () => {
  const invalidSlugs = [
    '..%2Fetc',
    'UPPER_case',
    'a'.repeat(60),
  ];

  for (const slug of invalidSlugs) {
    const res = await request(app)
      .get(`/api/v1/public/${slug}`);

    assert.equal(res.status, 404, slug);
  }
});

test('unknown route returns JSON 404', async () => {
  const res = await request(app).get('/api/v1/nope');

  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});

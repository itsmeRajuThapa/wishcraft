import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSlug } from '../src/utils/slug.js';

test('accepts good slugs', () => { assert.equal(validateSlug('sarah-birthday'), null); assert.equal(validateSlug('abc'), null); });
test('rejects bad slugs', () => {
  for (const s of ['ab', 'Sarah', 'a--b', '-ab', 'ab-', 'has space', 'x'.repeat(41), 'api', 'admin']) {
    assert.notEqual(validateSlug(s), null, s);
  }
});

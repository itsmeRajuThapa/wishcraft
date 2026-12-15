import test from 'node:test';
import assert from 'node:assert/strict';
import { documentSchema, prepareForPublish } from '../src/utils/documentSchema.js';
import { templates } from '../src/modules/templates/seed.data.js';

const base = () => structuredClone(templates[0].defaultDocument);

test('every seeded template is a valid document', () => {
  for (const t of templates) assert.doesNotThrow(() => documentSchema.parse(t.defaultDocument), t.templateId);
});

test('strips angle brackets from text (no markup stored)', () => {
  const d = base(); d.sections[0].data.title = '<script>alert(1)</script>Hi';
  assert.equal(documentSchema.parse(d).sections[0].data.title, 'scriptalert(1)/scriptHi');
});

test('rejects non-Cloudinary and non-https images', () => {
  const d = base(); d.sections[0].data.image = 'https://evil.example/x.png';
  assert.throws(() => documentSchema.parse(d));
  const e = base(); e.sections[0].data.image = 'javascript:alert(1)';
  assert.throws(() => documentSchema.parse(e));
});

test('rejects invalid colors', () => {
  const d = base(); d.theme.primaryColor = 'red';
  assert.throws(() => documentSchema.parse(d));
});

test('unknown section types are tolerated in drafts and dropped on publish', () => {
  const d = base(); d.sections.push({ id: 'x1', type: 'HOLOGRAM', visible: true, data: { a: 1 } });
  const parsed = documentSchema.parse(d);
  const { document } = prepareForPublish({ ...parsed, sections: parsed.sections.map((s) => s.type === 'COUNTDOWN' ? { ...s, data: { ...s.data, date: '2030-01-01T00:00:00.000Z' } } : s) });
  assert.ok(!document.sections.some((s) => s.type === 'HOLOGRAM'));
});

test('publish requires hero title and countdown date', () => {
  const parsed = documentSchema.parse(base()); // countdown date is empty in the raw template
  const { issues } = prepareForPublish(parsed);
  assert.ok(issues.some((i) => /event date/i.test(i)));
  parsed.sections[0].data.title = '';
  assert.ok(prepareForPublish(parsed).issues.some((i) => /heading/i.test(i)));
});

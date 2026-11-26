import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { applyCompanyTheme, companyHex, companyInk, companyTone, reportPrimary } from './companyTheme.js';
import { PDF_BANNER } from './pdfTheme.js';

afterEach(() => applyCompanyTheme('#800e2d'));
test('changing companies refreshes every registered shade and already-loaded report colours', () => {
  const values = new Map();
  const style = { setProperty: (key, value) => values.set(key, value) };
  const reportReference = PDF_BANNER;
  applyCompanyTheme('#2563eb', style);
  assert.equal(companyHex(), '2563EB');
  assert.deepEqual(reportPrimary, [37, 99, 235]);
  assert.deepEqual(reportReference, [37 / 255, 99 / 255, 235 / 255]);
  assert.equal(values.get('--company-color-7a0f2b'), companyTone('7a0f2b', '#2563eb'));
  assert.equal(values.get('--company-color-f7dce5'), companyTone('f7dce5', '#2563eb'));
  assert.ok(values.size > 500);
  const blue = values.get('--company-color-7a0f2b');
  applyCompanyTheme('#15803d', style);
  assert.notEqual(values.get('--company-color-7a0f2b'), blue);
  assert.deepEqual(reportReference, [21 / 255, 128 / 255, 61 / 255]);
});
test('default palette retains original tones, opacity, and readable text for light or dark choices', () => {
  assert.equal(companyTone('7a0f2b', '#800e2d'), '#7a0f2b');
  assert.equal(companyTone('7a0f2b33', '#2563eb').slice(-2), '33');
  assert.equal(companyInk('#ffff00'), '#000000');
  assert.equal(companyInk('#15325a'), '#ffffff');
  applyCompanyTheme('invalid');
  assert.equal(companyHex(), '800E2D');
});

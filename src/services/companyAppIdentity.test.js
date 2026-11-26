import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyCompanyAppIdentity } from './companyAppIdentity.js';
test('favicon, iPhone icon and manifest refresh for every company including Javed with an uploaded logo', () => {
  const elements = [];
  const document = {
    createElement: tag => ({ tag, setAttribute(key, value) { this[key] = value; } }),
    head: { append: element => elements.push(element) },
    querySelector: query => { const [,tag,key,value] = /^(\w+)\[(\w+)="([^"]+)"\]$/.exec(query); return elements.find(element => element.tag === tag && element[key] === value); }
  };
  const javed = { id: 'javed', slug: 'javed', name: 'New Company', primaryColor: '#2563eb', logo: 'data:image/png;base64,a' };
  applyCompanyAppIdentity(javed, document);
  const favicon = document.querySelector('link[rel="icon"]');
  assert.equal(favicon.type, 'image/png');
  assert.match(favicon.href, /company=javed/);
  assert.match(document.querySelector('link[rel="manifest"]').href, /company=javed/);
  assert.match(document.querySelector('link[rel="apple-touch-icon"]').href, /size=180/);
  const oldUrl = favicon.href;
  applyCompanyAppIdentity({ ...javed, slug: 'afaq', name: 'AFAQ', logo: '' }, document);
  assert.notEqual(favicon.href, oldUrl);
  assert.match(favicon.href, /company=afaq/);
  assert.equal(document.querySelector('meta[name="apple-mobile-web-app-title"]').content, 'AFAQ');
  assert.equal(elements.length, 5);
});

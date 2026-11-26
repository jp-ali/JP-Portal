import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { companyIconPng, companyIconSvg, companyManifest } from '../src/services/companyIcons.js';
import { companyLetters } from '../../shared/companyIdentity.js';
const company = { id: 'icon-test', slug: 'icon-test', name: 'AFAQ', primaryColor: '#2563eb', logo: '' };
test('install icons are correctly sized PNGs with company initials, names and isolated app scopes', async () => {
  assert.equal(companyLetters('AFAQ'), 'AF');
  assert.equal(companyLetters('Javed Publishers'), 'JP');
  assert.match(companyIconSvg(company), />AF<\/text>/);
  for (const size of [32, 180, 192, 512]) {
    const png = await companyIconPng(company, size);
    const metadata = await sharp(png).metadata();
    assert.equal(metadata.format, 'png'); assert.equal(metadata.width, size); assert.equal(metadata.height, size);
  }
  const manifest = companyManifest(company);
  assert.equal(manifest.name, 'AFAQ Portal');
  assert.equal(manifest.scope, '/company/icon-test/');
  assert.ok(manifest.icons.every(icon => icon.type === 'image/png' && icon.src.includes('company=icon-test')));
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable' && icon.sizes === '512x512'));
});
test('logos are rendered in the icon and branding edits invalidate the icon URL', async () => {
  const red = await sharp({ create: { width: 20, height: 20, channels: 4, background: '#ff0000' } }).png().toBuffer();
  const branded = { ...company, logo: 'data:image/png;base64,' + red.toString('base64') };
  const png = await companyIconPng(branded, 192);
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const middle = ((96 * info.width) + 96) * info.channels;
  assert.deepEqual([...data.slice(middle, middle + 3)], [255, 0, 0]);
  assert.deepEqual([...data.slice(0, 3)], [37, 99, 235]);
  assert.notEqual(companyManifest(branded).icons[0].src, companyManifest(company).icons[0].src);
  assert.notEqual(companyManifest({ ...company, name: 'New Name' }).icons[0].src, companyManifest(company).icons[0].src);
});

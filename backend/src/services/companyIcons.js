import sharp from 'sharp';
import { companyLetters, companyIconUrl, companyIconRevision } from '../../../shared/companyIdentity.js';

const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character]);
const color = company => /^#[\da-f]{6}$/i.test(company.primaryColor) ? company.primaryColor : '#800e2d';
export function companyIconSvg(company) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="${color(company)}"/><text x="256" y="276" dominant-baseline="middle" text-anchor="middle" font-size="170" font-weight="700" font-family="Arial, sans-serif" fill="white">${escape(companyLetters(company.name))}</text></svg>`;
}
const icons = new Map();
export async function companyIconPng(company, size) {
  const key = `${company.id}:${companyIconRevision(company)}:${size}`;
  if (icons.has(key)) return icons.get(key);
  const background = color(company);
  let result;
  if (company.logo) {
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(company.logo);
    if (match) {
      try {
        const edge = Math.round(size * .56);
        const logo = await sharp(Buffer.from(match[2], 'base64'), { limitInputPixels: 16000000 }).rotate().resize(edge, edge, { fit: 'contain', background: '#00000000' }).png().toBuffer();
        result = await sharp({ create: { width: size, height: size, channels: 4, background } }).composite([{ input: logo, gravity: 'centre' }]).png().toBuffer();
      } catch { /* Invalid images retain a usable company-initials icon. */ }
    }
  }
  result ||= await sharp(Buffer.from(companyIconSvg(company))).resize(size, size).png().toBuffer();
  if (icons.size >= 100) icons.delete(icons.keys().next().value);
  icons.set(key, result);
  return result;
}
export function companyManifest(company) {
  return {
    id: `/company/${company.slug}/`, name: `${company.name} Portal`, short_name: company.name.slice(0, 20),
    start_url: `/company/${company.slug}/`, scope: `/company/${company.slug}/`, display: 'standalone', background_color: '#faf7f8', theme_color: color(company),
    icons: [192, 512].flatMap(size => ['any', 'maskable'].map(purpose => ({ src: companyIconUrl(company, size), sizes: `${size}x${size}`, type: 'image/png', purpose })))
  };
}

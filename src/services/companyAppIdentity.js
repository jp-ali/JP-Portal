import { companyIconUrl, companyIconRevision } from '../../shared/companyIdentity.js';
export function applyCompanyAppIdentity(company, document = globalThis.document) {
  if (!document) return;
  const link = (rel, href, type, sizes) => {
    let element = document.querySelector(`link[rel="${rel}"]`);
    if (!element) { element = document.createElement('link'); element.rel = rel; document.head.append(element); }
    element.href = href;
    if (type) element.type = type;
    if (sizes) element.setAttribute('sizes', sizes);
  };
  const manifestUrl = `/api/company/manifest?company=${encodeURIComponent(company.slug)}&v=${companyIconRevision(company)}`;
  link('manifest', manifestUrl);
  link('icon', companyIconUrl(company, 32), 'image/png', '32x32');
  link('apple-touch-icon', companyIconUrl(company, 180), 'image/png', '180x180');
  for (const name of ['application-name', 'apple-mobile-web-app-title']) {
    let meta = document.querySelector(`meta[name="${name}"]`);
    if (!meta) { meta = document.createElement('meta'); meta.name = name; document.head.append(meta); }
    meta.content = company.name;
  }
  globalThis.navigator?.serviceWorker?.ready.then(registration => {
    registration.active?.postMessage({ type: 'CACHE_COMPANY_BRANDING', urls: [manifestUrl, ...[32, 180, 192, 512].map(size => companyIconUrl(company, size))] });
  }).catch(() => {});
}

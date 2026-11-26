export function companyLetters(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.slice(0, 2).map(word => Array.from(word)[0]).join('') : Array.from(words[0] || 'Portal').slice(0, 2).join('')).toUpperCase();
}
export function companyIconRevision(company) {
  let hash = 2166136261;
  for (const character of `${company.name}|${company.primaryColor}|${company.logo || ''}`) hash = Math.imul(hash ^ character.codePointAt(0), 16777619);
  return (hash >>> 0).toString(36);
}
export function companyIconUrl(company, size = 192) {
  return `/api/company/icon.png?company=${encodeURIComponent(company.slug)}&size=${size}&v=${companyIconRevision(company)}`;
}

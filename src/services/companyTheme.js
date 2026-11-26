import palette from './companyThemePalette.json' with { type: 'json' };

const DEFAULT_PRIMARY = '#800e2d';
let primary = DEFAULT_PRIMARY;
export const reportPrimary = [128, 14, 45];
export const reportPrimaryNormalized = reportPrimary.map(value => value / 255);
const rgb = hex => hex.replace('#', '').slice(0, 6).match(/../g).map(value => parseInt(value, 16));
function hsl(hex) {
  const [r, g, b] = rgb(hex).map(value => value / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), difference = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  if (difference) hue = (max === r ? (g - b) / difference + (g < b ? 6 : 0) : max === g ? (b - r) / difference + 2 : (r - g) / difference + 4) * 60;
  return [hue, difference ? difference / (1 - Math.abs(2 * lightness - 1)) : 0, lightness];
}
function fromHsl(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
  const offset = lightness - chroma / 2;
  const values = hue < 60 ? [chroma,x,0] : hue < 120 ? [x,chroma,0] : hue < 180 ? [0,chroma,x] : hue < 240 ? [0,x,chroma] : hue < 300 ? [x,0,chroma] : [chroma,0,x];
  return '#' + values.map(value => Math.round((value + offset) * 255).toString(16).padStart(2, '0')).join('');
}
export function companyTone(hex, color = primary) {
  if (!/^#[\da-f]{6}$/i.test(color)) color = DEFAULT_PRIMARY;
  if (color.toLowerCase() === DEFAULT_PRIMARY) return '#' + hex.replace('#', '');
  const original = hex.replace('#', '');
  const [, originalSaturation, lightness] = hsl(original);
  const [hue, saturation, targetLightness] = hsl(color);
  const [, baseSaturation, baseLightness] = hsl(DEFAULT_PRIMARY);
  const shiftedLightness = lightness < baseLightness ? targetLightness * lightness / baseLightness : targetLightness + (1 - targetLightness) * (lightness - baseLightness) / (1 - baseLightness);
  return fromHsl(hue, Math.min(1, saturation * originalSaturation / baseSaturation), shiftedLightness) + original.slice(6);
}
export function companyInk(color = primary) {
  const luminance = rgb(color).map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126,.7152,.0722][index], 0);
  return (luminance + .05) / .05 > 1.05 / (luminance + .05) ? '#000000' : '#ffffff';
}
export const companyRgb = () => [...reportPrimary];
export const companyHex = () => primary.slice(1).toUpperCase();
export const companyToneRgb = hex => rgb(companyTone(hex));
export const companyInkRgb = () => rgb(companyInk());
export const companyTextHex = () => companyInk().slice(1).toUpperCase();
export function applyCompanyTheme(color, style = globalThis.document?.documentElement?.style) {
  primary = /^#[\da-f]{6}$/i.test(color || '') ? color.toLowerCase() : DEFAULT_PRIMARY;
  rgb(primary).forEach((value, index) => { reportPrimary[index] = value; reportPrimaryNormalized[index] = value / 255; });
  if (!style) return;
  style.setProperty('--company-primary', primary);
  style.setProperty('--company-on-primary', companyInk(primary));
  for (const hex of palette) style.setProperty(`--company-color-${hex}`, companyTone(hex, primary));
}

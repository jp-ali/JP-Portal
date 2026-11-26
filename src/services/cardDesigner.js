import { usesDefaultCompanyArtwork } from '../../shared/company.js';
import { assertExportsAllowed } from './companyBranding.js';
import { companyName, getCompany, companySlugFromPath } from './companyBranding.js';
import { strToU8, zipSync } from "fflate";

const escapeXml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]);

export const defaultCardFields = [
  { id: "depotName", label: "Book depot name", x: 8.5, y: 24, fontSize: 68, color: "#242424", align: "left", bold: false },
  { id: "name", label: "Name", x: 8.5, y: 33, fontSize: 58, color: "#242424", align: "left", bold: false },
  { id: "designation", label: "Designation", x: 8.5, y: 41, fontSize: 45, color: "#555555", align: "left", bold: false },
  { id: "phone", label: "Phone", x: 13.2, y: 67, fontSize: 42, color: "#242424", align: "left", bold: false },
  { id: "email", label: "Email", x: 13.2, y: 76.5, fontSize: 42, color: "#242424", align: "left", bold: false },
  { id: "website", label: "Website", x: 64.5, y: 76.5, fontSize: 42, color: "#242424", align: "left", bold: false },
  { id: "address", label: "Address", x: 13.2, y: 88.5, fontSize: 42, color: "#242424", align: "left", bold: false }
];

export const defaultCardValues = {
  depotName: companyName(),
  name: "",
  designation: "Marketing Coordinator",
  phone: getCompany().supportPhone,
  phone2: "",
  email: getCompany().supportEmail,
  website: getCompany().website,
  address: usesDefaultCompanyArtwork(getCompany()) ? "Main Outfall Road, Sanat Nagar, Lahore, Punjab" : ""
};
const marketerCardEmail = () => getCompany().supportEmail;

function cardDisplayCase(value) {
  return String(value ?? "").replace(/\p{L}+/gu, (word) => {
    if (/[\p{Lu}]/u.test(word) && /[\p{Ll}]/u.test(word)) return word;
    return word[0].toUpperCase() + word.slice(1).toLowerCase();
  });
}

export function cardRenderEntries(template, values) {
  return template.fields.map((field) => {
    let value = String(values[field.id] || "");
    if (field.id === "depotName" && value.trim().toUpperCase() === companyName().toUpperCase()) value = "";
    if (template.marketerId && field.id === "email") value = marketerCardEmail();
    if (field.id === "address") value = value.replace(/\bsanint\b/gi, "Sanat");
    if (template.marketerId && ["name", "designation", "assignedCity"].includes(field.id)) {
      value = cardDisplayCase(value);
    }
    let y = field.y;
    let x = field.x;
    if (field.id === "phone2") {
      if (!value) return { field, value: "" };
      const first = template.fields.find((item) => item.id === "phone");
      if (!first || !values.phone) return { field, value: "" };
      x = Math.min(98, first.x + String(values.phone).length * first.fontSize * 0.55 / template.imageWidth * 100 + 1.2);
      y = first.y;
      value = `| ${value}`;
    }
    if (field.id === "designation" && !values.name && field.y === 41) y = 33;
    return { field: { ...field, x, y }, value };
  }).filter((entry) => entry.value);
}

export async function prepareCardImage(file) {
  if (!file?.type?.startsWith("image/")) throw new Error("Choose a card image (PNG, JPEG or WebP).");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    let scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(100, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(100, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", 0.82 - attempt * 0.08);
      if (data.length <= 700000) return { image: data, imageWidth: canvas.width, imageHeight: canvas.height };
      scale *= 0.78;
    }
    throw new Error("This card image is too large. Choose a smaller image.");
  } finally { URL.revokeObjectURL(url); }
}

function linesFor(value) { return String(value ?? "").split(/\r?\n/).filter((line) => line.length); }

function svgCardObjects(template, values) {
  const { image, imageWidth: width, imageHeight: height } = template;
  const labels = cardRenderEntries(template, values).flatMap(({ field, value }) => linesFor(value).map((line, index) => {
    const x = field.x * width / 100;
    const y = field.y * height / 100 + index * field.fontSize * 1.2;
    const anchor = { left: "start", center: "middle", right: "end" }[field.align];
    return `<text x="${x}" y="${y}" fill="${field.color}" font-family="${template.marketerId ? "Poppins, Arial, sans-serif" : "Arial, sans-serif"}" font-size="${field.fontSize}" font-weight="${field.bold ? 600 : 400}" text-anchor="${anchor}">${escapeXml(line)}</text>`;
  })).join("\n");
  return `<image x="0" y="0" width="${width}" height="${height}" xlink:href="${image}"/>\n${labels}`;
}

export function cardSvg(template, values) {
  const { imageWidth: width, imageHeight: height, widthMm } = template;
  const heightMm = widthMm * height / width;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${width} ${height}">\n${svgCardObjects(template, values)}\n</svg>`;
}

function cardFileName(values, extension) {
  const label = values.depotName === companyName().toUpperCase() && values.name ? values.name : values.depotName || values.name || "card";
  const name = String(label).trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 55) || "card";
  return `${name}.${extension}`;
}

function saveDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  setTimeout(() => { anchor.remove(); URL.revokeObjectURL(url); }, 60000);
  return fileName;
}

export function downloadCardSvg(template, values) {
  assertExportsAllowed();
  const blob = new Blob([cardSvg(template, values)], { type: "image/svg+xml;charset=utf-8" });
  return saveDownload(blob, cardFileName(values, "svg"));
}

export function corelShareFile(svg, svgFileName = "Card-Corel.svg") {
  return new Blob([zipSync({ [svgFileName]: strToU8(svg) }, { level: 6 })], { type: "application/zip" });
}

export function downloadCardShareZip(template, values) {
  assertExportsAllowed();
  return saveDownload(corelShareFile(cardSvg(template, values), cardFileName(values, "svg")), cardFileName(values, "zip"));
}

const SHEET_WIDTH = 210;
const SHEET_HEIGHT = 297;
const CELL_WIDTH = 90;
const CELL_HEIGHT = 52;
const CARDS_PER_SHEET = 10;

function sheetPlacement(card, index) {
  const page = Math.floor(index / CARDS_PER_SHEET);
  const position = index % CARDS_PER_SHEET;
  const column = position % 2;
  const row = Math.floor(position / 2);
  const scale = Math.min(CELL_WIDTH / card.imageWidth, CELL_HEIGHT / card.imageHeight);
  const width = card.imageWidth * scale;
  const height = card.imageHeight * scale;
  return { x: 10 + column * 100 + (CELL_WIDTH - width) / 2, y: page * SHEET_HEIGHT + 10 + row * 56 + (CELL_HEIGHT - height) / 2, width, height, scale };
}

export function cardSheetSvg(cards) {
  if (!cards.length) throw new Error("Select at least one card.");
  const pages = Math.ceil(cards.length / CARDS_PER_SHEET);
  const items = cards.map((card, index) => {
    const { x, y, width, height, scale } = sheetPlacement(card, index);
    return `<g id="card-${index + 1}"><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="white" stroke="#dddddd" stroke-width="0.15"/><g transform="translate(${x} ${y}) scale(${scale})">${svgCardObjects(card, card.values)}</g></g>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${SHEET_WIDTH}mm" height="${pages * SHEET_HEIGHT}mm" viewBox="0 0 ${SHEET_WIDTH} ${pages * SHEET_HEIGHT}">\n${items}\n</svg>`;
}

export function downloadCardSheetSvg(cards) {
  assertExportsAllowed();
  return saveDownload(new Blob([cardSheetSvg(cards)], { type: "image/svg+xml;charset=utf-8" }), "Cards-Corel-Sheet.svg");
}

export function downloadCardSheetShareZip(cards) {
  assertExportsAllowed();
  return saveDownload(corelShareFile(cardSheetSvg(cards), "Cards-Corel-Sheet.svg"), "Cards-Corel-Share.zip");
}

async function requestCdr(body) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 135000);
  try {
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || "/api"}/cards/export-cdr`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json", ...(companySlugFromPath() ? { "x-company-slug": companySlugFromPath() } : {}) },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      throw new Error(result?.error || `CDR export failed (${response.status}).`);
    }
    const file = await response.blob();
    if (file.size < 100) throw new Error("CorelDRAW returned an empty CDR file.");
    return file;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("CDR export timed out. Open CorelDRAW on the API computer and try again.");
    throw error;
  } finally { clearTimeout(timeout); }
}

export async function downloadCardCdr(template, values) {
  assertExportsAllowed();
  const file = await requestCdr({ template, values });
  return saveDownload(file, cardFileName(values, "cdr"));
}

export async function downloadCardSheetCdr(ids, values = {}) {
  assertExportsAllowed();
  const file = await requestCdr({ ids });
  return saveDownload(file, ids.length === 1 ? cardFileName(values, "cdr") : "Cards-Corel-Sheet.cdr");
}

let poppinsFontPromise;

async function poppinsFonts() {
  if (!poppinsFontPromise) {
    const urls = [
      new URL("../assets/fonts/Poppins-Regular.ttf", import.meta.url),
      new URL("../assets/fonts/Poppins-SemiBold.ttf", import.meta.url)
    ];
    poppinsFontPromise = Promise.all(urls.map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Card font could not load (${response.status}).`);
      const blob = await response.blob();
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1]);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      return data;
    }));
  }
  return poppinsFontPromise;
}

async function registerPoppins(pdf) {
  const [regular, semibold] = await poppinsFonts();
  pdf.addFileToVFS("Poppins-Regular.ttf", regular);
  pdf.addFont("Poppins-Regular.ttf", "Poppins", "normal");
  pdf.addFileToVFS("Poppins-SemiBold.ttf", semibold);
  pdf.addFont("Poppins-SemiBold.ttf", "Poppins", "bold");
}

function drawPdfCard(pdf, template, values, x, y, width, height) {
  pdf.addImage(template.image, "JPEG", x, y, width, height);
  cardRenderEntries(template, values).forEach(({ field, value }) => {
    const rgb = field.color.match(/[0-9a-f]{2}/gi).map((part) => parseInt(part, 16));
    pdf.setTextColor(...rgb);
    pdf.setFont(template.marketerId ? "Poppins" : "helvetica", field.bold ? "bold" : "normal");
    pdf.setFontSize(Math.max(4, field.fontSize * width / template.imageWidth * 72 / 25.4));
    pdf.text(value, x + field.x * width / 100, y + field.y * height / 100, { align: field.align, baseline: "alphabetic" });
  });
}

export async function downloadCardPdf(template, values) {
  assertExportsAllowed();
  const { jsPDF } = await import("jspdf");
  const { imageWidth: width, imageHeight: height, widthMm } = template;
  const heightMm = widthMm * height / width;
  const pdf = new jsPDF({ unit: "mm", format: [widthMm, heightMm], orientation: widthMm >= heightMm ? "landscape" : "portrait" });
  if (template.marketerId) await registerPoppins(pdf);
  drawPdfCard(pdf, template, values, 0, 0, widthMm, heightMm);
  return saveDownload(pdf.output("blob"), cardFileName(values, "pdf"));
}

export async function downloadCardSheetPdf(cards) {
  assertExportsAllowed();
  if (!cards.length) throw new Error("Select at least one card.");
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  if (cards.some((card) => card.marketerId)) await registerPoppins(pdf);
  cards.forEach((card, index) => {
    if (index && index % CARDS_PER_SHEET === 0) pdf.addPage();
    const { x, y, width, height } = sheetPlacement(card, index);
    const page = Math.floor(index / CARDS_PER_SHEET);
    const pageY = y - page * SHEET_HEIGHT;
    drawPdfCard(pdf, card, card.values, x, pageY, width, height);
    pdf.setDrawColor(220, 220, 220);
    pdf.rect(x, pageY, width, height);
  });
  return saveDownload(pdf.output("blob"), "Cards-Print-Sheet.pdf");
}

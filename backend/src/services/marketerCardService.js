import { usesDefaultCompanyArtwork } from '../../../shared/company.js';
import { currentCompany } from './companyContext.js';
import { readFileSync } from "node:fs";
import { portalStore } from "../config/portalStore.js";
import { findTrainerById } from "./trainerService.js";
import { PAKISTAN_CITY_CATALOG, makeCityId } from "../../../src/domain/catalog.js";

const image = `data:image/jpeg;base64,${readFileSync(new URL("../../assets/card-blank-template.jpg", import.meta.url)).toString("base64")}`;
const companyImage = `data:image/jpeg;base64,${readFileSync(new URL('../../assets/company-card-template.jpg', import.meta.url)).toString('base64')}`;

export const correctCardAddress = (address) => String(address || "").replace(/\bsanint\b/gi, "Sanat");
const fields = [
  { id: "depotName", label: "Book depot name", x: 50, y: 14, fontSize: 100, color: "#242424", align: "center", bold: true },
  { id: "name", label: "Name", x: 8.5, y: 24, fontSize: 68, color: "#242424", align: "left", bold: false },
  { id: "designation", label: "Designation", x: 8.5, y: 33, fontSize: 45, color: "#555555", align: "left", bold: false },
  { id: "assignedCity", label: "City", x: 8.5, y: 41, fontSize: 45, color: "#555555", align: "left", bold: false },
  { id: "phone", label: "Phone", x: 13.2, y: 67, fontSize: 42, color: "#242424", align: "left", bold: false },
  { id: "email", label: "Email", x: 13.2, y: 76.5, fontSize: 42, color: "#242424", align: "left", bold: false },
  { id: "website", label: "Website", x: 64.5, y: 76.5, fontSize: 42, color: "#242424", align: "left", bold: false },
  { id: "address", label: "Address", x: 13.2, y: 88.5, fontSize: 42, color: "#242424", align: "left", bold: false }
];

export async function assignedCityText(cityIds = []) {
  const ids = [...new Set(cityIds.filter(Boolean))];
  if (ids.length !== 1) return "";
  const snapshot = await portalStore().collection("cities").doc(ids[0]).get();
  const builtInName = PAKISTAN_CITY_CATALOG.find((name) => makeCityId(name) === ids[0]);
  return String(snapshot.exists ? snapshot.data().name || "" : builtInName || "").slice(0, 500);
}

export function alignLegacyCardFields(cardFields = []) {
  const oldY = { phone: 65.5, email: 75, website: 75, address: 87 };
  return cardFields.map((field) => oldY[field.id] === field.y
    ? { ...field, y: fields.find((item) => item.id === field.id).y }
    : field);
}

export function alignMarketerHeaderFields(cardFields = []) {
  const previous = { depotName: 24, name: 33, designation: 41, assignedCity: 47 };
  return cardFields.map((field) => {
    const next = fields.find((item) => item.id === field.id);
    if (field.id === "depotName" && field.x === 50 && field.y === 14 && [50, 55, 60].includes(field.fontSize)) {
      return { ...field, fontSize: next.fontSize };
    }
    if (!next || field.x !== 8.5 || field.y !== previous[field.id]) return field;
    return { ...field, x: next.x, y: next.y, fontSize: next.fontSize, align: next.align, bold: next.bold };
  });
}

export function defaultMarketerCard(marketerId, marketer, now = new Date().toISOString()) {
  return {
    marketerId,
    image: usesDefaultCompanyArtwork(currentCompany()) ? image : companyImage,
    imageWidth: 1657,
    imageHeight: 949,
    widthMm: 85.6,
    fields: fields.map((field) => ({ ...field })),
    values: {
      depotName: currentCompany().name.toUpperCase(),
      name: marketer.name || "Marketer",
      designation: marketer.designation || "Marketing Coordinator",
      assignedCity: marketer.showCardCity === true ? marketer.cardCity || "" : marketer.showCardCity === false ? "" : marketer.assignedCity || "",
      phone: marketer.phone || "",
      email: currentCompany().supportEmail || "",
      website: currentCompany().website || "",
      address: usesDefaultCompanyArtwork(currentCompany()) ? "Main Outfall Road, Sanat Nagar, Lahore, Punjab" : ""
    },
    title: `${marketer.name || "Marketer"} Card`,
    createdAt: now,
    updatedAt: now,
    deletedAt: null
  };
}

export function syncMarketerCard(card, marketer, now = new Date().toISOString()) {
  return {
    title: `${marketer.name || "Marketer"} Card`,
    values: {
      ...card.values,
      name: marketer.name || card.values?.name || "Marketer",
      phone: marketer.phone || card.values?.phone || "",
      email: currentCompany().supportEmail || "",
      designation: marketer.designation || card.values?.designation || "Marketing Coordinator",
      assignedCity: marketer.showCardCity === true ? marketer.cardCity || "" : marketer.showCardCity === false ? "" : card.manualCardCity || marketer.assignedCity || ""
    },
    updatedAt: now
  };
}

export async function getOrCreateMarketerCard(marketerId) {
  const db = portalStore();
  const marketerRef = db.collection("marketers").doc(marketerId);
  const cardRef = db.collection("savedCards").doc(marketerId);
  const [marketerSnapshot, cardSnapshot] = await Promise.all([marketerRef.get(), cardRef.get()]);
  if (!marketerSnapshot.exists) return null;
  let result;
  if (cardSnapshot.exists) {
    result = cardSnapshot.data().deletedAt ? null : { id: cardSnapshot.id, ...cardSnapshot.data() };
  } else if (!marketerSnapshot.data().cardProvisionedAt) {
    result = await db.runTransaction(async (transaction) => {
      const [marketer, card] = await Promise.all([transaction.get(marketerRef), transaction.get(cardRef)]);
      if (!marketer.exists) return null;
      if (card.exists) return card.data().deletedAt ? null : { id: card.id, ...card.data() };
      if (marketer.data().cardProvisionedAt) return null;
      const now = new Date().toISOString();
      const created = defaultMarketerCard(marketerId, marketer.data(), now);
      transaction.set(cardRef, created);
      transaction.update(marketerRef, { cardProvisionedAt: now });
      return { id: cardRef.id, ...created };
    });
  }
  if (!result) return null;
  const refreshedImage = currentCardArtwork(result.image);
  const cityIds = [...new Set((marketerSnapshot.data().assignedCityIds || []).filter(Boolean))];
  const cityIdsUnchanged = JSON.stringify(cityIds) === JSON.stringify(result.syncedAssignedCityIds);
  const explicitCityChoice = typeof marketerSnapshot.data().showCardCity === "boolean";
  const savedCityLooksLikeId = cityIds.includes(result.values?.assignedCity);
  const city = explicitCityChoice
    ? (marketerSnapshot.data().showCardCity ? marketerSnapshot.data().cardCity || "" : "")
    : (result.manualCardCity || (cityIdsUnchanged && !savedCityLooksLikeId))
      ? result.values?.assignedCity || ""
      : await assignedCityText(cityIds);
  const additions = {};
  if (refreshedImage !== result.image) additions.image = refreshedImage;
  const updatedFields = alignMarketerHeaderFields(alignLegacyCardFields((result.fields || []).map((field) => field.id === "assignedArea" ? { ...field, id: "assignedCity", label: "City" } : field)));
  if (!updatedFields.some((field) => field.id === "assignedCity")) updatedFields.push({ ...fields.find((field) => field.id === "assignedCity") });
  if (JSON.stringify(updatedFields) !== JSON.stringify(result.fields)) additions.fields = updatedFields;
  const updatedValues = { ...result.values, depotName: currentCompany().name.toUpperCase(), assignedCity: explicitCityChoice ? city : result.manualCardCity || city, email: currentCompany().supportEmail || "", address: correctCardAddress(result.values?.address) };
  delete updatedValues.assignedArea;
  if (JSON.stringify(updatedValues) !== JSON.stringify(result.values)) additions.values = updatedValues;
  if (!cityIdsUnchanged) additions.syncedAssignedCityIds = cityIds;
  if (Object.keys(additions).length) {
    await cardRef.update(additions);
    return { ...result, ...additions };
  }
  return result;
}

export async function getOrCreateTrainerCard(trainerId) {
  const trainer = await findTrainerById(trainerId);
  if (!trainer || trainer.deletedAt || trainer.active === false) return null;
  const ref = portalStore().collection("savedCards").doc(`trainer_${trainerId}`);
  const snapshot = await ref.get();
  if (snapshot.exists) {
    if (snapshot.data().deletedAt) return null;
    const card = { ...snapshot.data(), image: currentCardArtwork(snapshot.data().image) };
    const values = { ...card.values, name: trainer.name, designation: trainer.designation || "Trainer", phone: trainer.phone || "", email: currentCompany().supportEmail || "" };
    if (JSON.stringify(values) !== JSON.stringify(card.values)) await ref.update({ values, title: `${trainer.name} Card`, updatedAt: new Date().toISOString() });
    return { id: ref.id, ...card, values };
  }
  const { marketerId: _marketerId, ...card } = defaultMarketerCard("", { name: trainer.name, designation: trainer.designation || "Trainer", phone: trainer.phone || "" });
  const created = { ...card, trainerId, values: { ...card.values, assignedCity: "" } };
  await ref.set(created);
  return { id: ref.id, ...created };
}

export function defaultAdminCard(now = new Date().toISOString()) {
  const { marketerId, ...card } = defaultMarketerCard("", {
    name: usesDefaultCompanyArtwork(currentCompany()) ? "Muhammad Ali Ashfaq" : currentCompany().adminName,
    designation: "Marketing Coordinator",
    phone: currentCompany().supportPhone || "",
    email: currentCompany().supportEmail || ""
  }, now);
  const adminHeader = { depotName: { x: 8.5, y: 24, fontSize: 68, align: "left", bold: false }, name: { x: 8.5, y: 33, fontSize: 58, align: "left", bold: false }, designation: { x: 8.5, y: 41 }, assignedCity: { x: 8.5, y: 47 } };
  return { ...card, title: "Admin Card", fields: card.fields.map((field) => ({ ...field, ...adminHeader[field.id] })), values: { ...card.values, depotName: usesDefaultCompanyArtwork(currentCompany()) ? "Muhammad Ali Ashfaq" : currentCompany().adminName, name: "", assignedCity: "" } };
}

export function lockMarketerCard(original, incoming) {
  return {
    ...incoming,
    image: original.image,
    imageWidth: original.imageWidth,
    imageHeight: original.imageHeight,
    widthMm: original.widthMm,
    fields: original.fields.map((field) => {
      const moved = incoming.fields.find((item) => item.id === field.id);
      return moved ? { ...field, x: moved.x, y: moved.y } : field;
    }),
    values: { ...original.values, email: currentCompany().supportEmail || "", assignedCity: String(incoming.values?.assignedCity ?? original.values?.assignedCity ?? "") },
    manualCardCity: String(incoming.values?.assignedCity ?? original.values?.assignedCity ?? "") !== String(original.values?.assignedCity ?? "")
      ? String(incoming.values.assignedCity).trim()
      : original.manualCardCity || "",
    title: original.title
  };
}

export function currentCardArtwork(value) {
  return value === image && !usesDefaultCompanyArtwork(currentCompany()) ? companyImage : value;
}

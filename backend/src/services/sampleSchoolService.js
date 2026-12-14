import { portalStore } from '../config/portalStore.js';

const text = value => String(value ?? '').trim();
const time = value => value?.toMillis?.() || (value?.seconds ? value.seconds * 1000 : Date.parse(value || '') || 0);
export function groupSampleSchools(visits) {
  const schools = new Map();
  const fields = ['principalName', 'phone', 'cityId', 'cityName', 'areaId', 'areaName', 'session', 'branches', 'strength'];
  for (const visit of [...visits].sort((a, b) => time(b.createdAt) - time(a.createdAt))) {
    const names = Array.isArray(visit.schoolNames) && visit.schoolNames.length ? visit.schoolNames : [visit.schoolName];
    for (let index = 0; index < names.length; index++) {
      const name = text(names[index]);
      if (!name) continue;
      const schoolId = text(visit.schoolIds?.[index] || visit.schoolId);
      const key = schoolId ? `school:${schoolId}` : `legacy:${JSON.stringify([visit.cityId || visit.cityName || '', visit.areaId || visit.areaName || '', name.toLowerCase()])}`;
      const existing = schools.get(key);
      if (!existing) schools.set(key, { key, schoolId, schoolName: name, ...Object.fromEntries(fields.map(field => [field, text(visit[field])])) });
      else for (const field of fields) if (!existing[field]) existing[field] = text(visit[field]);
    }
  }
  return [...schools.values()].sort((a, b) => a.schoolName.localeCompare(b.schoolName) || a.cityName.localeCompare(b.cityName));
}

export async function sampleSchoolsForMarketer(email, store = portalStore()) {
  const snapshot = await store.collection('visits').where('marketerEmail', '==', email)
    .select('schoolId', 'schoolIds', 'schoolName', 'schoolNames', 'principalName', 'phone', 'cityId', 'cityName', 'areaId', 'areaName', 'session', 'branches', 'strength', 'createdAt').get();
  return groupSampleSchools(snapshot.docs.map(doc => doc.data()));
}

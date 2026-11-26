import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { saveCompany } from '../services/companyService.js';
import { companyManifest, companyIconPng, companyIconSvg } from '../services/companyIcons.js';
export const companyRoutes = Router();
companyRoutes.get('/', (req, res) => { res.set('Cache-Control', 'no-store'); res.json({ company: req.company }); });
companyRoutes.get('/manifest', (req, res) => {
  res.set('Cache-Control', 'no-store').type('application/manifest+json').send(JSON.stringify(companyManifest(req.company)));
});
companyRoutes.get('/icon', (req, res) => {
  res.type('image/svg+xml').set('Cache-Control', 'no-store').send(companyIconSvg(req.company));
});
companyRoutes.get('/icon.png', async (req, res, next) => {
  try {
    const size = Number(req.query.size || 192);
    if (![32, 180, 192, 512].includes(size)) return res.status(400).json({ error: 'Invalid icon size' });
    res.type('image/png').set('Cache-Control', 'no-cache').send(await companyIconPng(req.company, size));
  } catch (error) { next(error); }
});
companyRoutes.put('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const allowed = ['name', 'primaryColor', 'logo', 'banner', 'books', 'supportEmail', 'supportPhone', 'website'];
    if (Object.keys(req.body || {}).some(key => !allowed.includes(key))) return res.status(403).json({ error: 'Only the platform owner can change feature access, admin accounts or domains' });
    res.json({ company: await saveCompany(req.body, req.company.id, `company-admin:${req.company.id}`) });
  } catch (error) { next(error); }
});

import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import * as familyService from '../services/family.service.js';

const router = Router();

router.get('/', authenticate, (req, res, next) => {
  try {
    const family = familyService.getFamily(req.user.familyId);
    res.json(family);
  } catch (err) { next(err); }
});

router.post('/invite', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    const invite = familyService.createInvite(req.user.familyId);
    res.status(201).json(invite);
  } catch (err) { next(err); }
});

router.get('/invites', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    const invites = familyService.getInvites(req.user.familyId);
    res.json(invites);
  } catch (err) { next(err); }
});

export default router;

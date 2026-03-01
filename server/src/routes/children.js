import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import * as childrenService from '../services/children.service.js';

const router = Router();

const createChildSchema = z.object({
  username: z.string().min(3).max(30),
  password: z.string().min(4).max(100),
  displayName: z.string().min(1).max(50),
  avatar: z.string().optional(),
});

const updateChildSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  avatar: z.string().optional(),
});

const interestSchema = z.object({
  savingsInterestRate: z.number().min(0).max(100).optional(),
  investInterestRate: z.number().min(0).max(100).optional(),
  investLockDays: z.number().int().min(0).max(365).optional(),
});

router.get('/', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    const children = childrenService.getChildren(req.user.familyId);
    res.json(children);
  } catch (err) { next(err); }
});

router.post('/', authenticate, requireRole('parent'), validate(createChildSchema), async (req, res, next) => {
  try {
    const child = await childrenService.createChild({ ...req.body, familyId: req.user.familyId });
    res.status(201).json(child);
  } catch (err) { next(err); }
});

router.get('/:id', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    const child = childrenService.getChild(parseInt(req.params.id), req.user.familyId);
    res.json(child);
  } catch (err) { next(err); }
});

router.patch('/:id', authenticate, requireRole('parent'), validate(updateChildSchema), (req, res, next) => {
  try {
    const child = childrenService.updateChild(parseInt(req.params.id), req.user.familyId, req.body);
    res.json(child);
  } catch (err) { next(err); }
});

router.patch('/:id/interest', authenticate, requireRole('parent'), validate(interestSchema), (req, res, next) => {
  try {
    const child = childrenService.updateInterestSettings(parseInt(req.params.id), req.user.familyId, req.body);
    res.json(child);
  } catch (err) { next(err); }
});

export default router;

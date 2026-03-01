import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import * as recurringService from '../services/recurring.service.js';

const router = Router();

const createSchema = z.object({
  childId: z.number().int().positive(),
  amountCents: z.number().int().positive(),
  frequency: z.enum(['weekly', 'biweekly', 'monthly']),
  targetBucket: z.enum(['spend', 'save', 'invest']).default('spend'),
  dayOfWeek: z.number().int().min(0).max(6).default(1),
});

const updateSchema = z.object({
  amountCents: z.number().int().positive().optional(),
  frequency: z.enum(['weekly', 'biweekly', 'monthly']).optional(),
  targetBucket: z.enum(['spend', 'save', 'invest']).optional(),
  dayOfWeek: z.number().int().min(0).max(6).optional(),
  active: z.boolean().optional(),
});

router.get('/', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    const items = recurringService.getRecurring(req.user.familyId);
    res.json(items);
  } catch (err) { next(err); }
});

router.post('/', authenticate, requireRole('parent'), validate(createSchema), (req, res, next) => {
  try {
    const item = recurringService.createRecurring(req.user.familyId, req.body);
    res.status(201).json(item);
  } catch (err) { next(err); }
});

router.patch('/:id', authenticate, requireRole('parent'), validate(updateSchema), (req, res, next) => {
  try {
    const item = recurringService.updateRecurring(parseInt(req.params.id), req.user.familyId, req.body);
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/:id', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    recurringService.deleteRecurring(parseInt(req.params.id), req.user.familyId);
    res.status(204).end();
  } catch (err) { next(err); }
});

export default router;

import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import * as transactionService from '../services/transaction.service.js';

const router = Router();

const depositSchema = z.object({
  childId: z.number().int().positive(),
  amountCents: z.number().int().positive(),
  targetBucket: z.enum(['spend', 'save', 'invest']).default('spend'),
  note: z.string().optional(),
});

const spendSchema = z.object({
  amountCents: z.number().int().positive(),
  note: z.string().optional(),
});

router.post('/deposit', authenticate, requireRole('parent'), validate(depositSchema), (req, res, next) => {
  try {
    const buckets = transactionService.deposit(req.body.childId, req.user.familyId, req.body);
    res.json(buckets);
  } catch (err) { next(err); }
});

router.post('/spend', authenticate, requireRole('child'), validate(spendSchema), (req, res, next) => {
  try {
    const buckets = transactionService.spend(req.user.id, req.body);
    res.json(buckets);
  } catch (err) { next(err); }
});

router.get('/:childId', authenticate, (req, res, next) => {
  try {
    const childId = parseInt(req.params.childId);
    // Children can only see their own, parents can see any in family
    if (req.user.role === 'child' && req.user.id !== childId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const transactions = transactionService.getTransactions(childId, {
      limit: parseInt(req.query.limit) || 50,
      offset: parseInt(req.query.offset) || 0,
    });
    res.json(transactions);
  } catch (err) { next(err); }
});

export default router;

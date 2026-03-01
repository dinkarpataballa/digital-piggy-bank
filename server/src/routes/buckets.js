import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import * as bucketService from '../services/bucket.service.js';

const router = Router();

const transferSchema = z.object({
  fromBucket: z.enum(['spend', 'save', 'invest']),
  toBucket: z.enum(['spend', 'save', 'invest']),
  amountCents: z.number().int().positive(),
});

// Child gets their own buckets
router.get('/', authenticate, requireRole('child'), (req, res, next) => {
  try {
    const buckets = bucketService.getBuckets(req.user.id);
    res.json(buckets);
  } catch (err) { next(err); }
});

// Parent gets a child's buckets
router.get('/:childId', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    const buckets = bucketService.getBuckets(parseInt(req.params.childId));
    res.json(buckets);
  } catch (err) { next(err); }
});

// Child transfers between their buckets
router.post('/transfer', authenticate, requireRole('child'), validate(transferSchema), (req, res, next) => {
  try {
    const buckets = bucketService.transfer(req.user.id, req.body);
    res.json(buckets);
  } catch (err) { next(err); }
});

export default router;

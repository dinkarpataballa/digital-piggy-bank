import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import * as interestService from '../services/interest.service.js';

const router = Router();

router.get('/:childId/history', authenticate, (req, res, next) => {
  try {
    const childId = parseInt(req.params.childId);
    if (req.user.role === 'child' && req.user.id !== childId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const history = interestService.getInterestHistory(childId);
    res.json(history);
  } catch (err) { next(err); }
});

router.post('/run', authenticate, requireRole('parent'), (req, res, next) => {
  try {
    const result = interestService.runInterestForAll();
    res.json(result);
  } catch (err) { next(err); }
});

export default router;

import db from '../db/connection.js';
import { AppError, NotFoundError } from '../utils/errors.js';

export function getBuckets(childId) {
  return db.prepare(
    'SELECT id, type, balance_cents, locked_until FROM buckets WHERE child_id = ?'
  ).all(childId);
}

export function transfer(childId, { fromBucket, toBucket, amountCents }) {
  if (fromBucket === toBucket) throw new AppError('Cannot transfer to the same bucket');
  if (amountCents <= 0) throw new AppError('Amount must be positive');

  // Enforce transfer rules
  const allowed = [
    ['spend', 'save'], ['save', 'spend'],
    ['save', 'invest'],
    ['invest', 'save'], // only if not locked
  ];
  const isAllowed = allowed.some(([f, t]) => f === fromBucket && t === toBucket);
  if (!isAllowed) throw new AppError(`Transfer from ${fromBucket} to ${toBucket} is not allowed`);

  const doTransfer = db.transaction(() => {
    const from = db.prepare(
      'SELECT * FROM buckets WHERE child_id = ? AND type = ?'
    ).get(childId, fromBucket);
    const to = db.prepare(
      'SELECT * FROM buckets WHERE child_id = ? AND type = ?'
    ).get(childId, toBucket);

    if (!from || !to) throw new NotFoundError('Bucket not found');
    if (from.balance_cents < amountCents) throw new AppError('Insufficient balance');

    // Check invest lock
    if (fromBucket === 'invest' && from.locked_until) {
      if (new Date(from.locked_until) > new Date()) {
        throw new AppError(`Investment is locked until ${from.locked_until}`);
      }
    }

    db.prepare('UPDATE buckets SET balance_cents = balance_cents - ? WHERE id = ?').run(amountCents, from.id);
    db.prepare('UPDATE buckets SET balance_cents = balance_cents + ? WHERE id = ?').run(amountCents, to.id);

    // If moving to invest, set lock
    if (toBucket === 'invest') {
      const profile = db.prepare('SELECT invest_lock_days FROM children_profiles WHERE user_id = ?').get(childId);
      const lockDays = profile?.invest_lock_days || 30;
      const lockUntil = new Date(Date.now() + lockDays * 24 * 60 * 60 * 1000).toISOString();
      db.prepare('UPDATE buckets SET locked_until = ? WHERE child_id = ? AND type = ?').run(lockUntil, childId, 'invest');
    }

    db.prepare(
      'INSERT INTO transactions (child_id, type, from_bucket, to_bucket, amount_cents, note) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(childId, 'transfer', fromBucket, toBucket, amountCents, `Transfer from ${fromBucket} to ${toBucket}`);
  });

  doTransfer();
  return getBuckets(childId);
}

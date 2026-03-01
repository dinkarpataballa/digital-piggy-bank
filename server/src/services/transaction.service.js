import db from '../db/connection.js';
import { AppError, NotFoundError } from '../utils/errors.js';

export function deposit(childId, familyId, { amountCents, targetBucket, note }) {
  // Verify child belongs to family
  const child = db.prepare(
    "SELECT id FROM users WHERE id = ? AND family_id = ? AND role = 'child'"
  ).get(childId, familyId);
  if (!child) throw new NotFoundError('Child not found in your family');

  if (amountCents <= 0) throw new AppError('Amount must be positive');

  const doDeposit = db.transaction(() => {
    const bucket = db.prepare(
      'SELECT * FROM buckets WHERE child_id = ? AND type = ?'
    ).get(childId, targetBucket || 'spend');
    if (!bucket) throw new NotFoundError('Bucket not found');

    db.prepare('UPDATE buckets SET balance_cents = balance_cents + ? WHERE id = ?').run(amountCents, bucket.id);

    db.prepare(
      'INSERT INTO transactions (child_id, type, to_bucket, amount_cents, note) VALUES (?, ?, ?, ?, ?)'
    ).run(childId, 'deposit', targetBucket || 'spend', amountCents, note || 'Deposit from parent');
  });

  doDeposit();

  return db.prepare('SELECT id, type, balance_cents, locked_until FROM buckets WHERE child_id = ?').all(childId);
}

export function spend(childId, { amountCents, note }) {
  if (amountCents <= 0) throw new AppError('Amount must be positive');

  const doSpend = db.transaction(() => {
    const bucket = db.prepare(
      "SELECT * FROM buckets WHERE child_id = ? AND type = 'spend'"
    ).get(childId);
    if (!bucket) throw new NotFoundError('Spend bucket not found');
    if (bucket.balance_cents < amountCents) throw new AppError('Insufficient balance in Spend bucket');

    db.prepare('UPDATE buckets SET balance_cents = balance_cents - ? WHERE id = ?').run(amountCents, bucket.id);

    db.prepare(
      'INSERT INTO transactions (child_id, type, from_bucket, amount_cents, note) VALUES (?, ?, ?, ?, ?)'
    ).run(childId, 'spend', 'spend', amountCents, note || 'Spending');
  });

  doSpend();

  return db.prepare('SELECT id, type, balance_cents, locked_until FROM buckets WHERE child_id = ?').all(childId);
}

export function getTransactions(childId, { limit = 50, offset = 0 } = {}) {
  return db.prepare(
    'SELECT * FROM transactions WHERE child_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(childId, limit, offset);
}

import db from '../db/connection.js';
import { AppError, NotFoundError } from '../utils/errors.js';

export function getRecurring(familyId) {
  return db.prepare(`
    SELECT rd.*, cp.display_name
    FROM recurring_deposits rd
    JOIN users u ON u.id = rd.child_id
    JOIN children_profiles cp ON cp.user_id = rd.child_id
    WHERE u.family_id = ?
    ORDER BY rd.created_at DESC
  `).all(familyId);
}

export function createRecurring(familyId, { childId, amountCents, frequency, targetBucket, dayOfWeek }) {
  const child = db.prepare(
    "SELECT id FROM users WHERE id = ? AND family_id = ? AND role = 'child'"
  ).get(childId, familyId);
  if (!child) throw new NotFoundError('Child not found in your family');

  if (amountCents <= 0) throw new AppError('Amount must be positive');

  const result = db.prepare(
    'INSERT INTO recurring_deposits (child_id, amount_cents, frequency, target_bucket, day_of_week) VALUES (?, ?, ?, ?, ?)'
  ).run(childId, amountCents, frequency, targetBucket || 'spend', dayOfWeek ?? 1);

  return db.prepare('SELECT * FROM recurring_deposits WHERE id = ?').get(result.lastInsertRowid);
}

export function updateRecurring(id, familyId, updates) {
  const rd = db.prepare(`
    SELECT rd.* FROM recurring_deposits rd
    JOIN users u ON u.id = rd.child_id
    WHERE rd.id = ? AND u.family_id = ?
  `).get(id, familyId);
  if (!rd) throw new NotFoundError('Recurring deposit not found');

  const fields = [];
  const values = [];

  if (updates.amountCents !== undefined) { fields.push('amount_cents = ?'); values.push(updates.amountCents); }
  if (updates.frequency !== undefined) { fields.push('frequency = ?'); values.push(updates.frequency); }
  if (updates.targetBucket !== undefined) { fields.push('target_bucket = ?'); values.push(updates.targetBucket); }
  if (updates.dayOfWeek !== undefined) { fields.push('day_of_week = ?'); values.push(updates.dayOfWeek); }
  if (updates.active !== undefined) { fields.push('active = ?'); values.push(updates.active ? 1 : 0); }

  if (fields.length > 0) {
    values.push(id);
    db.prepare(`UPDATE recurring_deposits SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }

  return db.prepare('SELECT * FROM recurring_deposits WHERE id = ?').get(id);
}

export function deleteRecurring(id, familyId) {
  const rd = db.prepare(`
    SELECT rd.id FROM recurring_deposits rd
    JOIN users u ON u.id = rd.child_id
    WHERE rd.id = ? AND u.family_id = ?
  `).get(id, familyId);
  if (!rd) throw new NotFoundError('Recurring deposit not found');

  db.prepare('DELETE FROM recurring_deposits WHERE id = ?').run(id);
}

export function processRecurringDeposits() {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon, etc.

  const due = db.prepare(
    'SELECT * FROM recurring_deposits WHERE active = 1 AND day_of_week = ?'
  ).all(dayOfWeek);

  const process = db.transaction(() => {
    let count = 0;
    for (const rd of due) {
      // Check if already run today
      if (rd.last_run) {
        const lastRun = new Date(rd.last_run);
        if (lastRun.toDateString() === today.toDateString()) continue;
      }

      const bucket = db.prepare(
        'SELECT * FROM buckets WHERE child_id = ? AND type = ?'
      ).get(rd.child_id, rd.target_bucket);
      if (!bucket) continue;

      db.prepare('UPDATE buckets SET balance_cents = balance_cents + ? WHERE id = ?').run(rd.amount_cents, bucket.id);

      db.prepare(
        'INSERT INTO transactions (child_id, type, to_bucket, amount_cents, note) VALUES (?, ?, ?, ?, ?)'
      ).run(rd.child_id, 'allowance', rd.target_bucket, rd.amount_cents, `${rd.frequency} allowance`);

      db.prepare('UPDATE recurring_deposits SET last_run = ? WHERE id = ?').run(today.toISOString(), rd.id);
      count++;
    }
    return count;
  });

  return { processed: process() };
}

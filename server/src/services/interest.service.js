import db from '../db/connection.js';

export function runInterestForAll() {
  const children = db.prepare(`
    SELECT cp.user_id, cp.savings_interest_rate, cp.invest_interest_rate
    FROM children_profiles cp
    JOIN users u ON u.id = cp.user_id
  `).all();

  let totalEarned = 0;

  const applyInterest = db.transaction(() => {
    for (const child of children) {
      totalEarned += applyBucketInterest(child.user_id, 'save', child.savings_interest_rate);
      totalEarned += applyBucketInterest(child.user_id, 'invest', child.invest_interest_rate);
    }
  });

  applyInterest();
  return { childrenProcessed: children.length, totalEarnedCents: totalEarned };
}

function applyBucketInterest(childId, bucketType, annualRate) {
  if (!annualRate || annualRate <= 0) return 0;

  const bucket = db.prepare(
    'SELECT * FROM buckets WHERE child_id = ? AND type = ?'
  ).get(childId, bucketType);
  if (!bucket || bucket.balance_cents <= 0) return 0;

  const weeklyRate = annualRate / 100 / 52;
  const interestCents = Math.round(bucket.balance_cents * weeklyRate);
  if (interestCents <= 0) return 0;

  db.prepare('UPDATE buckets SET balance_cents = balance_cents + ? WHERE id = ?').run(interestCents, bucket.id);

  db.prepare(
    'INSERT INTO interest_log (child_id, bucket_type, principal_cents, rate, interest_earned_cents) VALUES (?, ?, ?, ?, ?)'
  ).run(childId, bucketType, bucket.balance_cents, annualRate, interestCents);

  db.prepare(
    'INSERT INTO transactions (child_id, type, to_bucket, amount_cents, note) VALUES (?, ?, ?, ?, ?)'
  ).run(childId, 'interest', bucketType, interestCents, `Weekly ${bucketType} interest at ${annualRate}%`);

  return interestCents;
}

export function getInterestHistory(childId) {
  return db.prepare(
    'SELECT * FROM interest_log WHERE child_id = ? ORDER BY compounded_at DESC'
  ).all(childId);
}

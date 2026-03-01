import db from '../db/connection.js';
import { hashPassword } from '../utils/password.js';
import { AppError, NotFoundError } from '../utils/errors.js';

export function getChildren(familyId) {
  return db.prepare(`
    SELECT u.id, u.username, cp.display_name, cp.avatar,
           cp.savings_interest_rate, cp.invest_interest_rate, cp.invest_lock_days
    FROM users u
    JOIN children_profiles cp ON cp.user_id = u.id
    WHERE u.family_id = ? AND u.role = 'child'
  `).all(familyId);
}

export async function createChild({ username, password, displayName, avatar, familyId }) {
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) throw new AppError('Username already taken');

  const passwordHash = await hashPassword(password);

  const insertUser = db.prepare(
    'INSERT INTO users (username, password_hash, role, family_id) VALUES (?, ?, ?, ?)'
  );
  const insertProfile = db.prepare(
    'INSERT INTO children_profiles (user_id, display_name, avatar) VALUES (?, ?, ?)'
  );
  const insertBucket = db.prepare(
    'INSERT INTO buckets (child_id, type, balance_cents) VALUES (?, ?, 0)'
  );

  const create = db.transaction(() => {
    const result = insertUser.run(username, passwordHash, 'child', familyId);
    const childId = result.lastInsertRowid;
    insertProfile.run(childId, displayName || username, avatar || '🐷');
    insertBucket.run(childId, 'spend');
    insertBucket.run(childId, 'save');
    insertBucket.run(childId, 'invest');
    return childId;
  });

  const childId = create();
  return getChild(childId, familyId);
}

export function getChild(childId, familyId) {
  const child = db.prepare(`
    SELECT u.id, u.username, cp.display_name, cp.avatar,
           cp.savings_interest_rate, cp.invest_interest_rate, cp.invest_lock_days
    FROM users u
    JOIN children_profiles cp ON cp.user_id = u.id
    WHERE u.id = ? AND u.family_id = ? AND u.role = 'child'
  `).get(childId, familyId);

  if (!child) throw new NotFoundError('Child not found');

  const buckets = db.prepare(
    'SELECT id, type, balance_cents, locked_until FROM buckets WHERE child_id = ?'
  ).all(childId);

  return { ...child, buckets };
}

export function updateChild(childId, familyId, updates) {
  const child = db.prepare(
    "SELECT id FROM users WHERE id = ? AND family_id = ? AND role = 'child'"
  ).get(childId, familyId);
  if (!child) throw new NotFoundError('Child not found');

  const fields = [];
  const values = [];

  if (updates.displayName !== undefined) { fields.push('display_name = ?'); values.push(updates.displayName); }
  if (updates.avatar !== undefined) { fields.push('avatar = ?'); values.push(updates.avatar); }

  if (fields.length > 0) {
    values.push(childId);
    db.prepare(`UPDATE children_profiles SET ${fields.join(', ')} WHERE user_id = ?`).run(...values);
  }

  return getChild(childId, familyId);
}

export function updateInterestSettings(childId, familyId, settings) {
  const child = db.prepare(
    "SELECT id FROM users WHERE id = ? AND family_id = ? AND role = 'child'"
  ).get(childId, familyId);
  if (!child) throw new NotFoundError('Child not found');

  const fields = [];
  const values = [];

  if (settings.savingsInterestRate !== undefined) {
    fields.push('savings_interest_rate = ?'); values.push(settings.savingsInterestRate);
  }
  if (settings.investInterestRate !== undefined) {
    fields.push('invest_interest_rate = ?'); values.push(settings.investInterestRate);
  }
  if (settings.investLockDays !== undefined) {
    fields.push('invest_lock_days = ?'); values.push(settings.investLockDays);
  }

  if (fields.length > 0) {
    values.push(childId);
    db.prepare(`UPDATE children_profiles SET ${fields.join(', ')} WHERE user_id = ?`).run(...values);
  }

  return getChild(childId, familyId);
}

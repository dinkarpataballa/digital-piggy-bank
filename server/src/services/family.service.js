import crypto from 'crypto';
import db from '../db/connection.js';
import { AppError, NotFoundError } from '../utils/errors.js';

export function getFamily(familyId) {
  const family = db.prepare('SELECT * FROM families WHERE id = ?').get(familyId);
  if (!family) throw new NotFoundError('Family not found');

  const members = db.prepare(
    'SELECT id, username, role FROM users WHERE family_id = ?'
  ).all(familyId);

  return { ...family, members };
}

export function createInvite(familyId) {
  const code = crypto.randomBytes(4).toString('hex').toUpperCase();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(
    'INSERT INTO invites (family_id, invite_code, expires_at) VALUES (?, ?, ?)'
  ).run(familyId, code, expiresAt);

  return { inviteCode: code, expiresAt };
}

export function getInvites(familyId) {
  return db.prepare(
    `SELECT id, invite_code, expires_at, accepted_by, created_at FROM invites WHERE family_id = ? ORDER BY created_at DESC`
  ).all(familyId);
}

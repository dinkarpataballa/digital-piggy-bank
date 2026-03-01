import crypto from 'crypto';
import db from '../db/connection.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { AppError, UnauthorizedError } from '../utils/errors.js';
import { verifyFirebaseToken } from '../utils/firebase.js';
import { sendResetEmail } from '../utils/email.js';

export async function register({ username, password, role, familyName, inviteCode, email }) {
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) throw new AppError('Username already taken');

  if (email) {
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingEmail) throw new AppError('Email already in use');
  }

  const passwordHash = await hashPassword(password);
  let familyId = null;

  if (role === 'parent' && inviteCode) {
    const invite = db.prepare(
      `SELECT * FROM invites WHERE invite_code = ? AND accepted_by IS NULL AND expires_at > datetime('now')`
    ).get(inviteCode);
    if (!invite) throw new AppError('Invalid or expired invite code');
    familyId = invite.family_id;

    const result = db.prepare(
      'INSERT INTO users (username, password_hash, role, family_id, email) VALUES (?, ?, ?, ?, ?)'
    ).run(username, passwordHash, role, familyId, email || null);

    db.prepare('UPDATE invites SET accepted_by = ? WHERE id = ?').run(result.lastInsertRowid, invite.id);

    const user = { id: result.lastInsertRowid, username, role, familyId, email: email || null };
    return { user, token: signToken(user) };
  }

  if (role === 'parent') {
    const family = db.prepare('INSERT INTO families (name) VALUES (?)').run(familyName || `${username}'s Family`);
    familyId = family.lastInsertRowid;
    db.prepare('UPDATE families SET created_by = ? WHERE id = ?').run(null, familyId);
  }

  const result = db.prepare(
    'INSERT INTO users (username, password_hash, role, family_id, email) VALUES (?, ?, ?, ?, ?)'
  ).run(username, passwordHash, role, familyId, email || null);

  if (role === 'parent') {
    db.prepare('UPDATE families SET created_by = ? WHERE id = ?').run(result.lastInsertRowid, familyId);
  }

  const user = { id: result.lastInsertRowid, username, role, familyId, email: email || null };
  return { user, token: signToken(user) };
}

export async function login({ identifier, password }) {
  const user = db.prepare(
    'SELECT * FROM users WHERE username = ? OR email = ?'
  ).get(identifier, identifier);
  if (!user) throw new UnauthorizedError('Invalid credentials');

  if (user.auth_provider === 'google') {
    throw new AppError('This account uses Google Sign-In. Please sign in with Google.');
  }

  const valid = await comparePassword(password, user.password_hash);
  if (!valid) throw new UnauthorizedError('Invalid credentials');

  const payload = { id: user.id, username: user.username, role: user.role, familyId: user.family_id, email: user.email };
  return { user: payload, token: signToken(payload) };
}

export function getMe(userId) {
  const user = db.prepare('SELECT id, username, role, family_id, email FROM users WHERE id = ?').get(userId);
  if (!user) throw new UnauthorizedError('User not found');
  return { id: user.id, username: user.username, role: user.role, familyId: user.family_id, email: user.email };
}

export async function googleSignIn({ firebaseIdToken }) {
  const decoded = await verifyFirebaseToken(firebaseIdToken);
  const email = decoded.email;
  if (!email) throw new AppError('Google account has no email');

  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (existing) {
    const payload = { id: existing.id, username: existing.username, role: existing.role, familyId: existing.family_id, email: existing.email };
    return { user: payload, token: signToken(payload) };
  }

  // Auto-generate username from email prefix, ensure uniqueness
  let baseUsername = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');
  if (baseUsername.length < 3) baseUsername = baseUsername + 'user';
  let username = baseUsername;
  let counter = 1;
  while (db.prepare('SELECT id FROM users WHERE username = ?').get(username)) {
    username = `${baseUsername}${counter}`;
    counter++;
  }

  // Create family for the new parent
  const family = db.prepare('INSERT INTO families (name) VALUES (?)').run(`${username}'s Family`);
  const familyId = family.lastInsertRowid;

  const result = db.prepare(
    'INSERT INTO users (username, password_hash, role, family_id, email, auth_provider) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(username, 'GOOGLE_AUTH_NO_PASSWORD', 'parent', familyId, email, 'google');

  db.prepare('UPDATE families SET created_by = ? WHERE id = ?').run(result.lastInsertRowid, familyId);

  const user = { id: result.lastInsertRowid, username, role: 'parent', familyId, email };
  return { user, token: signToken(user) };
}

export async function forgotPassword({ email }) {
  // Always return success to prevent email enumeration
  const user = db.prepare("SELECT * FROM users WHERE email = ? AND auth_provider = 'local'").get(email);
  if (!user) return { message: 'If an account with that email exists, a reset link has been sent.' };

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

  db.prepare(
    'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)'
  ).run(user.id, token, expiresAt);

  await sendResetEmail(email, token);

  return { message: 'If an account with that email exists, a reset link has been sent.' };
}

export async function resetPassword({ token, newPassword }) {
  const record = db.prepare(
    `SELECT * FROM password_reset_tokens WHERE token = ? AND used_at IS NULL AND expires_at > datetime('now')`
  ).get(token);
  if (!record) throw new AppError('Invalid or expired reset token');

  const passwordHash = await hashPassword(newPassword);

  const update = db.transaction(() => {
    db.prepare('UPDATE users SET password_hash = ?, auth_provider = ? WHERE id = ?').run(passwordHash, 'local', record.user_id);
    db.prepare("UPDATE password_reset_tokens SET used_at = datetime('now') WHERE id = ?").run(record.id);
  });
  update();

  return { message: 'Password has been reset successfully.' };
}

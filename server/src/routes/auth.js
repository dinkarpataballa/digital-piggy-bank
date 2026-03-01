import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import * as authService from '../services/auth.service.js';

const router = Router();

const registerSchema = z.object({
  username: z.string().min(3).max(30),
  password: z.string().min(4).max(100),
  role: z.enum(['parent']),
  familyName: z.string().optional(),
  inviteCode: z.string().optional(),
  email: z.string().email().optional(),
});

const loginSchema = z.object({
  identifier: z.string(),
  password: z.string(),
});

const googleSignInSchema = z.object({
  firebaseIdToken: z.string(),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(4).max(100),
});

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) { next(err); }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/me', authenticate, (req, res, next) => {
  try {
    const user = authService.getMe(req.user.id);
    res.json(user);
  } catch (err) { next(err); }
});

router.post('/google', validate(googleSignInSchema), async (req, res, next) => {
  try {
    const result = await authService.googleSignIn(req.body);
    res.json(result);
  } catch (err) { next(err); }
});

router.post('/forgot-password', validate(forgotPasswordSchema), async (req, res, next) => {
  try {
    const result = await authService.forgotPassword(req.body);
    res.json(result);
  } catch (err) { next(err); }
});

router.post('/reset-password', validate(resetPasswordSchema), async (req, res, next) => {
  try {
    const result = await authService.resetPassword(req.body);
    res.json(result);
  } catch (err) { next(err); }
});

export default router;

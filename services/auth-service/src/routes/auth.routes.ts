import { Router } from 'express';
import Joi from 'joi';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

const loginSchema = Joi.object({ user_id: Joi.number().required(), name: Joi.string().optional(), email: Joi.string().optional(), password: Joi.string().required() });

router.post('/login', async (req, res) => {
  const { error } = loginSchema.validate(req.body);
  if (error) return res.status(422).json({ message: 'Validation error' });
  const { user_id, password } = req.body;
  const rows = await query<any>('SELECT id, username, email, role, password_hash, branch_id FROM users WHERE id=$1', [user_id]);
  const user = rows[0];
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const access = jwt.sign({ id: user.id, role: user.role, branch_id: user.branch_id }, process.env.JWT_ACCESS_SECRET || 'access', { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' });
  const refresh = jwt.sign({ id: user.id, role: user.role, branch_id: user.branch_id }, process.env.JWT_REFRESH_SECRET || 'refresh', { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' });
  res.json({ data: { token: access, refresh, user: { id: user.id, username: user.username, email: user.email, role: user.role } } });
});

router.post('/logout', (req, res) => res.json({ message: 'Logged out' }));

router.post('/refresh', (req, res) => {
  const { refresh } = req.body || {};
  try {
    const decoded = jwt.verify(refresh, process.env.JWT_REFRESH_SECRET || 'refresh') as any;
    const access = jwt.sign({ id: decoded.id, role: decoded.role, branch_id: decoded.branch_id }, process.env.JWT_ACCESS_SECRET || 'access', { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' });
    res.json({ data: { token: access } });
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

router.get('/permissions', (req, res) => {
  res.json({ data: { roles: ['super_admin','admin','head_department','branch_manager','staff'] } });
});

router.post('/change-password', async (req, res) => {
  const { username, new_password } = req.body || {};
  if (!username || !new_password) return res.status(422).json({ message: 'Validation error' });
  const hash = await bcrypt.hash(new_password, 10);
  await query('UPDATE users SET password_hash=$1 WHERE username=$2', [hash, username]);
  res.json({ message: 'Password changed' });
});

router.post('/reset-password', async (req, res) => {
  res.json({ message: 'Reset initiated' });
});

export default router;

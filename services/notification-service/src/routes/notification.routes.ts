import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

router.post('/email', authenticate, async (req, res) => {
  const { to, subject, body } = req.body || {};
  if (!to || !subject) return res.status(422).json({ message: 'Validation error' });
  await query('INSERT INTO audit_logs (user_id, action, new_value) VALUES ($1,$2,$3::jsonb)', [(req as any).user?.id, 'email_sent', JSON.stringify({ to, subject })]);
  res.json({ message: 'Email queued' });
});

router.post('/sms', authenticate, async (req, res) => {
  const { to, body } = req.body || {};
  if (!to || !body) return res.status(422).json({ message: 'Validation error' });
  await query('INSERT INTO audit_logs (user_id, action, new_value) VALUES ($1,$2,$3::jsonb)', [(req as any).user?.id, 'sms_sent', JSON.stringify({ to })]);
  res.json({ message: 'SMS queued' });
});

router.post('/otp/send', authenticate, async (req, res) => {
  const { channel, target } = req.body || {};
  if (!channel || !target) return res.status(422).json({ message: 'Validation error' });
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expires = new Date(Date.now() + (Number(process.env.OTP_EXPIRATION_MIN || 5) * 60000));
  await query('INSERT INTO otps (channel, target, code, expires_at, verified) VALUES ($1,$2,$3,$4,false)', [channel, target, code, expires]);
  res.json({ message: 'OTP sent', data: { expires_at: expires.toISOString() } });
});

router.post('/otp/verify', authenticate, async (req, res) => {
  const { target, code } = req.body || {};
  if (!target || !code) return res.status(422).json({ message: 'Validation error' });
  const rows = await query<any>("SELECT id, expires_at, verified FROM otps WHERE target=$1 AND code=$2 ORDER BY id DESC LIMIT 1", [target, code]);
  const otp = rows[0];
  if (!otp) return res.status(400).json({ message: 'Invalid OTP' });
  if (otp.verified) return res.status(400).json({ message: 'Already verified' });
  if (new Date(otp.expires_at).getTime() < Date.now()) return res.status(400).json({ message: 'OTP expired' });
  await query('UPDATE otps SET verified=true WHERE id=$1', [otp.id]);
  res.json({ message: 'OTP verified' });
});

export default router;

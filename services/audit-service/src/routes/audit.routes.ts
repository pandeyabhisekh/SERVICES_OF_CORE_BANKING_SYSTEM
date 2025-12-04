import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

router.post('/log', authenticate, async (req: any, res) => {
  const { action, previous_value, new_value } = req.body || {};
  if (!action) return res.status(422).json({ message: 'Validation error' });
  await query('INSERT INTO audit_logs (user_id, action, previous_value, new_value) VALUES ($1,$2,$3::jsonb,$4::jsonb)', [req.user?.id, action, JSON.stringify(previous_value || null), JSON.stringify(new_value || null)]);
  res.json({ message: 'Logged' });
});

router.get('/search', authenticate, async (req, res) => {
  const { action, user_id } = req.query as any;
  const rows = await query('SELECT id, user_id, action, previous_value, new_value, timestamp FROM audit_logs WHERE ($1::text IS NULL OR action=$1) AND ($2::int IS NULL OR user_id=$2) ORDER BY timestamp DESC', [action || null, user_id ? Number(user_id) : null]);
  res.json({ data: rows });
});

export default router;

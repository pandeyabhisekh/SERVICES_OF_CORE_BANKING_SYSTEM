import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';
import { canCreateRole } from '../../../../shared/dist/types/permissions';
import bcrypt from 'bcryptjs';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const rows = await query('SELECT id, name, username, email, role, branch_id FROM users ORDER BY id DESC');
  res.json({ data: rows });
});

router.post('/', authenticate, async (req: any, res) => {
  const actor = req.user;
  const { name, username, email, role, branch_id, password } = req.body || {};
  if (!username || !password || !role) return res.status(422).json({ message: 'Validation error' });
  if ((role === 'staff' || role === 'branch_manager') && !branch_id) return res.status(422).json({ message: 'Branch is required' });
  if (!canCreateRole(actor?.role, role)) return res.status(403).json({ message: 'Forbidden' });
  const hash = await bcrypt.hash(password, 10);
  const rows = await query<any>('INSERT INTO users (name, username, email, role, branch_id, password_hash, active) VALUES ($1,$2,$3,$4,$5,$6,true) RETURNING id, name, username, email, role, branch_id', [name, username, email, role, branch_id, hash]);
  res.status(201).json({ data: rows[0] });
});

router.get('/:id', authenticate, async (req, res) => {
  const rows = await query('SELECT id, name, username, email, role, branch_id FROM users WHERE id=$1', [req.params.id]);
  const user = rows[0];
  if (!user) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: user });
});

router.put('/:id', authenticate, async (req, res) => {
  const { name, email, role, branch_id } = req.body || {};
  const rows = await query('UPDATE users SET name=$1, email=$2, role=$3, branch_id=$4 WHERE id=$5 RETURNING id, name, username, email, role, branch_id', [name, email, role, branch_id, req.params.id]);
  const user = rows[0];
  if (!user) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: user });
});

router.delete('/:id', authenticate, async (req, res) => {
  await query('DELETE FROM users WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

router.post('/:id/reset-password', authenticate, async (req, res) => {
  const { new_password } = req.body || {};
  if (!new_password) return res.status(422).json({ message: 'Validation error' });
  const hash = await bcrypt.hash(new_password, 10);
  await query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, req.params.id]);
  res.json({ message: 'Password reset' });
});

router.post('/:id/role', authenticate, async (req, res) => {
  const { role } = req.body || {};
  const rows = await query('UPDATE users SET role=$1 WHERE id=$2 RETURNING id, name, username, email, role, branch_id', [role, req.params.id]);
  const user = rows[0];
  if (!user) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: user });
});

export default router;
router.post('/:id/lock', authenticate, async (req: any, res) => {
  const actor = req.user;
  const { target_role } = req.body || {};
  if (!(actor?.role === 'super_admin' && target_role === 'admin') && !(actor?.role === 'admin' && target_role === 'head_department') && !(actor?.role === 'head_department' && (target_role === 'branch_manager' || target_role === 'staff'))) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const rows = await query('UPDATE users SET active=false WHERE id=$1 RETURNING id, name, username, email, role, branch_id, active', [req.params.id]);
  const user = rows[0];
  if (!user) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: user });
});

router.post('/:id/unlock', authenticate, async (req: any, res) => {
  const rows = await query('UPDATE users SET active=true WHERE id=$1 RETURNING id, name, username, email, role, branch_id, active', [req.params.id]);
  const user = rows[0];
  if (!user) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: user });
});

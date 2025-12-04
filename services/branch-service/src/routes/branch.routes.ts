import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const rows = await query('SELECT id, name, code, address FROM branches ORDER BY id DESC');
  res.json({ data: rows });
});

router.post('/', authenticate, async (req, res) => {
  const { name, code, address } = req.body || {};
  if (!name || !code) return res.status(422).json({ message: 'Validation error' });
  const rows = await query('INSERT INTO branches (name, code, address) VALUES ($1,$2,$3) RETURNING id, name, code, address', [name, code, address]);
  res.status(201).json({ data: rows[0] });
});

router.get('/:id', authenticate, async (req, res) => {
  const rows = await query('SELECT id, name, code, address FROM branches WHERE id=$1', [req.params.id]);
  const branch = rows[0];
  if (!branch) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: branch });
});

router.put('/:id', authenticate, async (req, res) => {
  const { name, code, address } = req.body || {};
  const rows = await query('UPDATE branches SET name=$1, code=$2, address=$3 WHERE id=$4 RETURNING id, name, code, address', [name, code, address, req.params.id]);
  const branch = rows[0];
  if (!branch) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: branch });
});

router.delete('/:id', authenticate, async (req, res) => {
  await query('DELETE FROM branches WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

router.get('/:id/staff', authenticate, async (req, res) => {
  const rows = await query('SELECT id, name, username, email, role FROM users WHERE branch_id=$1', [req.params.id]);
  res.json({ data: rows });
});

export default router;

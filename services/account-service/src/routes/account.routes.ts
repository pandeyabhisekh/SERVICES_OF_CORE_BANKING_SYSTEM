import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const rows = await query('SELECT id, account_number, customer_id, account_type, balance, status FROM accounts ORDER BY id DESC');
  res.json({ data: rows });
});

router.post('/', authenticate, async (req: any, res) => {
  const { customer_id, account_type } = req.body || {};
  if (!customer_id || !account_type) return res.status(422).json({ message: 'Validation error' });
  const actor = req.user;
  if (!(actor?.role === 'branch_manager' || actor?.role === 'staff')) return res.status(403).json({ message: 'Forbidden' });
  const account_number = `AC${Date.now()}`;
  const rows = await query('INSERT INTO accounts (customer_id, account_number, account_type, branch_id) VALUES ($1,$2,$3,$4) RETURNING id, account_number, customer_id, account_type, balance, status, branch_id', [customer_id, account_number, account_type, actor.branch_id]);
  res.status(201).json({ data: rows[0] });
});

router.get('/:id', authenticate, async (req, res) => {
  const rows = await query('SELECT id, account_number, customer_id, account_type, balance, status FROM accounts WHERE id=$1', [req.params.id]);
  const acc = rows[0];
  if (!acc) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: acc });
});

router.post('/:id/close', authenticate, async (req, res) => {
  const rows = await query("UPDATE accounts SET status='CLOSED' WHERE id=$1 RETURNING id, account_number, customer_id, account_type, balance, status", [req.params.id]);
  const acc = rows[0];
  if (!acc) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: acc });
});

router.get('/:id/balance', authenticate, async (req, res) => {
  const rows = await query('SELECT balance FROM accounts WHERE id=$1', [req.params.id]);
  const row = rows[0];
  if (!row) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: { balance: row.balance } });
});

router.get('/:id/statement', authenticate, async (req, res) => {
  const rows = await query('SELECT id, type, amount, status, reference, created_at FROM transactions WHERE account_id=$1 ORDER BY created_at DESC', [req.params.id]);
  res.json({ data: rows });
});

export default router;

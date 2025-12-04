import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const rows = await query('SELECT id, account_id, type, amount, maker_id, checker_id, status, reference, created_at FROM transactions ORDER BY created_at DESC');
  res.json({ data: rows });
});

router.post('/deposit', authenticate, async (req, res) => {
  await createTx(req, res, 'deposit');
});
router.post('/withdraw', authenticate, async (req, res) => {
  await createTx(req, res, 'withdraw');
});
router.post('/transfer', authenticate, async (req, res) => {
  await createTx(req, res, 'transfer');
});

async function createTx(req: any, res: any, type: string) {
  const { account_id, amount } = req.body || {};
  const maker = req.user?.id;
  if (!account_id || typeof amount !== 'number') return res.status(422).json({ message: 'Validation error' });
  const accRows = await query<any>('SELECT branch_id FROM accounts WHERE id=$1', [account_id]);
  const acc = accRows[0];
  if (!acc) return res.status(404).json({ message: 'Account not found' });
  if (req.user?.role === 'branch_manager' || req.user?.role === 'staff') {
    if (acc.branch_id !== req.user?.branch_id) return res.status(403).json({ message: 'Forbidden: wrong branch' });
  }
  const ref = `TX-${Date.now()}`;
  const rows = await query<any>("INSERT INTO transactions (account_id, type, amount, maker_id, status, reference) VALUES ($1,$2,$3,$4,'pending',$5) RETURNING id, account_id, type, amount, maker_id, checker_id, status, reference, created_at", [account_id, type, amount, maker, ref]);
  await query("INSERT INTO approvals (entity_type, entity_id, maker, status) VALUES ('transaction',$1,$2,'pending')", [rows[0].id, maker]);
  res.status(201).json({ data: rows[0] });
}

router.get('/:id/status', authenticate, async (req, res) => {
  const rows = await query('SELECT status FROM transactions WHERE id=$1', [req.params.id]);
  const row = rows[0];
  if (!row) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: { status: row.status } });
});

export default router;

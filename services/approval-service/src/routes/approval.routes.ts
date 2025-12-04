import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const rows = await query('SELECT id, entity_type, entity_id, maker, checker, remarks, status, created_at FROM approvals ORDER BY created_at DESC');
  res.json({ data: rows });
});

router.get('/pending', authenticate, async (req, res) => {
  const rows = await query("SELECT id, entity_type, entity_id, maker, checker, remarks, status, created_at FROM approvals WHERE status='pending' ORDER BY created_at DESC");
  res.json({ data: rows });
});

router.post('/:id/approve', authenticate, async (req: any, res) => {
  if (!(req.user?.role === 'branch_manager' || req.user?.role === 'head_department')) return res.status(403).json({ message: 'Forbidden' });
  const checker = req.user?.id;
  const rows = await query<any>("UPDATE approvals SET status='approved', checker=$1 WHERE id=$2 RETURNING entity_type, entity_id", [checker, req.params.id]);
  const ap = rows[0];
  if (!ap) return res.status(404).json({ message: 'Resource not found' });
  if (ap.entity_type === 'transaction') {
    const txRows = await query<any>("UPDATE transactions SET status='approved', checker_id=$1 WHERE id=$2 RETURNING account_id, type, amount", [checker, ap.entity_id]);
    const tx = txRows[0];
    if (tx) {
      const sign = tx.type === 'deposit' ? 1 : tx.type === 'withdraw' ? -1 : 0;
      if (sign !== 0) await query("UPDATE accounts SET balance = balance + $1 WHERE id=$2", [tx.amount * sign, tx.account_id]);
    }
  }
  res.json({ message: 'Approved' });
});

router.post('/:id/reject', authenticate, async (req: any, res) => {
  if (!(req.user?.role === 'branch_manager' || req.user?.role === 'head_department')) return res.status(403).json({ message: 'Forbidden' });
  const checker = req.user?.id;
  const rows = await query("UPDATE approvals SET status='rejected', checker=$1 WHERE id=$2 RETURNING id", [checker, req.params.id]);
  if (!rows[0]) return res.status(404).json({ message: 'Resource not found' });
  await query("UPDATE transactions SET status='rejected' WHERE id=(SELECT entity_id FROM approvals WHERE id=$1)", [req.params.id]);
  res.json({ message: 'Rejected' });
});

export default router;

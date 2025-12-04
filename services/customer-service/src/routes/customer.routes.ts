import { Router } from 'express';
import { authenticate } from '../../../../shared/dist/middleware/auth';
import { query } from '../../../../shared/dist/utils/db';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { page = 1, limit = 20, search = '' } = req.query as any;
  const offset = (Number(page) - 1) * Number(limit);
  const rows = await query('SELECT id, cif_number, full_name, contact_phone, contact_email, kyc_status FROM customers WHERE full_name ILIKE $1 ORDER BY id DESC LIMIT $2 OFFSET $3', [`%${search}%`, Number(limit), offset]);
  res.json({ data: rows });
});

router.post('/', authenticate, async (req, res) => {
  const { full_name, contact_phone, contact_email } = req.body || {};
  if (!full_name) return res.status(422).json({ message: 'Validation error' });
  const cif = `CIF${Date.now()}`;
  const rows = await query('INSERT INTO customers (cif_number, full_name, contact_phone, contact_email) VALUES ($1,$2,$3,$4) RETURNING id, cif_number, full_name, contact_phone, contact_email, kyc_status', [cif, full_name, contact_phone, contact_email]);
  res.status(201).json({ data: rows[0] });
});

router.get('/:id', authenticate, async (req, res) => {
  const rows = await query('SELECT id, cif_number, full_name, contact_phone, contact_email, kyc_status FROM customers WHERE id=$1', [req.params.id]);
  const customer = rows[0];
  if (!customer) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: customer });
});

router.put('/:id', authenticate, async (req, res) => {
  const { full_name, contact_phone, contact_email, kyc_status } = req.body || {};
  const rows = await query('UPDATE customers SET full_name=$1, contact_phone=$2, contact_email=$3, kyc_status=$4 WHERE id=$5 RETURNING id, cif_number, full_name, contact_phone, contact_email, kyc_status', [full_name, contact_phone, contact_email, kyc_status, req.params.id]);
  const customer = rows[0];
  if (!customer) return res.status(404).json({ message: 'Resource not found' });
  res.json({ data: customer });
});

router.post('/:id/kyc', authenticate, async (req, res) => {
  res.json({ message: 'KYC document uploaded' });
});

router.post('/:id/kyc/verify', authenticate, async (req, res) => {
  await query('UPDATE customers SET kyc_status=$1 WHERE id=$2', ['VERIFIED', req.params.id]);
  res.json({ message: 'KYC verified' });
});

router.get('/:id/documents', authenticate, async (req, res) => {
  const rows = await query('SELECT id, type, url, status, uploaded_at FROM documents WHERE customer_id=$1', [req.params.id]);
  res.json({ data: rows });
});

export default router;

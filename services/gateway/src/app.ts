import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors({ origin: '*', allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json());
app.use(morgan('dev'));

const proxies: Array<{ path: string; target?: string }> = [
  { path: '/api/auth', target: process.env.AUTH_SERVICE_URL },
  { path: '/api/users', target: process.env.USER_SERVICE_URL },
  { path: '/api/customers', target: process.env.CUSTOMER_SERVICE_URL },
  { path: '/api/accounts', target: process.env.ACCOUNT_SERVICE_URL },
  { path: '/api/transactions', target: process.env.TRANSACTION_SERVICE_URL },
  { path: '/api/approvals', target: process.env.APPROVAL_SERVICE_URL },
  { path: '/api/branches', target: process.env.BRANCH_SERVICE_URL },
  { path: '/api/notifications', target: process.env.NOTIFICATION_SERVICE_URL },
  { path: '/api/audit', target: process.env.AUDIT_SERVICE_URL },
];

proxies.forEach(({ path, target }) => {
  if (!target) return;
  app.use(path, createProxyMiddleware({ target, changeOrigin: true, pathRewrite: { [`^${path}`]: '' } }));
});

app.get('/api/health', (req, res) => {
  res.json({ data: { status: 'ok', time: new Date().toISOString() } });
});

const port = Number(process.env.GATEWAY_PORT || process.env.PORT || 8000);
app.listen(port, () => {
  console.log(`Gateway listening at http://localhost:${port}`);
});

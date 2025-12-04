import { Pool } from 'pg';

let pool: Pool;

export function getPool() {
  if (!pool) {
    const config = {
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT || 5432),
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: false },
    } as any;
    if (process.env.DATABASE_URL) {
      Object.assign(config, { connectionString: process.env.DATABASE_URL });
    }
    pool = new Pool(config);
  }
  return pool;
}

export async function query<T = any>(text: string, params?: any[]) {
  const client = getPool();
  const res = await client.query(text, params);
  return res.rows as T[];
}


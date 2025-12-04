const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

async function run() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('DATABASE_URL is required');
    process.exit(1);
  }
  const pool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } });

  const schemaPath = path.resolve(__dirname, '../../../shared/db/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  const statements = sql
    .split(/;\s*\n/g)
    .map((s) => s.trim())
    .filter((s) => s.length);

  for (const stmt of statements) {
    await pool.query(stmt);
  }

  await pool.query("ALTER TABLE IF EXISTS accounts ADD COLUMN IF NOT EXISTS branch_id INTEGER REFERENCES branches(id)");
  await pool.query("ALTER TABLE IF EXISTS customers ADD COLUMN IF NOT EXISTS branch_id INTEGER REFERENCES branches(id)");

  const hash = await bcrypt.hash('staff@123', 10);
  await pool.query(
    `INSERT INTO users (name, username, email, role, branch_id, password_hash)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (username) DO NOTHING`,
    ['Staff User', 'staff', 'staff@example.com', 'staff', null, hash]
  );

  await pool.end();
  console.log('Schema initialized and default user seeded');
}

run().catch((e) => {
  console.error('Init failed', e);
  process.exit(1);
});

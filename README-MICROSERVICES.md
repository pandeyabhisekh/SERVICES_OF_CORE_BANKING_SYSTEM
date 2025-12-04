Overview

Gateway at `http://localhost:${GATEWAY_PORT}/api` proxies to microservices:
- /api/auth -> auth-service
- /api/users -> user-service
- /api/customers -> customer-service
- /api/accounts -> account-service
- /api/transactions -> transaction-service
- /api/approvals -> approval-service
- /api/branches -> branch-service
- /api/notifications -> notification-service
- /api/audit -> audit-service

Run
- Copy `.env.example` to `.env` and fill values (Neon DATABASE_URL optional)
- `docker-compose up --build` in `corebank`
- Frontend points to `VITE_API_BASE_URL=http://localhost:8000/api`

Database
- PostgreSQL schema is applied automatically from `shared/db/schema.sql`
- Seed users via SQL or user-service `POST /` route

Security
- JWT access/refresh via auth-service
- Role-based authorization in shared middleware


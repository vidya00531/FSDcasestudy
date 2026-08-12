# Mini ERP + CRM Operations Portal

This project is a full-stack ERP and CRM portal for a wholesale/distribution business. It includes authentication, customer management, product inventory, stock movement tracking, and sales challan flows using a real PostgreSQL database.

---

## Project overview

The app is built with:
- Node.js + TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- React + Vite + TypeScript
- Tailwind CSS

It is designed for internal teams such as:
- Admin
- Sales
- Warehouse
- Accounts

---

## What is implemented

- JWT-based authentication with role selection at login
- Role-based access control for protected routes
- Customer CRM with add/edit/search/list/view
- Follow-up notes and follow-up dates
- Product catalog with stock values and minimum stock alerts
- Stock movement ledger with IN/OUT records
- Sales challan creation and status flow
- Challan snapshot values for historical accuracy
- Dashboard metrics from real database data
- Real PostgreSQL data persistence

---

## Technology stack

### Backend
- Node.js
- TypeScript
- Express
- Prisma
- PostgreSQL
- bcryptjs
- jsonwebtoken
- Zod

### Frontend
- React
- Vite
- TypeScript
- Tailwind CSS
- Axios
- React Router

---

## Architecture

```text
React Frontend (localhost:5173)
      ↓
Express API (localhost:5000)
      ↓
JWT auth + role middleware
      ↓
Prisma ORM
      ↓
PostgreSQL database
```

---

## Required local setup

### Prerequisites

- Node.js installed and available in PowerShell
- PostgreSQL 16 installed locally
- A PostgreSQL database named mini_erp
- Postgres user with password vidya31

### 1. Start PostgreSQL

Make sure PostgreSQL is running on localhost:5432.

If needed in PowerShell:

```powershell
$env:Path = "C:\Program Files\nodejs;" + $env:Path
```

### 2. Configure backend environment

The project uses the backend environment file at:

- backend/.env

Example values already used in this project:

```env
DATABASE_URL="postgresql://postgres:vidya31@localhost:5432/mini_erp?schema=public"
JWT_SECRET="mini_erp_crm_super_secret_jwt_key_2026_spec"
PORT=5000
NODE_ENV="development"
FRONTEND_URL="http://localhost:5173"
```

The example file is:

- backend/.env.example

---

## Install and run locally

### Backend

Open PowerShell in the project root and run:

```powershell
Set-Location "C:\Users\Hp\Documents\FSDcasestudy\backend"
$env:Path = "C:\Program Files\nodejs;" + $env:Path
$env:DATABASE_URL = "postgresql://postgres:vidya31@localhost:5432/mini_erp?schema=public"

& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" exec prisma generate
& "C:\Program Files\nodejs\npm.cmd" exec prisma db push
& "C:\Program Files\nodejs\npm.cmd" run seed
& "C:\Program Files\nodejs\npm.cmd" run dev
```

The backend starts at:

- http://localhost:5000

### Frontend

In a second terminal:

```powershell
Set-Location "C:\Users\Hp\Documents\FSDcasestudy\frontend"
$env:Path = "C:\Program Files\nodejs;" + $env:Path

& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run dev -- --host 0.0.0.0
```

The frontend starts at:

- http://localhost:5173

---

## Seeded users and credentials

These users are created by the seed script:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@company.com | Admin@123 |
| Sales | sales@company.com | Sales@123 |
| Warehouse | warehouse@company.com | Warehouse@123 |
| Accounts | accounts@company.com | Accounts@123 |

---

## Role-based access behavior

### Admin
- Full system access

### Sales
- Customer CRM access
- Sales challan access
- Product visibility in relevant flows

### Warehouse
- Product management
- Inventory updates
- Stock movements

### Accounts
- Read-access to customers, products, and challans as configured

Important: the real authorization is enforced on the backend routes, not only through hidden frontend buttons.

---

## Key business logic

### Draft challan
- Draft challans do not reduce stock
- No stock movement OUT is created

### Confirmed challan
- The backend verifies stock for every item
- If not enough stock exists, the operation fails
- If stock is sufficient, stock is deducted and OUT movement records are created
- The whole operation is wrapped in a transaction so there is no partial deduction

### Insufficient stock rule
- If any item is below the requested quantity, the confirm operation fails
- Product stock remains unchanged
- No partial stock deduction occurs
- No OUT stock movement is created for the failed transaction

### Product snapshot rule
- Challan items capture historical values like:
  - product name
  - SKU
  - unit price
  - quantity
  - total snapshot
- These values remain visible even if the original product later changes

---

## API quick reference

### Authentication

```http
POST /api/auth/login
GET /api/auth/profile
```

### Dashboard

```http
GET /api/dashboard
```

### Customers

```http
GET /api/customers
POST /api/customers
GET /api/customers/:id
PUT /api/customers/:id
POST /api/customers/:id/follow-ups
```

### Products

```http
GET /api/products
POST /api/products
GET /api/products/:id
PUT /api/products/:id
```

### Stock movement

```http
GET /api/stock-movements
POST /api/stock-movements
```

### Challans

```http
GET /api/challans
POST /api/challans
GET /api/challans/:id
POST /api/challans/:id/confirm
POST /api/challans/:id/cancel
```

---

## Postman

The project includes a Postman collection at:

- postman_collection.json

Local base URL for testing:

```text
http://localhost:5000/api
```

If using Postman, set the token variable to the JWT returned by the login call.

---

## Local database verification

To query the live PostgreSQL database directly:

```powershell
$env:PGPASSWORD='vidya31'
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -h localhost -d mini_erp -c "SELECT id, email, role FROM public.""User"" ORDER BY email;"
```

Note: table names are case-sensitive when quoted in PostgreSQL.

---

## Deployment status

This project is verified working locally, but production deployment is not yet completed.

The current verified local setup is:
- backend running at localhost:5000
- frontend running at localhost:5173
- PostgreSQL running locally with the configured database

Production deployment can be completed later with:
- frontend: Vercel or Netlify
- backend: Render or Railway
- database: Neon, Supabase, or Render Postgres

---

## Known limitations / assumptions

- Local deployment is confirmed, but live production hosting is not yet set up
- README reflects the verified local setup, not an unverified live deployment
- The project currently uses local PostgreSQL credentials for development
- Sensitive values should never be committed to Git
- The repository should not include .env files or local secrets

---

## Useful commands

### Backend setup

```powershell
cd backend
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

### Frontend setup

```powershell
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```

### Build check

```powershell
cd backend
npm run build
```

```powershell
cd frontend
npm run build
```

---

## Final note

This README is based on the actual working configuration of the current project, not a generic template. The project is configured to work with PostgreSQL locally and has verified login + RBAC + seed flow in the current environment.
```

---

## Switching to PostgreSQL

1. Install PostgreSQL locally or use a free cloud provider (Supabase, Neon, Railway)
2. Update `backend/prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Update `backend/.env`:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/mini_erp?schema=public"
   ```
4. Run migrations:
   ```bash
   npx prisma db push
   npm run seed
   ```

---

## Deployment (Free Tier)

### Backend → Render / Railway
- Set environment variables in the dashboard
- Build command: `npm install && npx prisma generate && npx prisma db push`
- Start command: `npm start`

### Frontend → Vercel / Netlify
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` if using a separate domain instead of Vite proxy

### Database → Neon / Supabase (Free PostgreSQL)
- Create a project and copy the connection string
- Use it as `DATABASE_URL` in your backend environment

---

## Assumptions

1. Challan cancellation of a **CONFIRMED** challan atomically restores stock (IN movements created)
2. SQLite is used for zero-config local development; the schema is fully PostgreSQL-compatible
3. Product `currentStock` in the `updateProduct` endpoint does not create a stock movement — use the `/stock-movements` endpoint for audited adjustments
4. All monetary values are stored as `Float` (no currency conversion)
5. GST number validation uses a basic 15-character regex (not live GSTIN API verification)

---

## Known Limitations

1. **No Invoice PDF generation** — Challan details can be printed via browser print
2. **No email/SMS notifications** for follow-up reminders or challan confirmations
3. **No product image uploads** (AWS S3 bonus not implemented)
4. **No multi-warehouse support** — Single warehouse location per product
5. **No user management UI** — Users are managed via database seed only
6. **No refresh token** — JWT expires in 24h requiring re-login

---

## Project Structure

```
mini-erp-crm-portal/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment & Prisma client
│   │   ├── controllers/     # HTTP request handlers
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic layer
│   │   ├── types/           # TypeScript interfaces
│   │   ├── utils/           # JWT, bcrypt, challan generator helpers
│   │   ├── validators/       # Zod schemas
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # HTTP server entry point
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema & enums
│   │   └── seed.ts          # Demo data seeder
│   ├── .env                 # Local environment (not committed)
│   ├── .env.example         # Template for environment setup
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/      # Badge, Modal, StatCard, Pagination, etc.
│   │   │   └── layout/      # AppLayout with sidebar + topbar
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── pages/           # All page components
│   │   ├── services/        # Axios API client with JWT interceptor
│   │   ├── types/           # TypeScript interfaces matching backend
│   │   ├── App.tsx          # Router with protected routes
│   │   ├── main.tsx         # React entry point
│   │   └── index.css        # Tailwind + global styles
│   └── package.json
│
├── postman_collection.json  # Import into Postman for API testing
├── .gitignore
├── package.json             # Root convenience scripts
└── README.md
```

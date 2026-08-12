import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || '5000',
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL:
    process.env.DATABASE_URL || 'postgresql://postgres:vidya31@localhost:5432/mini_erp?schema=public',
  JWT_SECRET: process.env.JWT_SECRET || 'mini_erp_crm_super_secret_jwt_key_2026_spec',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
};

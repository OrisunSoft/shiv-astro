import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load single root .env first, then fallback to server/.env
const rootEnv = path.resolve(process.cwd(), '../.env');
const localEnv = path.resolve(process.cwd(), '.env');
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv });
if (fs.existsSync(localEnv)) dotenv.config({ path: localEnv });

export const env = {
  PORT: Number(process.env.PORT || 4000),
  API_URL: process.env.API_URL || `http://localhost:${process.env.PORT || 4000}`,
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'dev-jwt-secret-change-me',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  ALLOW_TEMP_ORIGIN: process.env.ALLOW_TEMP_ORIGIN === 'true',
  WHATSAPP_API_TOKEN: process.env.WHATSAPP_API_TOKEN || '',
  WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  WHATSAPP_MODE: (process.env.WHATSAPP_MODE || 'link') as 'api' | 'link',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  UPLOAD_DIR: path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads'),
  SIGNED_URL_SECRET: process.env.SIGNED_URL_SECRET || 'dev-signed-secret-change-me',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@shivastro.in',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'ChangeMe123!'
};

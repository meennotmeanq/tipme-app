import dotenv from 'dotenv';
dotenv.config();

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 4000,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  SLIPOK_API_KEY: process.env.SLIPOK_API_KEY || '',
  SLIPOK_BRANCH_ID: process.env.SLIPOK_BRANCH_ID || '',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
};

// Guard: ห้าม start server หากไม่ได้ตั้งค่าที่จำเป็น
if (!env.JWT_SECRET) {
  console.error('❌ FATAL: JWT_SECRET is not set in environment variables!');
  process.exit(1);
}

if (!env.DATABASE_URL) {
  console.error('❌ FATAL: DATABASE_URL is not set in environment variables!');
  process.exit(1);
}

export default env;

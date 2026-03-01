import 'dotenv/config';

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  jwtSecret: process.env.JWT_SECRET || 'piggybank-dev-secret',
  dbPath: process.env.DB_PATH || '../data/piggybank.db',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { runMigrations } from './db/migrate.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import familyRoutes from './routes/family.js';
import childrenRoutes from './routes/children.js';
import bucketRoutes from './routes/buckets.js';
import transactionRoutes from './routes/transactions.js';
import recurringRoutes from './routes/recurring.js';
import interestRoutes from './routes/interest.js';
import { startJobs } from './jobs/index.js';

runMigrations();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/children', childrenRoutes);
app.use('/api/buckets', bucketRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/recurring', recurringRoutes);
app.use('/api/interest', interestRoutes);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
  startJobs();
});

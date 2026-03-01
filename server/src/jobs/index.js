import cron from 'node-cron';
import { runInterestForAll } from '../services/interest.service.js';
import { processRecurringDeposits } from '../services/recurring.service.js';

export function startJobs() {
  // Weekly interest: Sunday at midnight
  cron.schedule('0 0 * * 0', () => {
    console.log('Running weekly interest...');
    try {
      const result = runInterestForAll();
      console.log('Interest complete:', result);
    } catch (err) {
      console.error('Interest job error:', err);
    }
  });

  // Recurring deposits: Daily at 6 AM
  cron.schedule('0 6 * * *', () => {
    console.log('Processing recurring deposits...');
    try {
      const result = processRecurringDeposits();
      console.log('Recurring deposits complete:', result);
    } catch (err) {
      console.error('Recurring deposit job error:', err);
    }
  });

  console.log('Cron jobs scheduled');
}

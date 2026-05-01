import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  const server = http.createServer(app);
  server.listen(PORT, () => logger.info(`API running on :${PORT}`));

  process.on('unhandledRejection', (err) => {
    logger.error('UnhandledRejection', err);
    server.close(() => process.exit(1));
  });
})();

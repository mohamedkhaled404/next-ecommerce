import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  const server = http.createServer(app);
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`Port ${PORT} is already in use. Stop the other process or set PORT to another value.`);
      process.exit(1);
    }
    logger.error(err);
    process.exit(1);
  });
  server.listen(PORT, () => logger.info(`API running on :${PORT}`));

  process.on('unhandledRejection', (err) => {
    logger.error('UnhandledRejection', err);
    server.close(() => process.exit(1));
  });
})();

import mongoose from 'mongoose';
import logger from '../utils/logger.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGO_URI, { autoIndex: true });
  logger.info('MongoDB connected');
}

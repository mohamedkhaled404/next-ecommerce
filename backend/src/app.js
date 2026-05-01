import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';

import routes from './routes/index.js';
import { errorHandler, notFound } from './middlewares/error.js';
import { stripeWebhook } from './controllers/payment.controller.js';

const app = express();
const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

// Stripe webhook needs raw body — mount BEFORE express.json
app.post('/api/v1/payments/webhook',
  express.raw({ type: 'application/json' }), stripeWebhook);

app.use(helmet());
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(hpp());
app.use(compression());
app.use(morgan('dev'));

app.use('/api/', rateLimit({ windowMs: 15 * 60_000, max: 300 }));

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

export default app;

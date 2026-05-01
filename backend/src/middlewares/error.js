import logger from '../utils/logger.js';

export const notFound = (req, _res, next) =>
  next(Object.assign(new Error(`Not found: ${req.originalUrl}`), { statusCode: 404 }));

export const errorHandler = (err, _req, res, _next) => {
  const status = err.statusCode || 500;
  if (status >= 500) logger.error(err);
  res.status(status).json({
    success: false,
    message: err.message || 'Server error',
    details: err.details,
  });
};

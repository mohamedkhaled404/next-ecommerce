import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { registerSchema, loginSchema } from '../validators/auth.schema.js';

const r = Router();
r.post('/register', validate(registerSchema), ctrl.register);
r.post('/login', validate(loginSchema), ctrl.login);
r.post('/refresh', ctrl.refresh);
r.post('/logout', ctrl.logout);
r.get('/me', authenticate, ctrl.me);
// r.get('/google', passport.authenticate('google', { scope: ['profile','email'] }));
// r.get('/google/callback', passport.authenticate('google', { session:false }), ctrl.googleCallback);
export default r;

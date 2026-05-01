import { Router } from 'express';
import * as ctrl from '../controllers/seller.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';
const r = Router();
r.post('/register', authenticate, ctrl.registerSeller);
r.get('/orders', authenticate, authorize('seller'), ctrl.sellerOrders);
r.get('/earnings', authenticate, authorize('seller'), ctrl.sellerEarnings);
export default r;

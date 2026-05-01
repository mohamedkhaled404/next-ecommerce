import { Router } from 'express';
import * as ctrl from '../controllers/order.controller.js';
import { authenticate, authorize, optionalAuthenticate } from '../middlewares/auth.js';
const r = Router();
r.post('/', optionalAuthenticate, ctrl.placeOrder); // guest allowed
r.get('/me', authenticate, ctrl.myOrders);
r.get('/:id', authenticate, ctrl.getOrder);
r.patch('/:id/status', authenticate, authorize('admin','seller'), ctrl.updateOrderStatus);
export default r;

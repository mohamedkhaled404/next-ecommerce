import { Router } from 'express';
import * as ctrl from '../controllers/cart.controller.js';
const r = Router();
r.get('/', ctrl.getCart);
r.post('/items', ctrl.addItem);
r.patch('/items/:productId', ctrl.updateItem);
r.delete('/items/:productId', ctrl.removeItem);
export default r;

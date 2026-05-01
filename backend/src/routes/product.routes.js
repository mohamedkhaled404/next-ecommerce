import { Router } from 'express';
import * as ctrl from '../controllers/product.controller.js';
import { attachSeller, authenticate, authorize } from '../middlewares/auth.js';

const r = Router();
r.get('/', ctrl.listProducts);
r.get('/:slug', ctrl.getProduct);
r.post('/', authenticate, authorize('seller','admin'), attachSeller, ctrl.createProduct);
r.patch('/:id', authenticate, authorize('seller','admin'), attachSeller, ctrl.updateProduct);
r.delete('/:id', authenticate, authorize('seller','admin'), attachSeller, ctrl.deleteProduct);
export default r;

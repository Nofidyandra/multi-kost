// Route manajemen pembayaran (payments)
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getPayments,
  createPayment,
  getPaymentDetail,
  cancelPayment,
} from '../controllers/paymentController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

const paymentValidation = [
  body('bill_id').isUUID().withMessage('ID tagihan harus valid UUID.'),
  body('amount').isNumeric().withMessage('Nominal pembayaran harus berupa angka positif.').custom(v => v > 0),
  body('method').isIn(['tunai', 'transfer', 'qris', 'lain']).withMessage('Metode pembayaran harus salah satu dari: tunai, transfer, qris, lain.'),
  body('payment_date').isDate().withMessage('Tanggal pembayaran harus format YYYY-MM-DD.'),
];

router.get('/', getPayments);
router.post('/', paymentValidation, handleValidationErrors, createPayment);
router.get('/:id', getPaymentDetail);
router.post('/:id/cancel', cancelPayment);

export default router;

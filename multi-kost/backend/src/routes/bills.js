// Route manajemen tagihan (bills)
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getBills,
  createBill,
  getBillDetail,
  updateBill,
  deleteBill,
  bulkGenerateBills,
} from '../controllers/billController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

const billValidation = [
  body('resident_id').isUUID().withMessage('ID penghuni harus valid UUID.'),
  body('kost_id').isUUID().withMessage('ID kos harus valid UUID.'),
  body('period_month').matches(/^\d{4}-\d{2}$/).withMessage('Periode harus format YYYY-MM (contoh: 2026-10).'),
  body('due_date').isDate().withMessage('Jatuh tempo harus format tanggal valid (YYYY-MM-DD).'),
  body('items').isArray({ min: 1 }).withMessage('Minimal 1 rincian biaya wajib diisi.'),
];

router.get('/', getBills);
router.post('/', billValidation, handleValidationErrors, createBill);
router.post('/bulk-generate', bulkGenerateBills);
router.get('/:id', getBillDetail);
router.put('/:id', updateBill);
router.delete('/:id', deleteBill);

export default router;

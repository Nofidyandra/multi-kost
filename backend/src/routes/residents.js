// Route manajemen penghuni (residents)
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getResidents,
  createResident,
  getResidentDetail,
  updateResident,
  checkoutResident,
  getResidentHistory,
} from '../controllers/residentController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

const residentValidation = [
  body('kost_id').isUUID().withMessage('ID kos harus valid UUID.'),
  body('room_id').isUUID().withMessage('ID kamar harus valid UUID.'),
  body('full_name').trim().notEmpty().withMessage('Nama lengkap penghuni wajib diisi.'),
  body('phone').trim().notEmpty().withMessage('Nomor telepon/WhatsApp wajib diisi.'),
  body('start_date').isDate().withMessage('Tanggal mulai sewa harus format tanggal valid (YYYY-MM-DD).'),
  body('monthly_rent').optional().isNumeric().withMessage('Nominal sewa harus angka.'),
];

router.get('/', getResidents);
router.post('/', residentValidation, handleValidationErrors, createResident);
router.get('/:id', getResidentDetail);
router.put('/:id', updateResident);
router.post('/:id/checkout', checkoutResident);
router.get('/:id/history', getResidentHistory);

export default router;

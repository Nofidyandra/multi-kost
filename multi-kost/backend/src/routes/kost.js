// Route manajemen kost
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getKostList,
  createKost,
  getKostDetail,
  updateKost,
  deleteKost,
} from '../controllers/kostController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

// Semua route kost memerlukan autentikasi dan role owner/super_admin
router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

// Validasi input kost
const kostValidation = [
  body('name').trim().notEmpty().withMessage('Nama kos wajib diisi.').isLength({ max: 255 }).withMessage('Nama maksimal 255 karakter.'),
  body('address').trim().notEmpty().withMessage('Alamat kos wajib diisi.'),
  body('type').optional().isIn(['putra', 'putri', 'campur']).withMessage('Tipe kos tidak valid. Pilih: putra, putri, atau campur.'),
  body('phone').optional().trim().isLength({ max: 20 }).withMessage('Nomor telepon maksimal 20 karakter.'),
];

router.get('/', getKostList);
router.post('/', kostValidation, handleValidationErrors, createKost);
router.get('/:id', getKostDetail);
router.put('/:id',
  [
    body('name').optional().trim().notEmpty().withMessage('Nama kos tidak boleh kosong.'),
    body('type').optional().isIn(['putra', 'putri', 'campur']).withMessage('Tipe kos tidak valid.'),
  ],
  handleValidationErrors,
  updateKost
);
router.delete('/:id', deleteKost);

export default router;

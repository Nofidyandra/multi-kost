// Route manajemen kamar (rooms)
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getRooms,
  createRoom,
  getRoomDetail,
  updateRoom,
  deleteRoom,
} from '../controllers/roomController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

// Semua route kamar memerlukan autentikasi dan role owner/super_admin
router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

const roomValidation = [
  body('kost_id').isUUID().withMessage('ID kos harus valid UUID.'),
  body('room_number').trim().notEmpty().withMessage('Nomor kamar wajib diisi.').isLength({ max: 50 }),
  body('price_per_month').isNumeric().withMessage('Harga per bulan harus berupa angka positif.').custom(v => v > 0),
  body('capacity').optional().isInt({ min: 1 }).withMessage('Kapasitas minimal 1 orang.'),
];

router.get('/', getRooms);
router.post('/', roomValidation, handleValidationErrors, createRoom);
router.get('/:id', getRoomDetail);
router.put('/:id', updateRoom);
router.delete('/:id', deleteRoom);

export default router;

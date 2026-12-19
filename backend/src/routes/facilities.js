// Route manajemen fasilitas (facilities)
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getFacilities,
  createFacility,
  getFacilityDetail,
  updateFacility,
  deleteFacility,
} from '../controllers/facilityController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

const facilityValidation = [
  body('kost_id').isUUID().withMessage('ID kos harus valid UUID.'),
  body('name').trim().notEmpty().withMessage('Nama fasilitas wajib diisi.'),
  body('category').optional().isIn(['umum', 'kamar', 'keamanan', 'parkir', 'lain']),
  body('condition').optional().isIn(['baik', 'rusak_ringan', 'rusak_berat']),
];

router.get('/', getFacilities);
router.post('/', facilityValidation, handleValidationErrors, createFacility);
router.get('/:id', getFacilityDetail);
router.put('/:id', updateFacility);
router.delete('/:id', deleteFacility);

export default router;

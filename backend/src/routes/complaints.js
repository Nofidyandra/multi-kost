// Route manajemen keluhan & perbaikan fasilitas
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getComplaints,
  getComplaintDetail,
  updateComplaintStatus,
  createMaintenanceRecord,
} from '../controllers/complaintController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

router.get('/', getComplaints);
router.get('/:id', getComplaintDetail);
router.put(
  '/:id/status',
  [
    body('status').isIn(['baru', 'diproses', 'selesai', 'ditolak']).withMessage('Status keluhan tidak valid.'),
  ],
  handleValidationErrors,
  updateComplaintStatus
);
router.post(
  '/maintenance',
  [
    body('facility_id').isUUID().withMessage('ID fasilitas harus valid UUID.'),
    body('action_taken').trim().notEmpty().withMessage('Tindakan perbaikan wajib diisi.'),
  ],
  handleValidationErrors,
  createMaintenanceRecord
);

export default router;

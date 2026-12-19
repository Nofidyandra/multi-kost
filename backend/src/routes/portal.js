// Route portal khusus penghuni (residents)
import { Router } from 'express';
import { body } from 'express-validator';
import {
  getPortalDashboard,
  getPortalBills,
  getPortalPayments,
  getPortalComplaints,
  createPortalComplaint,
} from '../controllers/portalController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

// Wajib autentikasi & memiliki role 'resident'
router.use(authenticate);
router.use(requireRole('resident'));

router.get('/dashboard', getPortalDashboard);
router.get('/bills', getPortalBills);
router.get('/payments', getPortalPayments);
router.get('/complaints', getPortalComplaints);
router.post(
  '/complaints',
  [
    body('description').trim().notEmpty().withMessage('Deskripsi keluhan wajib diisi.'),
  ],
  handleValidationErrors,
  createPortalComplaint
);

export default router;

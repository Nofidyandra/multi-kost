// Route laporan & ringkasan analitik
import { Router } from 'express';
import {
  getDashboard,
  getBillReport,
  getPaymentReport,
  getArrearsReport,
  getRoomReport,
  getComplaintReport,
} from '../controllers/reportController.js';
import authenticate from '../middleware/auth.js';
import { requireRole } from '../middleware/tenantIsolation.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('owner', 'super_admin'));

router.get('/dashboard', getDashboard);
router.get('/bills', getBillReport);
router.get('/payments', getPaymentReport);
router.get('/arrears', getArrearsReport);
router.get('/rooms', getRoomReport);
router.get('/complaints', getComplaintReport);

export default router;

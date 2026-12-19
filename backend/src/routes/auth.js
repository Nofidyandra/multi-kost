// Route autentikasi
import { Router } from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  refreshToken,
  getMe,
  updateMe,
  changePassword,
} from '../controllers/authController.js';
import authenticate from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/errorHandler.js';

const router = Router();

// Validasi registrasi
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Nama wajib diisi.')
    .isLength({ min: 2, max: 255 }).withMessage('Nama harus 2-255 karakter.'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email wajib diisi.')
    .isEmail().withMessage('Format email tidak valid.'),
  body('role')
    .optional()
    .isIn(['owner', 'resident']).withMessage('Peran harus owner atau resident.'),
  body('password')
    .notEmpty().withMessage('Password wajib diisi.')
    .isLength({ min: 8 }).withMessage('Password minimal 8 karakter.')
    .matches(/[A-Z]/).withMessage('Password harus mengandung minimal 1 huruf kapital.')
    .matches(/[0-9]/).withMessage('Password harus mengandung minimal 1 angka.'),
  body('confirmPassword')
    .notEmpty().withMessage('Konfirmasi password wajib diisi.')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Konfirmasi password tidak cocok.');
      }
      return true;
    }),
];

// Validasi login
const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email wajib diisi.').isEmail().withMessage('Format email tidak valid.'),
  body('password').notEmpty().withMessage('Password wajib diisi.'),
];

// Validasi ganti password
const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Password lama wajib diisi.'),
  body('newPassword')
    .notEmpty().withMessage('Password baru wajib diisi.')
    .isLength({ min: 8 }).withMessage('Password baru minimal 8 karakter.')
    .matches(/[A-Z]/).withMessage('Password baru harus mengandung minimal 1 huruf kapital.')
    .matches(/[0-9]/).withMessage('Password baru harus mengandung minimal 1 angka.'),
];

// Routes publik
router.post('/register', registerValidation, handleValidationErrors, register);
router.post('/login', loginValidation, handleValidationErrors, login);
router.post('/refresh', refreshToken);

// Routes yang butuh autentikasi
router.get('/me', authenticate, getMe);
router.put(
  '/me',
  authenticate,
  [body('name').trim().notEmpty().withMessage('Nama wajib diisi.').isLength({ min: 2 }).withMessage('Nama minimal 2 karakter.')],
  handleValidationErrors,
  updateMe
);
router.put('/change-password', authenticate, changePasswordValidation, handleValidationErrors, changePassword);

export default router;
// Global error handler middleware
import { validationResult } from 'express-validator';

/**
 * Middleware untuk mengekstrak dan memformat error validasi express-validator.
 * Digunakan SEBELUM controller dalam route handler.
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Data yang diberikan tidak valid.',
      errors: errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Global error handler Express.
 * Menangani semua error yang di-pass via next(error).
 * Tidak mengekspos stack trace di environment production.
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err);

  // Error duplikasi data (unique constraint PostgreSQL)
  if (err.code === '23505') {
    const detail = err.detail || '';
    let message = 'Data sudah ada, terjadi duplikasi.';

    if (detail.includes('email')) {
      message = 'Email sudah digunakan oleh akun lain.';
    } else if (detail.includes('room_number')) {
      message = 'Nomor kamar sudah ada di kos ini.';
    }

    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Error foreign key constraint (data referensi tidak ditemukan)
  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Data referensi tidak ditemukan. Periksa kembali ID yang diberikan.',
    });
  }

  // Error constraint check (nilai tidak sesuai enum/check)
  if (err.code === '23514') {
    return res.status(400).json({
      success: false,
      message: 'Nilai yang diberikan tidak valid. Periksa kembali data Anda.',
    });
  }

  // Error tidak boleh null (not null constraint)
  if (err.code === '23502') {
    return res.status(400).json({
      success: false,
      message: `Field wajib tidak boleh kosong: ${err.column || 'unknown'}.`,
    });
  }

  // Error UUID format tidak valid
  if (err.code === '22P02') {
    return res.status(400).json({
      success: false,
      message: 'Format ID tidak valid.',
    });
  }

  // Error custom yang dikirim dari controller
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || undefined,
    });
  }

  // Error umum (500)
  const statusCode = err.status || 500;
  return res.status(statusCode).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan internal server.'
      : err.message || 'Terjadi kesalahan internal server.',
    // Stack trace hanya ditampilkan saat development
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

/**
 * Helper untuk membuat error object dengan status code kustom
 */
export const createError = (statusCode, message, errors = null) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

export default errorHandler;

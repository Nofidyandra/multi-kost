// Middleware autentikasi JWT
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

/**
 * Memverifikasi JWT token dari header Authorization: Bearer <token>
 * Menambahkan informasi user ke req.user jika valid
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Pastikan header Authorization ada dan berformat Bearer
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Token tidak ditemukan.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verifikasi token menggunakan secret dari environment
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token telah kedaluwarsa. Silakan login kembali.',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid.',
      });
    }

    // Ambil data user terbaru dari database untuk memastikan akun masih aktif
    const result = await pool.query(
      'SELECT id, name, email, role, is_active FROM users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length === 0 || !result.rows[0].is_active) {
      return res.status(401).json({
        success: false,
        message: 'Akun tidak ditemukan atau tidak aktif.',
      });
    }

    // Simpan data user ke request untuk digunakan controller berikutnya
    req.user = result.rows[0];
    next();
  } catch (error) {
    console.error('Error middleware autentikasi:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan internal server.',
    });
  }
};

export default authenticate;

// Controller autentikasi: register, login, refresh token, profil
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * Menghasilkan access token dan refresh token
 */
const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });

  return { token, refreshToken };
};

/**
 * POST /api/v1/auth/register
 * Mendaftarkan owner atau resident baru
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Pastikan role hanya bisa 'owner' atau 'resident' (mencegah daftar sebagai admin)
    const userRole = role === 'resident' ? 'resident' : 'owner';

    // Cek apakah email sudah digunakan
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    if (existing.rows.length > 0) {
      return next(createError(409, 'Email sudah digunakan. Gunakan email lain.', [
        { field: 'email', message: 'Email sudah digunakan' },
      ]));
    }

    // Hash password dengan bcrypt (cost factor 12)
    const passwordHash = await bcrypt.hash(password, 12);

    // Simpan user baru ke database sesuai role yang dipilih
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at`,
      [name, email.toLowerCase(), passwordHash, userRole]
    );

    const user = result.rows[0];
    const { token, refreshToken } = generateTokens(user);

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil.',
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/login
 * Login dan dapatkan token
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Cari user berdasarkan email
    const result = await pool.query(
      'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return next(createError(401, 'Email atau password tidak valid.'));
    }

    const user = result.rows[0];

    // Periksa apakah akun aktif
    if (!user.is_active) {
      return next(createError(403, 'Akun Anda dinonaktifkan. Hubungi administrator.'));
    }

    // Bandingkan password dengan hash yang tersimpan
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return next(createError(401, 'Email atau password tidak valid.'));
    }

    const { token, refreshToken } = generateTokens(user);

    return res.json({
      success: true,
      message: 'Login berhasil.',
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/refresh
 * Memperbarui access token menggunakan refresh token
 */
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return next(createError(401, 'Refresh token tidak diberikan.'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
      return next(createError(401, 'Refresh token tidak valid atau kedaluwarsa.'));
    }

    // Pastikan user masih ada dan aktif
    const result = await pool.query(
      'SELECT id, name, email, role, is_active FROM users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length === 0 || !result.rows[0].is_active) {
      return next(createError(401, 'Akun tidak ditemukan atau tidak aktif.'));
    }

    const user = result.rows[0];
    const tokens = generateTokens(user);

    return res.json({
      success: true,
      message: 'Token berhasil diperbarui.',
      data: tokens,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/auth/me
 * Mendapatkan profil user yang sedang login
 */
export const getMe = async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = $1',
      [req.user.id]
    );

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/auth/me
 * Memperbarui profil user
 */
export const updateMe = async (req, res, next) => {
  try {
    const { name } = req.body;

    const result = await pool.query(
      `UPDATE users SET name = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, email, role, updated_at`,
      [name, req.user.id]
    );

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/auth/change-password
 * Mengubah password user
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Ambil hash password saat ini
    const result = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    const isCurrentValid = await bcrypt.compare(
      currentPassword,
      result.rows[0].password_hash
    );

    if (!isCurrentValid) {
      return next(createError(400, 'Password lama tidak benar.', [
        { field: 'currentPassword', message: 'Password lama tidak sesuai' },
      ]));
    }

    // Hash password baru
    const newHash = await bcrypt.hash(newPassword, 12);

    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [newHash, req.user.id]
    );

    return res.json({
      success: true,
      message: 'Password berhasil diubah.',
    });
  } catch (error) {
    next(error);
  }
};
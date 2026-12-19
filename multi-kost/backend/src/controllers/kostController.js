// Controller manajemen kost (properti kos)
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/kost
 * Mendapatkan daftar kost milik owner yang sedang login
 */
export const getKostList = async (req, res, next) => {
  try {
    const ownerId = req.user.id;

    // Filter kost berdasarkan owner - isolasi multi-tenant
    const result = await pool.query(
      `SELECT 
        k.*,
        COUNT(DISTINCT r.id) AS total_rooms,
        COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'kosong') AS rooms_kosong,
        COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'terisi') AS rooms_terisi,
        COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'perbaikan') AS rooms_perbaikan,
        COUNT(DISTINCT res.id) FILTER (WHERE res.is_active = true) AS total_penghuni
       FROM kost_properties k
       LEFT JOIN rooms r ON r.kost_id = k.id
       LEFT JOIN residents res ON res.kost_id = k.id
       WHERE k.owner_id = $1
       GROUP BY k.id
       ORDER BY k.created_at DESC`,
      [ownerId]
    );

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/kost
 * Menambahkan kost baru untuk owner yang sedang login
 */
export const createKost = async (req, res, next) => {
  try {
    const { name, address, description, phone, type } = req.body;
    // Owner ID selalu diambil dari token, bukan dari request body (keamanan multi-tenant)
    const ownerId = req.user.id;

    const result = await pool.query(
      `INSERT INTO kost_properties (owner_id, name, address, description, phone, type)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [ownerId, name, address, description || null, phone || null, type || 'campur']
    );

    return res.status(201).json({
      success: true,
      message: 'Kos berhasil ditambahkan.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/kost/:id
 * Mendapatkan detail kost beserta statistik kamar
 */
export const getKostDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.role === 'super_admin' ? null : req.user.id;

    // Bangun query dengan isolasi owner
    const ownerCondition = ownerId ? 'AND k.owner_id = $2' : '';
    const params = ownerId ? [id, ownerId] : [id];

    const result = await pool.query(
      `SELECT 
        k.*,
        u.name AS owner_name, u.email AS owner_email,
        COUNT(DISTINCT r.id) AS total_rooms,
        COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'kosong') AS rooms_kosong,
        COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'terisi') AS rooms_terisi,
        COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'perbaikan') AS rooms_perbaikan,
        COUNT(DISTINCT res.id) FILTER (WHERE res.is_active = true) AS total_penghuni
       FROM kost_properties k
       JOIN users u ON k.owner_id = u.id
       LEFT JOIN rooms r ON r.kost_id = k.id
       LEFT JOIN residents res ON res.kost_id = k.id
       WHERE k.id = $1 ${ownerCondition}
       GROUP BY k.id, u.name, u.email`,
      params
    );

    if (result.rows.length === 0) {
      return next(createError(404, 'Kos tidak ditemukan.'));
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/kost/:id
 * Memperbarui informasi kost
 */
export const updateKost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;
    const { name, address, description, phone, type, is_active } = req.body;

    // Pastikan kost dimiliki oleh owner yang sedang login
    const existing = await pool.query(
      'SELECT id FROM kost_properties WHERE id = $1 AND owner_id = $2',
      [id, ownerId]
    );

    if (existing.rows.length === 0) {
      return next(createError(404, 'Kos tidak ditemukan atau bukan milik Anda.'));
    }

    const result = await pool.query(
      `UPDATE kost_properties
       SET name = COALESCE($1, name),
           address = COALESCE($2, address),
           description = COALESCE($3, description),
           phone = COALESCE($4, phone),
           type = COALESCE($5, type),
           is_active = COALESCE($6, is_active),
           updated_at = NOW()
       WHERE id = $7 AND owner_id = $8
       RETURNING *`,
      [name, address, description, phone, type, is_active, id, ownerId]
    );

    return res.json({
      success: true,
      message: 'Data kos berhasil diperbarui.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/kost/:id
 * Menghapus kost (hanya jika tidak ada penghuni aktif)
 */
export const deleteKost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Pastikan kost dimiliki oleh owner
    const existing = await pool.query(
      'SELECT id FROM kost_properties WHERE id = $1 AND owner_id = $2',
      [id, ownerId]
    );

    if (existing.rows.length === 0) {
      return next(createError(404, 'Kos tidak ditemukan atau bukan milik Anda.'));
    }

    // Cek apakah ada penghuni aktif
    const activeResidents = await pool.query(
      'SELECT COUNT(*) FROM residents WHERE kost_id = $1 AND is_active = true',
      [id]
    );

    if (parseInt(activeResidents.rows[0].count) > 0) {
      return next(createError(400, 'Tidak dapat menghapus kos yang masih memiliki penghuni aktif.'));
    }

    // Soft delete dengan menonaktifkan kost
    await pool.query(
      'UPDATE kost_properties SET is_active = false, updated_at = NOW() WHERE id = $1 AND owner_id = $2',
      [id, ownerId]
    );

    return res.json({
      success: true,
      message: 'Kos berhasil dinonaktifkan.',
    });
  } catch (error) {
    next(error);
  }
};

// Controller manajemen fasilitas (facilities)
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/facilities?kost_id=&category=&condition=
 * Mendapatkan daftar fasilitas pada kos milik owner
 */
export const getFacilities = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, category, condition } = req.query;

    let query = `
      SELECT 
        f.*,
        k.name AS kost_name,
        r.room_number
      FROM facilities f
      JOIN kost_properties k ON f.kost_id = k.id
      LEFT JOIN rooms r ON f.room_id = r.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND f.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }
    if (category) {
      query += ` AND f.category = $${paramIndex++}`;
      params.push(category);
    }
    if (condition) {
      query += ` AND f.condition = $${paramIndex++}`;
      params.push(condition);
    }

    query += ' ORDER BY k.name, f.category, f.name';

    const result = await pool.query(query, params);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/facilities
 * Menambahkan fasilitas baru
 */
export const createFacility = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, room_id, name, category, condition, description, last_checked } = req.body;

    const kostCheck = await pool.query(
      'SELECT id FROM kost_properties WHERE id = $1 AND owner_id = $2',
      [kost_id, ownerId]
    );

    if (kostCheck.rows.length === 0) {
      return next(createError(404, 'Kos tidak ditemukan atau bukan milik Anda.'));
    }

    const result = await pool.query(
      `INSERT INTO facilities (kost_id, room_id, name, category, condition, description, last_checked)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        kost_id,
        room_id || null,
        name,
        category || 'umum',
        condition || 'baik',
        description || null,
        last_checked || new Date().toISOString().split('T')[0],
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Fasilitas berhasil ditambahkan.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/facilities/:id
 * Detail fasilitas dan riwayat perbaikannya
 */
export const getFacilityDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const facResult = await pool.query(
      `SELECT 
        f.*,
        k.name AS kost_name,
        r.room_number
       FROM facilities f
       JOIN kost_properties k ON f.kost_id = k.id
       LEFT JOIN rooms r ON f.room_id = r.id
       WHERE f.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (facResult.rows.length === 0) {
      return next(createError(404, 'Fasilitas tidak ditemukan.'));
    }

    const maintenanceResult = await pool.query(
      'SELECT * FROM maintenance_records WHERE facility_id = $1 ORDER BY action_date DESC',
      [id]
    );

    return res.json({
      success: true,
      data: {
        ...facResult.rows[0],
        maintenance_records: maintenanceResult.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/facilities/:id
 * Memperbarui data fasilitas (misal update kondisi)
 */
export const updateFacility = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;
    const { name, category, condition, description, last_checked } = req.body;

    const check = await pool.query(
      `SELECT f.id FROM facilities f
       JOIN kost_properties k ON f.kost_id = k.id
       WHERE f.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (check.rows.length === 0) {
      return next(createError(404, 'Fasilitas tidak ditemukan.'));
    }

    const result = await pool.query(
      `UPDATE facilities
       SET name = COALESCE($1, name),
           category = COALESCE($2, category),
           condition = COALESCE($3, condition),
           description = COALESCE($4, description),
           last_checked = COALESCE($5, last_checked),
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [name, category, condition, description, last_checked, id]
    );

    return res.json({
      success: true,
      message: 'Fasilitas berhasil diperbarui.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/facilities/:id
 * Menghapus data fasilitas
 */
export const deleteFacility = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const check = await pool.query(
      `SELECT f.id FROM facilities f
       JOIN kost_properties k ON f.kost_id = k.id
       WHERE f.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (check.rows.length === 0) {
      return next(createError(404, 'Fasilitas tidak ditemukan.'));
    }

    await pool.query('DELETE FROM facilities WHERE id = $1', [id]);

    return res.json({
      success: true,
      message: 'Fasilitas berhasil dihapus.',
    });
  } catch (error) {
    next(error);
  }
};

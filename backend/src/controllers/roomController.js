// Controller manajemen kamar (rooms)
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/rooms?kost_id=&status=
 * Mendapatkan daftar kamar, difilter berdasarkan kost milik owner
 */
export const getRooms = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, status } = req.query;

    // Base query dengan join ke kost_properties untuk isolasi multi-tenant
    let query = `
      SELECT r.*, k.name AS kost_name
      FROM rooms r
      JOIN kost_properties k ON r.kost_id = k.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    // Filter tambahan berdasarkan kost_id
    if (kost_id) {
      query += ` AND r.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }

    // Filter berdasarkan status kamar
    if (status) {
      query += ` AND r.status = $${paramIndex++}`;
      params.push(status);
    }

    query += ' ORDER BY k.name, r.floor, r.room_number';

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
 * POST /api/v1/rooms
 * Menambahkan kamar baru ke kost milik owner
 */
export const createRoom = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, room_number, floor, price_per_month, capacity, description } = req.body;

    // Validasi bahwa kost dimiliki oleh owner yang sedang login (isolasi multi-tenant)
    const kostCheck = await pool.query(
      'SELECT id FROM kost_properties WHERE id = $1 AND owner_id = $2 AND is_active = true',
      [kost_id, ownerId]
    );

    if (kostCheck.rows.length === 0) {
      return next(createError(403, 'Kos tidak ditemukan atau bukan milik Anda.'));
    }

      const result = await pool.query(
        `INSERT INTO rooms (kost_id, room_number, floor, price_per_month, capacity, description)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
      [kost_id, room_number, floor || null, price_per_month, capacity || 1, description || null]
    );

    return res.status(201).json({
      success: true,
      message: 'Kamar berhasil ditambahkan.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/rooms/:id
 * Mendapatkan detail kamar (termasuk kontrak aktif jika ada)
 */
export const getRoomDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

      // Query dengan join ke kost_properties untuk isolasi multi-tenant
      const result = await pool.query(
        `SELECT 
          r.*,
          k.name AS kost_name, k.address AS kost_address,
          oc.id AS contract_id,
          oc.status AS contract_status,
          oc.start_date, oc.monthly_rent,
          res.full_name AS resident_name, res.phone AS resident_phone
        FROM rooms r
        JOIN kost_properties k ON r.kost_id = k.id
        LEFT JOIN occupancy_contracts oc ON oc.room_id = r.id AND oc.status = 'aktif'
        LEFT JOIN residents res ON oc.resident_id = res.id
        WHERE r.id = $1 AND k.owner_id = $2`,
        [id, ownerId]
      );

    if (result.rows.length === 0) {
      return next(createError(404, 'Kamar tidak ditemukan.'));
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
 * PUT /api/v1/rooms/:id
 * Memperbarui data kamar
 */
export const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;
    const { room_number, floor, price_per_month, capacity, status, description } = req.body;

    // Verifikasi kepemilikan room melalui join ke kost (isolasi multi-tenant)
    const existing = await pool.query(
      `SELECT r.id FROM rooms r
       JOIN kost_properties k ON r.kost_id = k.id
       WHERE r.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (existing.rows.length === 0) {
      return next(createError(404, 'Kamar tidak ditemukan atau bukan milik Anda.'));
    }

    const result = await pool.query(
      `UPDATE rooms
       SET room_number = COALESCE($1, room_number),
           floor = COALESCE($2, floor),
           price_per_month = COALESCE($3, price_per_month),
           capacity = COALESCE($4, capacity),
           status = COALESCE($5, status),
           description = COALESCE($6, description),
           updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
      [room_number, floor, price_per_month, capacity, status, description, id]
    );

    return res.json({
      success: true,
      message: 'Data kamar berhasil diperbarui.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/rooms/:id
 * Menghapus kamar (tidak boleh ada kontrak aktif)
 */
export const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Verifikasi kepemilikan
    const existing = await pool.query(
      `SELECT r.id FROM rooms r
       JOIN kost_properties k ON r.kost_id = k.id
       WHERE r.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (existing.rows.length === 0) {
      return next(createError(404, 'Kamar tidak ditemukan atau bukan milik Anda.'));
    }

    // Cek kontrak aktif
    const activeContract = await pool.query(
      "SELECT id FROM occupancy_contracts WHERE room_id = $1 AND status = 'aktif'",
      [id]
    );

    if (activeContract.rows.length > 0) {
      return next(createError(400, 'Tidak dapat menghapus kamar yang sedang ditempati penghuni aktif.'));
    }

    await pool.query('DELETE FROM rooms WHERE id = $1', [id]);

    return res.json({
      success: true,
      message: 'Kamar berhasil dihapus.',
    });
  } catch (error) {
    next(error);
  }
};

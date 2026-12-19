// Controller keluhan (complaints) dan perbaikan fasilitas (maintenance_records)
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/complaints?kost_id=&status=&category=
 * Daftar keluhan fasilitas dari penghuni
 */
export const getComplaints = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, status, category } = req.query;

    let query = `
      SELECT 
        c.*,
        res.full_name AS resident_name,
        res.phone AS resident_phone,
        k.name AS kost_name,
        f.name AS facility_name,
        r.room_number
      FROM complaints c
      JOIN residents res ON c.resident_id = res.id
      JOIN kost_properties k ON c.kost_id = k.id
      LEFT JOIN facilities f ON c.facility_id = f.id
      LEFT JOIN occupancy_contracts oc ON oc.resident_id = res.id AND oc.status = 'aktif'
      LEFT JOIN rooms r ON oc.room_id = r.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND c.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }
    if (status) {
      query += ` AND c.status = $${paramIndex++}`;
      params.push(status);
    }
    if (category) {
      query += ` AND c.category = $${paramIndex++}`;
      params.push(category);
    }

    query += ' ORDER BY c.created_at DESC';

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
 * GET /api/v1/complaints/:id
 * Detail keluhan lengkap beserta catatan penanganan perbaikan
 */
export const getComplaintDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const compResult = await pool.query(
      `SELECT 
        c.*,
        res.full_name AS resident_name,
        res.phone AS resident_phone,
        res.email AS resident_email,
        k.name AS kost_name,
        k.address AS kost_address,
        f.name AS facility_name,
        f.category AS facility_category,
        r.room_number
       FROM complaints c
       JOIN residents res ON c.resident_id = res.id
       JOIN kost_properties k ON c.kost_id = k.id
       LEFT JOIN facilities f ON c.facility_id = f.id
       LEFT JOIN occupancy_contracts oc ON oc.resident_id = res.id AND oc.status = 'aktif'
       LEFT JOIN rooms r ON oc.room_id = r.id
       WHERE c.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (compResult.rows.length === 0) {
      return next(createError(404, 'Keluhan tidak ditemukan.'));
    }

    const recordsResult = await pool.query(
      `SELECT mr.*, f.name AS facility_name
       FROM maintenance_records mr
       LEFT JOIN facilities f ON mr.facility_id = f.id
       WHERE mr.complaint_id = $1
       ORDER BY mr.action_date DESC, mr.created_at DESC`,
      [id]
    );

    return res.json({
      success: true,
      data: {
        ...compResult.rows[0],
        maintenance_records: recordsResult.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/complaints/:id/status
 * Mengubah status keluhan (baru -> diproses -> selesai/ditolak)
 * Jika selesai dan disertakan detail perbaikan, catat ke maintenance_records
 */
export const updateComplaintStatus = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const ownerId = req.user.id;
    const { status, action_taken, technician, cost = 0, facility_id, notes } = req.body;

    const validStatuses = ['baru', 'diproses', 'selesai', 'ditolak'];
    if (!validStatuses.includes(status)) {
      return next(createError(400, 'Status tidak valid. Harus salah satu dari: baru, diproses, selesai, ditolak.'));
    }

    const compCheck = await client.query(
      `SELECT c.* FROM complaints c
       JOIN kost_properties k ON c.kost_id = k.id
       WHERE c.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (compCheck.rows.length === 0) {
      return next(createError(404, 'Keluhan tidak ditemukan.'));
    }

    const complaint = compCheck.rows[0];

    await client.query('BEGIN');

    // 1. Update status keluhan
    const updateResult = await client.query(
      `UPDATE complaints
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    // 2. Jika ada tindakan perbaikan yang dicatat, buat maintenance_record
    if (action_taken) {
      const assignedFacilityId = facility_id || complaint.facility_id;
      if (assignedFacilityId) {
        await client.query(
          `INSERT INTO maintenance_records (complaint_id, facility_id, kost_id, action_taken, action_date, technician, cost, notes)
           VALUES ($1, $2, $3, $4, CURRENT_DATE, $5, $6, $7)`,
          [id, assignedFacilityId, complaint.kost_id, action_taken, technician || null, Number(cost) || 0, notes || null]
        );

        // Jika selesai, update kondisi fasilitas menjadi 'baik'
        if (status === 'selesai') {
          await client.query(
            "UPDATE facilities SET condition = 'baik', last_checked = CURRENT_DATE, updated_at = NOW() WHERE id = $1",
            [assignedFacilityId]
          );
        }
      }
    }

    await client.query('COMMIT');

    return res.json({
      success: true,
      message: 'Status keluhan dan tindakan berhasil diperbarui.',
      data: updateResult.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * POST /api/v1/complaints/maintenance
 * Mencatat kegiatan perbaikan fasilitas secara langsung
 */
export const createMaintenanceRecord = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { facility_id, complaint_id, action_taken, action_date, technician, cost = 0, notes } = req.body;

    const facCheck = await pool.query(
      `SELECT f.id, f.kost_id FROM facilities f
       JOIN kost_properties k ON f.kost_id = k.id
       WHERE f.id = $1 AND k.owner_id = $2`,
      [facility_id, ownerId]
    );

    if (facCheck.rows.length === 0) {
      return next(createError(404, 'Fasilitas tidak ditemukan atau bukan milik Anda.'));
    }

    const { kost_id } = facCheck.rows[0];

    const result = await pool.query(
      `INSERT INTO maintenance_records (facility_id, complaint_id, kost_id, action_taken, action_date, technician, cost, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        facility_id,
        complaint_id || null,
        kost_id,
        action_taken,
        action_date || new Date().toISOString().split('T')[0],
        technician || null,
        Number(cost) || 0,
        notes || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Catatan perbaikan fasilitas berhasil disimpan.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

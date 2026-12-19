// Controller Portal Penghuni (Portal Resident)
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * Helper internal untuk mendapatkan ID resident dari req.user.id (akun portal)
 */
const getResidentByUserId = async (userId) => {
  const result = await pool.query(
    `SELECT 
      res.*,
      k.name AS kost_name, k.address AS kost_address, k.phone AS kost_phone,
      r.id AS room_id, r.room_number, r.floor,
      oc.id AS contract_id, oc.start_date, oc.end_date, oc.monthly_rent
     FROM residents res
     JOIN kost_properties k ON res.kost_id = k.id
     LEFT JOIN occupancy_contracts oc ON oc.resident_id = res.id AND oc.status = 'aktif'
     LEFT JOIN rooms r ON oc.room_id = r.id
     WHERE res.user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
};

/**
 * GET /api/v1/portal/dashboard
 * Ringkasan informasi hunian, tagihan aktif, dan status hunian untuk penghuni
 */
export const getPortalDashboard = async (req, res, next) => {
  try {
    const resident = await getResidentByUserId(req.user.id);
    if (!resident) {
      return next(createError(404, 'Data penghuni tidak ditemukan untuk akun ini.'));
    }

    // Ambil tagihan yang belum lunas
    const unpaidBills = await pool.query(
      `SELECT b.*, (b.total_amount - b.paid_amount) AS remaining_amount
       FROM bills b
       WHERE b.resident_id = $1 AND b.status IN ('belum_bayar', 'sebagian', 'terlambat')
       ORDER BY b.due_date ASC`,
      [resident.id]
    );

    // Hitung total tunggakan
    const totalDue = unpaidBills.rows.reduce((sum, b) => sum + Number(b.remaining_amount), 0);

    // Ambil keluhan terbaru
    const recentComplaints = await pool.query(
      `SELECT c.*, f.name AS facility_name
       FROM complaints c
       LEFT JOIN facilities f ON c.facility_id = f.id
       WHERE c.resident_id = $1
       ORDER BY c.created_at DESC
       LIMIT 5`,
      [resident.id]
    );

    return res.json({
      success: true,
      data: {
        resident,
        occupancy: {
          kostName: resident.kost_name,
          kostAddress: resident.kost_address,
          kostPhone: resident.kost_phone,
          roomNumber: resident.room_number,
          floor: resident.floor,
          monthlyRent: resident.monthly_rent,
          startDate: resident.start_date,
          endDate: resident.end_date,
        },
        financials: {
          totalDue,
          unpaidCount: unpaidBills.rows.length,
          unpaidBills: unpaidBills.rows,
        },
        recentComplaints: recentComplaints.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/portal/bills
 * Daftar seluruh tagihan milik penghuni yang sedang login
 */
export const getPortalBills = async (req, res, next) => {
  try {
    const resident = await getResidentByUserId(req.user.id);
    if (!resident) {
      return next(createError(404, 'Data penghuni tidak ditemukan.'));
    }

    const billsResult = await pool.query(
      `SELECT 
        b.*,
        (b.total_amount - b.paid_amount) AS remaining_amount
       FROM bills b
       WHERE b.resident_id = $1
       ORDER BY b.period_month DESC, b.due_date DESC`,
      [resident.id]
    );

    return res.json({
      success: true,
      data: billsResult.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/portal/payments
 * Riwayat pembayaran yang sudah dicatat untuk penghuni ini
 */
export const getPortalPayments = async (req, res, next) => {
  try {
    const resident = await getResidentByUserId(req.user.id);
    if (!resident) {
      return next(createError(404, 'Data penghuni tidak ditemukan.'));
    }

    const paymentsResult = await pool.query(
      `SELECT 
        p.*,
        b.period_month,
        b.total_amount AS bill_total
       FROM payments p
       JOIN bills b ON p.bill_id = b.id
       WHERE p.resident_id = $1 AND p.is_cancelled = false
       ORDER BY p.payment_date DESC`,
      [resident.id]
    );

    return res.json({
      success: true,
      data: paymentsResult.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/portal/complaints
 * Daftar keluhan yang pernah dikirim oleh penghuni
 */
export const getPortalComplaints = async (req, res, next) => {
  try {
    const resident = await getResidentByUserId(req.user.id);
    if (!resident) {
      return next(createError(404, 'Data penghuni tidak ditemukan.'));
    }

    const complaintsResult = await pool.query(
      `SELECT 
        c.*,
        f.name AS facility_name,
        mr.action_taken,
        mr.action_date
       FROM complaints c
       LEFT JOIN facilities f ON c.facility_id = f.id
       LEFT JOIN maintenance_records mr ON mr.complaint_id = c.id
       WHERE c.resident_id = $1
       ORDER BY c.created_at DESC`,
      [resident.id]
    );

    return res.json({
      success: true,
      data: complaintsResult.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/portal/complaints
 * Mengirimkan laporan keluhan fasilitas baru dari penghuni
 */
export const createPortalComplaint = async (req, res, next) => {
  try {
    const resident = await getResidentByUserId(req.user.id);
    if (!resident) {
      return next(createError(404, 'Data penghuni tidak ditemukan.'));
    }

    const { category, description, facility_id } = req.body;

    if (!description || description.trim() === '') {
      return next(createError(400, 'Deskripsi keluhan wajib diisi.'));
    }

    const result = await pool.query(
      `INSERT INTO complaints (resident_id, kost_id, facility_id, category, description, status, submitted_at)
       VALUES ($1, $2, $3, $4, $5, 'baru', CURRENT_DATE)
       RETURNING *`,
      [
        resident.id,
        resident.kost_id,
        facility_id || null,
        category || 'fasilitas',
        description.trim(),
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Keluhan Anda berhasil dikirim ke pengelola kos.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

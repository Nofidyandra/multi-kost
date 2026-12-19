// Controller laporan (reports) & ringkasan dashboard analitik
import pool from '../config/database.js';

/**
 * GET /api/v1/reports/dashboard
 * Statistik ringkasan utama untuk halaman Dashboard Pemilik Kos
 */
export const getDashboard = async (req, res, next) => {
  try {
    const ownerId = req.user.id;

    // 1. Total Kos
    const kostRes = await pool.query(
      'SELECT COUNT(id) AS total_kost FROM kost_properties WHERE owner_id = $1 AND is_active = true',
      [ownerId]
    );
    const totalKost = parseInt(kostRes.rows[0]?.total_kost || 0);

    // 2. Status Kamar (Total, Kosong, Terisi, Perbaikan)
    const roomRes = await pool.query(
      `SELECT 
        COUNT(r.id) AS total_rooms,
        COUNT(CASE WHEN r.status = 'kosong' THEN 1 END) AS vacant_rooms,
        COUNT(CASE WHEN r.status = 'terisi' THEN 1 END) AS occupied_rooms,
        COUNT(CASE WHEN r.status = 'perbaikan' THEN 1 END) AS repair_rooms
       FROM rooms r
       JOIN kost_properties k ON r.kost_id = k.id
       WHERE k.owner_id = $1`,
      [ownerId]
    );
    const roomStats = roomRes.rows[0] || { total_rooms: 0, vacant_rooms: 0, occupied_rooms: 0, repair_rooms: 0 };

    // 3. Penghuni Aktif
    const residentRes = await pool.query(
      `SELECT COUNT(res.id) AS active_residents
       FROM residents res
       JOIN kost_properties k ON res.kost_id = k.id
       WHERE k.owner_id = $1 AND res.is_active = true`,
      [ownerId]
    );
    const activeResidents = parseInt(residentRes.rows[0]?.active_residents || 0);

    // 4. Statistik Keuangan Periode Berjalan (Bulan Ini: YYYY-MM)
    const currentPeriod = new Date().toISOString().slice(0, 7); // contoh: "2026-10"

    const currentBillRes = await pool.query(
      `SELECT 
        COALESCE(SUM(b.total_amount), 0) AS total_billed,
        COALESCE(SUM(b.paid_amount), 0) AS total_paid,
        COALESCE(SUM(b.total_amount - b.paid_amount), 0) AS total_arrears
       FROM bills b
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE k.owner_id = $1 AND b.period_month = $2`,
      [ownerId, currentPeriod]
    );
    const billStats = currentBillRes.rows[0] || { total_billed: 0, total_paid: 0, total_arrears: 0 };

    // 5. Total Seluruh Tunggakan Akumulatif (semua periode yang belum lunas)
    const totalArrearsRes = await pool.query(
      `SELECT COALESCE(SUM(b.total_amount - b.paid_amount), 0) AS all_time_arrears
       FROM bills b
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE k.owner_id = $1 AND b.status IN ('belum_bayar', 'sebagian', 'terlambat')`,
      [ownerId]
    );
    const allTimeArrears = Number(totalArrearsRes.rows[0]?.all_time_arrears || 0);

    // 6. Keluhan Aktif (baru / diproses)
    const complaintRes = await pool.query(
      `SELECT COUNT(c.id) AS active_complaints
       FROM complaints c
       JOIN kost_properties k ON c.kost_id = k.id
       WHERE k.owner_id = $1 AND c.status IN ('baru', 'diproses')`,
      [ownerId]
    );
    const activeComplaints = parseInt(complaintRes.rows[0]?.active_complaints || 0);

    // 7. Grafik Pendapatan 6 Bulan Terakhir berdasarkan pembayaran sah yang dicatat
    const revenueRes = await pool.query(
      `SELECT 
        TO_CHAR(p.payment_date, 'YYYY-MM') AS month,
        SUM(p.amount) AS total_revenue
       FROM payments p
       JOIN bills b ON p.bill_id = b.id
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE k.owner_id = $1 AND p.is_cancelled = false
         AND p.payment_date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY TO_CHAR(p.payment_date, 'YYYY-MM')
       ORDER BY month ASC`,
      [ownerId]
    );

    // 8. Tagihan Mendekati Jatuh Tempo (jatuh tempo dalam 7 hari ke depan atau sudah lewat dan belum lunas)
    const upcomingBillsRes = await pool.query(
      `SELECT 
        b.id, b.period_month, b.due_date, b.total_amount, b.paid_amount, b.status,
        (b.total_amount - b.paid_amount) AS remaining_amount,
        res.full_name AS resident_name, res.phone AS resident_phone,
        k.name AS kost_name,
        r.room_number
       FROM bills b
       JOIN residents res ON b.resident_id = res.id
       JOIN kost_properties k ON b.kost_id = k.id
       LEFT JOIN rooms r ON r.kost_id = k.id AND r.id = (
         SELECT oc.room_id FROM occupancy_contracts oc WHERE oc.id = b.contract_id LIMIT 1
       )
       WHERE k.owner_id = $1 
         AND b.status IN ('belum_bayar', 'sebagian', 'terlambat')
         AND b.due_date <= CURRENT_DATE + INTERVAL '7 days'
       ORDER BY b.due_date ASC
       LIMIT 10`,
      [ownerId]
    );

    // 9. Aktivitas Pembayaran Terbaru
    const recentPaymentsRes = await pool.query(
      `SELECT 
        p.id, p.payment_date, p.amount, p.method,
        res.full_name AS resident_name,
        k.name AS kost_name
       FROM payments p
       JOIN residents res ON p.resident_id = res.id
       JOIN bills b ON p.bill_id = b.id
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE k.owner_id = $1 AND p.is_cancelled = false
       ORDER BY p.payment_date DESC, p.created_at DESC
       LIMIT 5`,
      [ownerId]
    );

    return res.json({
      success: true,
      data: {
        totalKost,
        rooms: {
          total: parseInt(roomStats.total_rooms),
          vacant: parseInt(roomStats.vacant_rooms),
          occupied: parseInt(roomStats.occupied_rooms),
          repair: parseInt(roomStats.repair_rooms),
        },
        activeResidents,
        currentPeriod,
        financials: {
          billedThisMonth: Number(billStats.total_billed),
          paidThisMonth: Number(billStats.total_paid),
          arrearsThisMonth: Number(billStats.total_arrears),
          allTimeArrears,
        },
        activeComplaints,
        revenueChart: revenueRes.rows.map(row => ({
          month: row.month,
          revenue: Number(row.total_revenue),
        })),
        upcomingBills: upcomingBillsRes.rows,
        recentPayments: recentPaymentsRes.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reports/bills?period_from=&period_to=&kost_id=
 * Laporan rekap tagihan
 */
export const getBillReport = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { period_from, period_to, kost_id } = req.query;

    let query = `
      SELECT 
        b.period_month,
        k.name AS kost_name,
        COUNT(b.id) AS total_bills,
        SUM(b.total_amount) AS total_amount,
        SUM(b.paid_amount) AS total_paid,
        SUM(b.total_amount - b.paid_amount) AS total_remaining,
        COUNT(CASE WHEN b.status = 'lunas' THEN 1 END) AS paid_count,
        COUNT(CASE WHEN b.status IN ('belum_bayar', 'terlambat') THEN 1 END) AS unpaid_count
      FROM bills b
      JOIN kost_properties k ON b.kost_id = k.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND b.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }
    if (period_from) {
      query += ` AND b.period_month >= $${paramIndex++}`;
      params.push(period_from);
    }
    if (period_to) {
      query += ` AND b.period_month <= $${paramIndex++}`;
      params.push(period_to);
    }

    query += ' GROUP BY b.period_month, k.name ORDER BY b.period_month DESC, k.name ASC';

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
 * GET /api/v1/reports/payments?date_from=&date_to=&kost_id=
 * Laporan rekap penerimaan pembayaran
 */
export const getPaymentReport = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { date_from, date_to, kost_id } = req.query;

    let query = `
      SELECT 
        p.id,
        p.payment_date,
        p.amount,
        p.method,
        p.reference_number,
        res.full_name AS resident_name,
        k.name AS kost_name,
        b.period_month
      FROM payments p
      JOIN bills b ON p.bill_id = b.id
      JOIN residents res ON p.resident_id = res.id
      JOIN kost_properties k ON b.kost_id = k.id
      WHERE k.owner_id = $1 AND p.is_cancelled = false
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND b.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }
    if (date_from) {
      query += ` AND p.payment_date >= $${paramIndex++}`;
      params.push(date_from);
    }
    if (date_to) {
      query += ` AND p.payment_date <= $${paramIndex++}`;
      params.push(date_to);
    }

    query += ' ORDER BY p.payment_date DESC';

    const result = await pool.query(query, params);

    const totalIncome = result.rows.reduce((sum, row) => sum + Number(row.amount), 0);

    return res.json({
      success: true,
      data: result.rows,
      summary: {
        totalTransactions: result.rows.length,
        totalIncome,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reports/arrears?kost_id=
 * Laporan daftar penghuni menunggak
 */
export const getArrearsReport = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id } = req.query;

    let query = `
      SELECT 
        res.id AS resident_id,
        res.full_name,
        res.phone,
        res.email,
        k.name AS kost_name,
        r.room_number,
        COUNT(b.id) AS unpaid_bills_count,
        SUM(b.total_amount - b.paid_amount) AS total_arrears,
        MIN(b.due_date) AS oldest_due_date
      FROM bills b
      JOIN residents res ON b.resident_id = res.id
      JOIN kost_properties k ON b.kost_id = k.id
      LEFT JOIN rooms r ON r.kost_id = k.id AND r.id = (
        SELECT oc.room_id FROM occupancy_contracts oc WHERE oc.id = b.contract_id LIMIT 1
      )
      WHERE k.owner_id = $1 AND b.status IN ('belum_bayar', 'sebagian', 'terlambat')
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND b.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }

    query += ' GROUP BY res.id, res.full_name, res.phone, res.email, k.name, r.room_number ORDER BY total_arrears DESC';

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
 * GET /api/v1/reports/rooms?kost_id=
 * Laporan okupansi dan status kamar per bangunan kos
 */
export const getRoomReport = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id } = req.query;

    let query = `
      SELECT 
        k.id AS kost_id,
        k.name AS kost_name,
        COUNT(r.id) AS total_rooms,
        COUNT(CASE WHEN r.status = 'terisi' THEN 1 END) AS occupied_rooms,
        COUNT(CASE WHEN r.status = 'kosong' THEN 1 END) AS vacant_rooms,
        COUNT(CASE WHEN r.status = 'perbaikan' THEN 1 END) AS repair_rooms,
        ROUND((COUNT(CASE WHEN r.status = 'terisi' THEN 1 END)::numeric / NULLIF(COUNT(r.id), 0)) * 100, 1) AS occupancy_rate_percent,
        COALESCE(SUM(CASE WHEN r.status = 'terisi' THEN r.price_per_month ELSE 0 END), 0) AS estimated_monthly_potential
      FROM kost_properties k
      LEFT JOIN rooms r ON r.kost_id = k.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND k.id = $${paramIndex++}`;
      params.push(kost_id);
    }

    query += ' GROUP BY k.id, k.name ORDER BY k.name ASC';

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
 * GET /api/v1/reports/complaints?kost_id=&period_from=&period_to=
 * Laporan rekap keluhan dan biaya perbaikan
 */
export const getComplaintReport = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, period_from, period_to } = req.query;

    let query = `
      SELECT 
        c.category,
        COUNT(c.id) AS total_complaints,
        COUNT(CASE WHEN c.status = 'selesai' THEN 1 END) AS resolved_count,
        COUNT(CASE WHEN c.status IN ('baru', 'diproses') THEN 1 END) AS pending_count,
        COALESCE(SUM(mr.cost), 0) AS total_repair_cost
      FROM complaints c
      JOIN kost_properties k ON c.kost_id = k.id
      LEFT JOIN maintenance_records mr ON mr.complaint_id = c.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND c.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }
    if (period_from) {
      query += ` AND c.submitted_at >= $${paramIndex++}`;
      params.push(period_from);
    }
    if (period_to) {
      query += ` AND c.submitted_at <= $${paramIndex++}`;
      params.push(period_to);
    }

    query += ' GROUP BY c.category ORDER BY total_complaints DESC';

    const result = await pool.query(query, params);

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

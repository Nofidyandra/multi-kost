// Controller manajemen tagihan (bills) & rincian item (bill_details)
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/bills?kost_id=&resident_id=&period_month=&status=&page=&limit=
 * Daftar tagihan dengan filter dan pagination
 */
export const getBills = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, resident_id, period_month, status, page = 1, limit = 10 } = req.query;

    const offset = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    let baseQuery = `
      FROM bills b
      JOIN residents res ON b.resident_id = res.id
      JOIN kost_properties k ON b.kost_id = k.id
      LEFT JOIN rooms r ON r.kost_id = k.id AND r.id = (
        SELECT oc.room_id FROM occupancy_contracts oc WHERE oc.id = b.contract_id LIMIT 1
      )
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      baseQuery += ` AND b.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }
    if (resident_id) {
      baseQuery += ` AND b.resident_id = $${paramIndex++}`;
      params.push(resident_id);
    }
    if (period_month) {
      baseQuery += ` AND b.period_month = $${paramIndex++}`;
      params.push(period_month);
    }
    if (status) {
      baseQuery += ` AND b.status = $${paramIndex++}`;
      params.push(status);
    }

    // Hitung total data
    const countResult = await pool.query(`SELECT COUNT(b.id) ${baseQuery}`, params);
    const total = parseInt(countResult.rows[0].count);

    // Ambil data dengan paging
    const dataQuery = `
      SELECT 
        b.*,
        res.full_name AS resident_name,
        res.phone AS resident_phone,
        k.name AS kost_name,
        r.room_number,
        (b.total_amount - b.paid_amount) AS remaining_amount
      ${baseQuery}
      ORDER BY b.due_date DESC, b.created_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex}
    `;
    params.push(parseInt(limit), offset);

    const result = await pool.query(dataQuery, params);

    return res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/bills
 * Membuat tagihan baru beserta rincian item (bill_details)
 */
export const createBill = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const ownerId = req.user.id;
    const { resident_id, kost_id, contract_id, period_month, due_date, notes, items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return next(createError(400, 'Rincian item tagihan (items) minimal harus memiliki 1 item.'));
    }

    // 1. Verifikasi kepemilikan kos & resident
    const checkOwnership = await client.query(
      `SELECT res.id, oc.id AS active_contract_id
       FROM residents res
       JOIN kost_properties k ON res.kost_id = k.id
       LEFT JOIN occupancy_contracts oc ON oc.resident_id = res.id AND oc.status = 'aktif'
       WHERE res.id = $1 AND res.kost_id = $2 AND k.owner_id = $3`,
      [resident_id, kost_id, ownerId]
    );

    if (checkOwnership.rows.length === 0) {
      return next(createError(404, 'Penghuni atau kos tidak ditemukan atau bukan milik Anda.'));
    }

    const assignedContractId = contract_id || checkOwnership.rows[0].active_contract_id;

    // 2. Mencegah tagihan ganda untuk periode yang sama
    const duplicateCheck = await client.query(
      'SELECT id FROM bills WHERE resident_id = $1 AND period_month = $2',
      [resident_id, period_month]
    );

    if (duplicateCheck.rows.length > 0) {
      return next(createError(400, `Tagihan untuk periode ${period_month} sudah pernah dibuat untuk penghuni ini.`));
    }

    // 3. Hitung total amount
    const totalAmount = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    await client.query('BEGIN');

    // Tentukan status awal
    const today = new Date().toISOString().split('T')[0];
    const initialStatus = due_date < today ? 'terlambat' : 'belum_bayar';

    const billResult = await client.query(
      `INSERT INTO bills (resident_id, kost_id, contract_id, period_month, due_date, total_amount, paid_amount, status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, 0, $7, $8)
       RETURNING *`,
      [resident_id, kost_id, assignedContractId, period_month, due_date, totalAmount, initialStatus, notes || null]
    );

    const newBill = billResult.rows[0];

    // Insert detail items
    for (const item of items) {
      await client.query(
        `INSERT INTO bill_details (bill_id, item_name, description, amount)
         VALUES ($1, $2, $3, $4)`,
        [newBill.id, item.item_name, item.description || null, Number(item.amount)]
      );
    }

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: 'Tagihan berhasil dibuat.',
      data: newBill,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * GET /api/v1/bills/:id
 * Detail tagihan beserta rincian item dan riwayat pembayarannya
 */
export const getBillDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const billResult = await pool.query(
      `SELECT 
        b.*,
        res.full_name AS resident_name,
        res.phone AS resident_phone,
        res.email AS resident_email,
        k.name AS kost_name,
        k.address AS kost_address,
        k.phone AS kost_phone,
        r.room_number,
        (b.total_amount - b.paid_amount) AS remaining_amount
       FROM bills b
       JOIN residents res ON b.resident_id = res.id
       JOIN kost_properties k ON b.kost_id = k.id
       LEFT JOIN rooms r ON r.kost_id = k.id AND r.id = (
         SELECT oc.room_id FROM occupancy_contracts oc WHERE oc.id = b.contract_id LIMIT 1
       )
       WHERE b.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (billResult.rows.length === 0) {
      return next(createError(404, 'Tagihan tidak ditemukan atau bukan milik Anda.'));
    }

    const detailsResult = await pool.query(
      'SELECT * FROM bill_details WHERE bill_id = $1 ORDER BY created_at ASC',
      [id]
    );

    const paymentsResult = await pool.query(
      'SELECT * FROM payments WHERE bill_id = $1 AND is_cancelled = false ORDER BY payment_date ASC',
      [id]
    );

    return res.json({
      success: true,
      data: {
        ...billResult.rows[0],
        details: detailsResult.rows,
        payments: paymentsResult.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/bills/:id
 * Memperbarui tagihan (hanya bila belum ada pembayaran)
 */
export const updateBill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;
    const { due_date, notes } = req.body;

    const check = await pool.query(
      `SELECT b.id, b.paid_amount FROM bills b
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE b.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (check.rows.length === 0) {
      return next(createError(404, 'Tagihan tidak ditemukan.'));
    }

    const result = await pool.query(
      `UPDATE bills
       SET due_date = COALESCE($1, due_date),
           notes = COALESCE($2, notes),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [due_date, notes, id]
    );

    return res.json({
      success: true,
      message: 'Tagihan berhasil diperbarui.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/bills/:id
 * Menghapus tagihan (hanya jika belum ada pembayaran)
 */
export const deleteBill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const check = await pool.query(
      `SELECT b.id, b.paid_amount FROM bills b
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE b.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (check.rows.length === 0) {
      return next(createError(404, 'Tagihan tidak ditemukan.'));
    }

    if (Number(check.rows[0].paid_amount) > 0) {
      return next(createError(400, 'Tagihan yang sudah memiliki riwayat pembayaran tidak dapat dihapus.'));
    }

    await pool.query('DELETE FROM bills WHERE id = $1', [id]);

    return res.json({
      success: true,
      message: 'Tagihan berhasil dihapus.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/bills/bulk-generate
 * Generate tagihan bulanan otomatis untuk semua penghuni aktif di suatu kos
 */
export const bulkGenerateBills = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const ownerId = req.user.id;
    const { kost_id, period_month, due_date } = req.body;

    if (!kost_id || !period_month || !due_date) {
      return next(createError(400, 'kost_id, period_month, dan due_date wajib diisi.'));
    }

    // Verifikasi kos
    const kostCheck = await client.query(
      'SELECT id, name FROM kost_properties WHERE id = $1 AND owner_id = $2',
      [kost_id, ownerId]
    );
    if (kostCheck.rows.length === 0) {
      return next(createError(404, 'Kos tidak ditemukan atau bukan milik Anda.'));
    }

    // Ambil semua penghuni yang punya kontrak aktif
    const activeResidents = await client.query(
      `SELECT res.id AS resident_id, res.full_name, oc.id AS contract_id, oc.monthly_rent, r.room_number
       FROM residents res
       JOIN occupancy_contracts oc ON oc.resident_id = res.id AND oc.status = 'aktif'
       JOIN rooms r ON oc.room_id = r.id
       WHERE res.kost_id = $1 AND res.is_active = true`,
      [kost_id]
    );

    if (activeResidents.rows.length === 0) {
      return next(createError(400, 'Tidak ditemukan penghuni dengan kontrak aktif pada kos ini.'));
    }

    await client.query('BEGIN');
    let generatedCount = 0;
    const skippedResidents = [];

    for (const resident of activeResidents.rows) {
      // Cek apakah sudah pernah dibuat tagihan periode ini
      const existing = await client.query(
        'SELECT id FROM bills WHERE resident_id = $1 AND period_month = $2',
        [resident.resident_id, period_month]
      );

      if (existing.rows.length > 0) {
        skippedResidents.push(resident.full_name);
        continue;
      }

      const billRes = await client.query(
        `INSERT INTO bills (resident_id, kost_id, contract_id, period_month, due_date, total_amount, paid_amount, status, notes)
         VALUES ($1, $2, $3, $4, $5, $6, 0, 'belum_bayar', $7)
         RETURNING id`,
        [
          resident.resident_id,
          kost_id,
          resident.contract_id,
          period_month,
          due_date,
          resident.monthly_rent,
          `Tagihan sewa kamar ${resident.room_number} periode ${period_month}`,
        ]
      );

      const billId = billRes.rows[0].id;

      // Masukkan item sewa kamar
      await client.query(
        `INSERT INTO bill_details (bill_id, item_name, description, amount)
         VALUES ($1, 'Sewa Kamar', $2, $3)`,
        [billId, `Biaya sewa kamar ${resident.room_number}`, resident.monthly_rent]
      );

      generatedCount++;
    }

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: `Berhasil men-generate ${generatedCount} tagihan. Dilewati (sudah ada): ${skippedResidents.length}.`,
      data: {
        generatedCount,
        skippedCount: skippedResidents.length,
        skippedResidents,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

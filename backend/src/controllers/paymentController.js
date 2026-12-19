// Controller manajemen pembayaran (payments)
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/payments?kost_id=&resident_id=&bill_id=&page=&limit=
 * Daftar riwayat pembayaran
 */
export const getPayments = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, resident_id, bill_id, page = 1, limit = 10 } = req.query;

    const offset = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    let baseQuery = `
      FROM payments p
      JOIN bills b ON p.bill_id = b.id
      JOIN residents res ON p.resident_id = res.id
      JOIN kost_properties k ON b.kost_id = k.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      baseQuery += ` AND b.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }
    if (resident_id) {
      baseQuery += ` AND p.resident_id = $${paramIndex++}`;
      params.push(resident_id);
    }
    if (bill_id) {
      baseQuery += ` AND p.bill_id = $${paramIndex++}`;
      params.push(bill_id);
    }

    const countResult = await pool.query(`SELECT COUNT(p.id) ${baseQuery}`, params);
    const total = parseInt(countResult.rows[0].count);

    const dataQuery = `
      SELECT 
        p.*,
        res.full_name AS resident_name,
        res.phone AS resident_phone,
        k.name AS kost_name,
        b.period_month,
        b.total_amount AS bill_total
      ${baseQuery}
      ORDER BY p.payment_date DESC, p.created_at DESC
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
 * POST /api/v1/payments
 * Mencatat pembayaran penghuni dengan validasi nominal dan update status tagihan
 */
export const createPayment = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const ownerId = req.user.id;
    const { bill_id, payment_date, amount, method, reference_number, notes } = req.body;

    const paymentAmount = Number(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return next(createError(400, 'Nominal pembayaran harus berupa angka positif lebih dari 0.'));
    }

    // 1. Ambil data tagihan dan verifikasi kepemilikan
    const billCheck = await client.query(
      `SELECT b.*, res.id AS resident_id
       FROM bills b
       JOIN kost_properties k ON b.kost_id = k.id
       JOIN residents res ON b.resident_id = res.id
       WHERE b.id = $1 AND k.owner_id = $2`,
      [bill_id, ownerId]
    );

    if (billCheck.rows.length === 0) {
      return next(createError(404, 'Tagihan tidak ditemukan atau bukan milik Anda.'));
    }

    const bill = billCheck.rows[0];
    const remainingAmount = Number(bill.total_amount) - Number(bill.paid_amount);

    if (remainingAmount <= 0) {
      return next(createError(400, 'Tagihan ini sudah lunas.'));
    }

    if (paymentAmount > remainingAmount) {
      return next(
        createError(
          400,
          `Nominal pembayaran (Rp ${paymentAmount.toLocaleString('id-ID')}) melebihi sisa tagihan (Rp ${remainingAmount.toLocaleString('id-ID')}).`
        )
      );
    }

    await client.query('BEGIN');

    // 2. Simpan data pembayaran
    const payResult = await client.query(
      `INSERT INTO payments (bill_id, resident_id, payment_date, amount, method, reference_number, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        bill_id,
        bill.resident_id,
        payment_date || new Date().toISOString().split('T')[0],
        paymentAmount,
        method || 'tunai',
        reference_number || null,
        notes || null,
      ]
    );

    // 3. Update nominal terbayar dan status pada tagihan
    const newPaidAmount = Number(bill.paid_amount) + paymentAmount;
    let newStatus = 'sebagian';
    if (newPaidAmount >= Number(bill.total_amount)) {
      newStatus = 'lunas';
    }

    await client.query(
      `UPDATE bills 
       SET paid_amount = $1, status = $2, updated_at = NOW() 
       WHERE id = $3`,
      [newPaidAmount, newStatus, bill_id]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: 'Pembayaran berhasil dicatat.',
      data: payResult.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * GET /api/v1/payments/:id
 * Detail bukti pembayaran
 */
export const getPaymentDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const result = await pool.query(
      `SELECT 
        p.*,
        b.period_month, b.total_amount AS bill_total, b.paid_amount AS bill_paid_current, b.status AS bill_status,
        res.full_name AS resident_name, res.phone AS resident_phone, res.email AS resident_email,
        k.name AS kost_name, k.address AS kost_address, k.phone AS kost_phone
       FROM payments p
       JOIN bills b ON p.bill_id = b.id
       JOIN residents res ON p.resident_id = res.id
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE p.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (result.rows.length === 0) {
      return next(createError(404, 'Data pembayaran tidak ditemukan.'));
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
 * POST /api/v1/payments/:id/cancel
 * Membatalkan catatan pembayaran (soft cancel) dan mengembalikan saldo tagihan
 */
export const cancelPayment = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Ambil pembayaran
    const payCheck = await client.query(
      `SELECT p.*, b.total_amount, b.paid_amount, b.due_date
       FROM payments p
       JOIN bills b ON p.bill_id = b.id
       JOIN kost_properties k ON b.kost_id = k.id
       WHERE p.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (payCheck.rows.length === 0) {
      return next(createError(404, 'Pembayaran tidak ditemukan.'));
    }

    const payment = payCheck.rows[0];

    if (payment.is_cancelled) {
      return next(createError(400, 'Pembayaran ini sudah pernah dibatalkan sebelumnya.'));
    }

    await client.query('BEGIN');

    // 1. Set is_cancelled = true
    await client.query(
      'UPDATE payments SET is_cancelled = true, updated_at = NOW() WHERE id = $1',
      [id]
    );

    // 2. Kurangi paid_amount pada tagihan
    const updatedPaidAmount = Math.max(0, Number(payment.paid_amount) - Number(payment.amount));
    const today = new Date().toISOString().split('T')[0];

    let recalculatedStatus = 'sebagian';
    if (updatedPaidAmount === 0) {
      recalculatedStatus = payment.due_date < today ? 'terlambat' : 'belum_bayar';
    } else if (updatedPaidAmount >= Number(payment.total_amount)) {
      recalculatedStatus = 'lunas';
    }

    await client.query(
      `UPDATE bills 
       SET paid_amount = $1, status = $2, updated_at = NOW() 
       WHERE id = $3`,
      [updatedPaidAmount, recalculatedStatus, payment.bill_id]
    );

    await client.query('COMMIT');

    return res.json({
      success: true,
      message: 'Pembayaran berhasil dibatalkan dan status tagihan telah disesuaikan kembali.',
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

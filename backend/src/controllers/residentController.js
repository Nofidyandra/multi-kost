// Controller manajemen penghuni (residents) & kontrak hunian
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/residents?kost_id=&is_active=&search=
 * Mendapatkan daftar penghuni kos milik owner
 */
export const getResidents = async (req, res, next) => {
  try {
    const ownerId = req.user.id;
    const { kost_id, is_active, search } = req.query;

    let query = `
      SELECT 
        res.*,
        k.name AS kost_name,
        r.room_number,
        r.id AS room_id,
        oc.id AS contract_id,
        oc.start_date,
        oc.end_date,
        oc.monthly_rent,
        oc.status AS contract_status
      FROM residents res
      JOIN kost_properties k ON res.kost_id = k.id
      LEFT JOIN occupancy_contracts oc ON oc.resident_id = res.id AND oc.status = 'aktif'
      LEFT JOIN rooms r ON oc.room_id = r.id
      WHERE k.owner_id = $1
    `;
    const params = [ownerId];
    let paramIndex = 2;

    if (kost_id) {
      query += ` AND res.kost_id = $${paramIndex++}`;
      params.push(kost_id);
    }

    if (is_active !== undefined) {
      query += ` AND res.is_active = $${paramIndex++}`;
      params.push(is_active === 'true' || is_active === true);
    }

    if (search) {
      query += ` AND (res.full_name ILIKE $${paramIndex} OR res.phone ILIKE $${paramIndex} OR res.email ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ' ORDER BY res.is_active DESC, res.created_at DESC';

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
 * POST /api/v1/residents
 * Menambahkan penghuni baru, kontrak hunian, status kamar, & akun login portal (jika email + password diisi)
 */
export const createResident = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const ownerId = req.user.id;
    const {
      kost_id,
      room_id,
      full_name,
      phone,
      email,
      password,
      id_card_number,
      emergency_contact,
      start_date,
      end_date,
      monthly_rent,
      notes,
    } = req.body;

    // 1. Validasi kepemilikan kos & kamar
    const roomCheck = await client.query(
      `SELECT r.id, r.status, r.price_per_month
       FROM rooms r
       JOIN kost_properties k ON r.kost_id = k.id
       WHERE r.id = $1 AND r.kost_id = $2 AND k.owner_id = $3`,
      [room_id, kost_id, ownerId]
    );

    if (roomCheck.rows.length === 0) {
      return next(createError(404, 'Kamar atau kos tidak ditemukan atau bukan milik Anda.'));
    }

    const room = roomCheck.rows[0];
    if (room.status === 'terisi') {
      return next(createError(400, 'Kamar ini sedang terisi oleh penghuni lain.'));
    }

    // Validasi jika password diisi maka email wajib diisi
    const cleanEmail = email ? email.trim().toLowerCase() : null;
    if (password && !cleanEmail) {
      return next(createError(400, 'Email wajib diisi jika ingin membuat akun login penghuni.'));
    }
    if (password && password.length < 8) {
      return next(createError(400, 'Password akun penghuni minimal 8 karakter.'));
    }

    await client.query('BEGIN');

    // 2. Buat akun login di tabel users jika email & password diisi
    let newUserId = null;
    if (cleanEmail && password) {
      const existingUser = await client.query(
        'SELECT id FROM users WHERE email = $1',
        [cleanEmail]
      );
      if (existingUser.rows.length > 0) {
        await client.query('ROLLBACK');
        return next(createError(409, 'Email sudah terdaftar sebagai akun lain. Gunakan email berbeda.'));
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const userResult = await client.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'resident')
         RETURNING id`,
        [full_name, cleanEmail, passwordHash]
      );
      newUserId = userResult.rows[0].id;
    }

    // 3. Insert data penghuni
    const resResult = await client.query(
      `INSERT INTO residents (kost_id, full_name, phone, email, id_card_number, emergency_contact, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       RETURNING *`,
      [kost_id, full_name, phone, cleanEmail, id_card_number || null, emergency_contact || null]
    );
    const newResident = resResult.rows[0];

    // Hubungkan user_id ke residents secara otomatis jika kolom user_id tersedia di database
    if (newUserId) {
      const colCheck = await client.query(
        `SELECT 1 FROM information_schema.columns
         WHERE table_name = 'residents' AND column_name = 'user_id'`
      );
      if (colCheck.rows.length > 0) {
        await client.query(
          'UPDATE residents SET user_id = $1 WHERE id = $2',
          [newUserId, newResident.id]
        );
        newResident.user_id = newUserId;
      }
    }

    // 4. Insert kontrak hunian
    const rentAmount = monthly_rent || room.price_per_month;
    const contractResult = await client.query(
      `INSERT INTO occupancy_contracts (resident_id, room_id, kost_id, start_date, end_date, status, monthly_rent, notes)
       VALUES ($1, $2, $3, $4, $5, 'aktif', $6, $7)
       RETURNING *`,
      [newResident.id, room_id, kost_id, start_date, end_date || null, rentAmount, notes || null]
    );

    // 5. Update status kamar menjadi 'terisi'
    await client.query(
      "UPDATE rooms SET status = 'terisi', updated_at = NOW() WHERE id = $1",
      [room_id]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: newUserId
        ? 'Penghuni berhasil didaftarkan beserta akun login portalnya.'
        : 'Penghuni berhasil didaftarkan dan kamar telah dialokasikan.',
      data: {
        resident: newResident,
        contract: contractResult.rows[0],
        accountCreated: Boolean(newUserId),
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * GET /api/v1/residents/:id
 * Mendapatkan detail lengkap penghuni, kontrak aktif, dan tagihan
 */
export const getResidentDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const resResult = await pool.query(
      `SELECT 
        res.*,
        k.name AS kost_name, k.address AS kost_address,
        r.id AS room_id, r.room_number, r.floor,
        oc.id AS contract_id, oc.start_date, oc.end_date, oc.monthly_rent, oc.status AS contract_status, oc.notes AS contract_notes
       FROM residents res
       JOIN kost_properties k ON res.kost_id = k.id
       LEFT JOIN occupancy_contracts oc ON oc.resident_id = res.id AND oc.status = 'aktif'
       LEFT JOIN rooms r ON oc.room_id = r.id
       WHERE res.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (resResult.rows.length === 0) {
      return next(createError(404, 'Data penghuni tidak ditemukan.'));
    }

    // Ambil tagihan terbaru penghuni
    const billsResult = await pool.query(
      `SELECT * FROM bills 
       WHERE resident_id = $1 
       ORDER BY period_month DESC LIMIT 10`,
      [id]
    );

    // Ambil keluhan terbaru penghuni
    const complaintsResult = await pool.query(
      `SELECT * FROM complaints 
       WHERE resident_id = $1 
       ORDER BY created_at DESC LIMIT 5`,
      [id]
    );

    return res.json({
      success: true,
      data: {
        ...resResult.rows[0],
        bills: billsResult.rows,
        complaints: complaintsResult.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/residents/:id
 * Memperbarui data kontak dan identitas penghuni
 */
export const updateResident = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;
    const { full_name, phone, email, id_card_number, emergency_contact } = req.body;

    const existing = await pool.query(
      `SELECT res.id FROM residents res
       JOIN kost_properties k ON res.kost_id = k.id
       WHERE res.id = $1 AND k.owner_id = $2`,
      [id, ownerId]
    );

    if (existing.rows.length === 0) {
      return next(createError(404, 'Data penghuni tidak ditemukan atau bukan bagian dari kos Anda.'));
    }

    const result = await pool.query(
      `UPDATE residents
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           email = COALESCE($3, email),
           id_card_number = COALESCE($4, id_card_number),
           emergency_contact = COALESCE($5, emergency_contact),
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [full_name, phone, email, id_card_number, emergency_contact, id]
    );

    return res.json({
      success: true,
      message: 'Data penghuni berhasil diperbarui.',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/residents/:id/checkout
 * Melakukan proses checkout penghuni: selesaikan kontrak dan ubah kamar jadi kosong
 */
export const checkoutResident = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Ambil info kontrak aktif
    const contractCheck = await client.query(
      `SELECT oc.id AS contract_id, oc.room_id
       FROM occupancy_contracts oc
       JOIN residents res ON oc.resident_id = res.id
       JOIN kost_properties k ON res.kost_id = k.id
       WHERE res.id = $1 AND k.owner_id = $2 AND oc.status = 'aktif'`,
      [id, ownerId]
    );

    if (contractCheck.rows.length === 0) {
      return next(createError(400, 'Penghuni tidak memiliki kontrak aktif untuk di-checkout.'));
    }

    const { contract_id, room_id } = contractCheck.rows[0];

    await client.query('BEGIN');

    // 1. Selesaikan kontrak
    await client.query(
      "UPDATE occupancy_contracts SET status = 'selesai', end_date = CURRENT_DATE, updated_at = NOW() WHERE id = $1",
      [contract_id]
    );

    // 2. Nonaktifkan status aktif penghuni
    await client.query(
      'UPDATE residents SET is_active = false, updated_at = NOW() WHERE id = $1',
      [id]
    );

    // 3. Ubah status kamar menjadi 'kosong'
    if (room_id) {
      await client.query(
        "UPDATE rooms SET status = 'kosong', updated_at = NOW() WHERE id = $1",
        [room_id]
      );
    }

    await client.query('COMMIT');

    return res.json({
      success: true,
      message: 'Penghuni berhasil checkout. Kamar kini kembali berstatus kosong.',
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * GET /api/v1/residents/:id/history
 * Riwayat kontrak hunian penghuni
 */
export const getResidentHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const result = await pool.query(
      `SELECT oc.*, r.room_number, k.name AS kost_name
       FROM occupancy_contracts oc
       JOIN rooms r ON oc.room_id = r.id
       JOIN kost_properties k ON oc.kost_id = k.id
       WHERE oc.resident_id = $1 AND k.owner_id = $2
       ORDER BY oc.start_date DESC`,
      [id, ownerId]
    );

    return res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};
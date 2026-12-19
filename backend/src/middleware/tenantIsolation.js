// Middleware isolasi multi-tenant
// Memastikan setiap owner hanya bisa mengakses data miliknya sendiri
import pool from '../config/database.js';

/**
 * Memvalidasi role user.
 * Hanya izinkan user dengan role yang sesuai untuk melanjutkan request.
 * @param {...string} roles - Role yang diizinkan, misal: 'owner', 'super_admin'
 */
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autentikasi diperlukan.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Akses ditolak. Hanya ${roles.join(' atau ')} yang dapat mengakses endpoint ini.`,
      });
    }

    next();
  };
};

/**
 * Memvalidasi kepemilikan kost.
 * Memastikan kost_id yang diakses benar-benar dimiliki oleh owner yang sedang login.
 * Mengambil kost_id dari: req.params.kost_id, req.body.kost_id, atau req.query.kost_id
 * Super admin dapat mengakses semua kost tanpa pembatasan.
 */
export const checkKostOwnership = async (req, res, next) => {
  try {
    // Super admin tidak dibatasi oleh kepemilikan kost
    if (req.user.role === 'super_admin') {
      return next();
    }

    // Ambil kost_id dari berbagai sumber
    const kostId =
      req.params.kost_id ||
      req.body.kost_id ||
      req.query.kost_id ||
      req.params.id; // Untuk route /kost/:id

    if (!kostId) {
      return res.status(400).json({
        success: false,
        message: 'kost_id tidak ditemukan dalam request.',
      });
    }

    // Validasi format UUID dasar
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(kostId)) {
      return res.status(400).json({
        success: false,
        message: 'Format kost_id tidak valid.',
      });
    }

    // Periksa kepemilikan kost di database
    const result = await pool.query(
      'SELECT id FROM kost_properties WHERE id = $1 AND owner_id = $2 AND is_active = true',
      [kostId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Kos tidak ditemukan atau bukan milik Anda.',
      });
    }

    // Simpan kost_id yang sudah tervalidasi ke request
    req.validatedKostId = kostId;
    next();
  } catch (error) {
    console.error('Error middleware tenant isolation:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memvalidasi kepemilikan kos.',
    });
  }
};

/**
 * Helper: Validasi bahwa sebuah resource (room, resident, dll) 
 * berasal dari kost yang dimiliki oleh owner yang sedang login.
 * @param {string} table - Nama tabel yang akan dicek
 * @param {string} resourceId - ID resource
 * @param {string} ownerId - ID owner yang sedang login
 * @param {string} joinColumn - Kolom kost_id di tabel tersebut
 */
export const validateResourceOwnership = async (table, resourceId, ownerId, joinColumn = 'kost_id') => {
  const query = `
    SELECT t.id FROM ${table} t
    JOIN kost_properties k ON t.${joinColumn} = k.id
    WHERE t.id = $1 AND k.owner_id = $2
  `;
  const result = await pool.query(query, [resourceId, ownerId]);
  return result.rows.length > 0;
};

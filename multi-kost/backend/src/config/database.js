// Konfigurasi koneksi database PostgreSQL menggunakan connection pool
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;

// Inisialisasi pool koneksi
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // SSL hanya aktif di environment production
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  // Konfigurasi pool
  max: 20,              // maksimum koneksi simultan
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Notifikasi saat koneksi berhasil
pool.on('connect', () => {
  console.log('✅ Terhubung ke PostgreSQL');
});

// Handler error koneksi
pool.on('error', (err) => {
  console.error('❌ Error koneksi database:', err);
  process.exit(-1);
});

export default pool;

# 🏠 Multi-Kost — Sistem Manajemen Tagihan & Fasilitas Indekos Berbasis Multi-Tenant

> **Proyek Mata Kuliah:** Pemrograman Basis Data  
> **Program Studi:** Manajemen Informatika  
> **Teknologi:** React (Vite) + Tailwind CSS + Node.js (Express) + PostgreSQL  

---

## 📌 1. Latar Belakang & Deskripsi Proyek

**Multi-Kost** adalah sistem informasi berbasis web yang dirancang untuk mengintegrasikan proses operasional pengelolaan properti indekos (multi-kost). Sistem ini mencakup pengelolaan:
- **Data Kos & Bangunan**
- **Kamar & Status Okupansi** (Kosong, Terisi, Dalam Perbaikan)
- **Penghuni & Kontrak Hunian**
- **Tagihan Multi-Item** (Sewa, Listrik, Air, Internet)
- **Pencatatan Pembayaran Sah & Pelunasan Bertahap**
- **Inventaris Fasilitas & Keluhan Kerusakan**
- **Laporan Finansial & Okupansi**
- **Portal Penghuni (Resident Portal)**

### 🛡️ Arsitektur Multi-Tenant & Keamanan Data
Aplikasi ini menerapkan isolasi data kepemilikan antar-pemilik kos secara ketat:
1. **Otorisasi di Backend**: `owner_id` **tidak pernah** diambil secara langsung dari input frontend (`req.body`), melainkan di-ekstrak dari token JWT yang terverifikasi (`req.user.id`).
2. **Query Filtering Konsisten**: Seluruh query `SELECT`, `UPDATE`, `DELETE`, dan agregasi analitik diikat dengan klausa `JOIN kost_properties k ON ... WHERE k.owner_id = $1`.
3. **Database Constraints**: Hubungan relasional menggunakan Foreign Key `ON DELETE RESTRICT` untuk mencegah terhapusnya data penting secara tidak sengaja (misal menghapus kamar yang sedang dihuni atau tagihan yang memiliki riwayat pembayaran).

---

## 🗄️ 2. Rancangan Basis Data & ERD

### Daftar Tabel (11 Tabel Relasional)
| Nama Tabel | Fungsi Utama | Keterangan Relasi |
| :--- | :--- | :--- |
| `users` | Akun pengguna (owner, resident, super_admin) | Primary identity table |
| `kost_properties` | Properti bangunan kos | FK ke `users.id` (`owner_id`) |
| `rooms` | Kamar dalam bangunan kos | FK ke `kost_properties.id` |
| `residents` | Biodata penghuni/penyewa | FK ke `kost_properties.id` & `users.id` |
| `occupancy_contracts` | Kontrak sewa kamar aktif/riwayat | FK ke `residents.id`, `rooms.id`, `kost_properties.id` |
| `facilities` | Inventaris fasilitas kos/kamar | FK ke `kost_properties.id` & `rooms.id` |
| `bills` | Lembar tagihan per periode | FK ke `residents.id` & `kost_properties.id` |
| `bill_details` | Rincian item biaya tagihan | FK ke `bills.id` (`ON DELETE CASCADE`) |
| `payments` | Pencatatan penerimaan pembayaran sah | FK ke `bills.id` & `residents.id` |
| `complaints` | Laporan keluhan fasilitas oleh penghuni | FK ke `residents.id`, `kost_properties.id`, `facilities.id` |
| `maintenance_records` | Riwayat tindakan perbaikan fisik | FK ke `facilities.id`, `kost_properties.id`, `complaints.id` |

### Diagram Relasi Antartabel (ERD)

```mermaid
erDiagram
    USERS ||--o{ KOST_PROPERTIES : "owner_id"
    USERS ||--o| RESIDENTS : "user_id"
    KOST_PROPERTIES ||--o{ ROOMS : "kost_id"
    KOST_PROPERTIES ||--o{ RESIDENTS : "kost_id"
    KOST_PROPERTIES ||--o{ FACILITIES : "kost_id"
    KOST_PROPERTIES ||--o{ BILLS : "kost_id"
    KOST_PROPERTIES ||--o{ COMPLAINTS : "kost_id"
    KOST_PROPERTIES ||--o{ MAINTENANCE_RECORDS : "kost_id"
    ROOMS ||--o{ OCCUPANCY_CONTRACTS : "room_id"
    RESIDENTS ||--o{ OCCUPANCY_CONTRACTS : "resident_id"
    RESIDENTS ||--o{ BILLS : "resident_id"
    RESIDENTS ||--o{ PAYMENTS : "resident_id"
    RESIDENTS ||--o{ COMPLAINTS : "resident_id"
    BILLS ||--o{ BILL_DETAILS : "bill_id"
    BILLS ||--o{ PAYMENTS : "bill_id"
    FACILITIES ||--o{ MAINTENANCE_RECORDS : "facility_id"
    COMPLAINTS ||--o| MAINTENANCE_RECORDS : "complaint_id"
```

---

## ⚡ 3. Panduan Instalasi & Eksekusi di VS Code

### Prasyarat
- **Node.js** (versi 18 ke atas)
- **PostgreSQL** (versi 14 ke atas) atau **Supabase PostgreSQL**

### Langkah 1: Persiapan Database
1. Buka PostgreSQL (pgAdmin, psql, atau Supabase SQL Editor).
2. Buat database baru:
   ```sql
   CREATE DATABASE multikost;
   ```
3. Eksekusi skrip skema tabel:
   Jalankan file `backend/database/schema.sql`.
4. Eksekusi data demo awal:
   Jalankan file `backend/database/seed.sql`.

### Langkah 2: Konfigurasi Backend
1. Buka terminal di folder `backend/`:
   ```bash
   cd backend
   npm install
   ```
2. Sesuaikan file `.env` (atau salin dari `.env.example`):
   ```ini
   PORT=5000
   DATABASE_URL=postgresql://postgres:password_kamu@localhost:5432/multikost
   JWT_SECRET=rahasia_jwt_super_aman_12345
   JWT_REFRESH_SECRET=rahasia_refresh_jwt_54321
   NODE_ENV=development
   ```
3. Jalankan backend server:
   ```bash
   npm start
   ```
   *(API berjalan di `http://localhost:5000`)*

### Langkah 3: Konfigurasi Frontend
1. Buka terminal baru di folder `frontend/`:
   ```bash
   cd frontend
   npm install
   ```
2. Jalankan frontend development server:
   ```bash
   npm run dev
   ```
   *(Aplikasi web terbuka di `http://localhost:5173`)*

---

## 🔑 4. Akun Pengujian (Demo Login)

Seluruh akun demo menggunakan password yang sama: `Password123!`

| Role / Peran | Alamat Email | Password | Hak Akses & Keterangan |
| :--- | :--- | :--- | :--- |
| **Owner 1** | `owner1@multikost.dev` | `Password123!` | Pemilik Kos Putra Maju Jaya & Kos Putri Melati |
| **Owner 2** | `owner2@multikost.dev` | `Password123!` | Pemilik Kos Green Garden (Data terisolasi dari Owner 1) |
| **Penghuni 1** | `ahmad@resident.dev` | `Password123!` | Penghuni Kamar 101 Kos Putra Maju Jaya (Portal) |
| **Penghuni 2** | `dewi@resident.dev` | `Password123!` | Penghuni Kamar Melati A1 Kos Putri Melati (Portal) |
| **Super Admin**| `admin@multikost.dev` | `Password123!` | Administrator Platform Sistem |

---

## 🧪 5. Skenario Pengujian Isolasi Multi-Tenant

Uji skenario ini saat presentasi di depan dosen:
1. **Login sebagai Owner 1** (`owner1@multikost.dev`):
   - Perhatikan daftar kos: hanya tampil *Kos Putra Maju Jaya* dan *Kos Putri Melati*.
   - Perhatikan dashboard dan laporan pendapatan: hanya mengakumulasi transaksi dari kedua kos tersebut.
2. **Login sebagai Owner 2** (`owner2@multikost.dev`):
   - Perhatikan daftar kos: hanya tampil *Kos Green Garden*.
   - Tidak ada data kamar, penghuni, atau tagihan milik Owner 1 yang bocor ke Owner 2.
3. **Uji Manipulasi URL / API**:
   - Ambil ID kos milik Owner 1 (`10000000-0000-0000-0000-000000000001`).
   - Kirim request `GET /api/v1/kost/10000000-0000-0000-0000-000000000001` menggunakan token milik Owner 2.
   - **Hasil**: Server merespon HTTP `404 Not Found` / `403 Forbidden` karena query di backend mengunci `WHERE id = $1 AND owner_id = $2`. Data aman!

---

## 📊 6. Contoh Query SQL Laporan Akademik

Berikut query SQL analitik yang diimplementasikan di controller:

### A. Rekap Arus Pendapatan Bulanan (6 Bulan Terakhir)
```sql
SELECT 
  TO_CHAR(p.payment_date, 'YYYY-MM') AS bulan,
  SUM(p.amount) AS total_pendapatan_diterima
FROM payments p
JOIN bills b ON p.bill_id = b.id
JOIN kost_properties k ON b.kost_id = k.id
WHERE k.owner_id = '00000000-0000-0000-0000-000000000002' -- ID Owner
  AND p.is_cancelled = false
  AND p.payment_date >= CURRENT_DATE - INTERVAL '6 months'
GROUP BY TO_CHAR(p.payment_date, 'YYYY-MM')
ORDER BY bulan ASC;
```

### B. Daftar Penghuni Menunggak (Tunggakan Akumulatif)
```sql
SELECT 
  res.full_name AS nama_penghuni,
  res.phone AS nomor_whatsapp,
  k.name AS nama_kos,
  r.room_number AS nomor_kamar,
  COUNT(b.id) AS jumlah_tagihan_tertunggak,
  SUM(b.total_amount - b.paid_amount) AS total_sisa_tunggakan
FROM bills b
JOIN residents res ON b.resident_id = res.id
JOIN kost_properties k ON b.kost_id = k.id
LEFT JOIN occupancy_contracts oc ON oc.id = b.contract_id
LEFT JOIN rooms r ON oc.room_id = r.id
WHERE k.owner_id = '00000000-0000-0000-0000-000000000002'
  AND b.status IN ('belum_bayar', 'sebagian', 'terlambat')
GROUP BY res.id, res.full_name, res.phone, k.name, r.room_number
ORDER BY total_sisa_tunggakan DESC;
```

### C. Persentase Okupansi Kamar per Bangunan Kos
```sql
SELECT 
  k.name AS nama_kos,
  COUNT(r.id) AS total_kamar,
  COUNT(CASE WHEN r.status = 'terisi' THEN 1 END) AS kamar_terisi,
  COUNT(CASE WHEN r.status = 'kosong' THEN 1 END) AS kamar_kosong,
  ROUND((COUNT(CASE WHEN r.status = 'terisi' THEN 1 END)::numeric / NULLIF(COUNT(r.id), 0)) * 100, 1) AS persentase_okupansi
FROM kost_properties k
LEFT JOIN rooms r ON r.kost_id = k.id
WHERE k.owner_id = '00000000-0000-0000-0000-000000000002'
GROUP BY k.id, k.name;
```

---

&copy; 2026 Multi-Kost System. Dirancang untuk efisiensi, akurasi finansial, dan keamanan data multi-tenant.

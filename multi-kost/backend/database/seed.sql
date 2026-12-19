-- =====================================================
-- Multi-Kost Database Seed (Data Demo)
-- Hash bcrypt cost 12 untuk "Password123!"
-- $2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj9oEetmGVkS
-- =====================================================

-- Bersihkan data lama (urutan terbalik karena FK)
TRUNCATE TABLE maintenance_records, complaints, payments, bill_details, bills,
  occupancy_contracts, facilities, residents, rooms, kost_properties, users
  RESTART IDENTITY CASCADE;

-- =====================================================
-- 1. USERS
-- =====================================================
INSERT INTO users (id, name, email, password_hash, role, is_active) VALUES
  -- Super Admin
  ('00000000-0000-0000-0000-000000000001',
   'Super Admin',
   'admin@multikost.dev',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj9oEetmGVkS',
   'super_admin', true),

  -- Owner 1
  ('00000000-0000-0000-0000-000000000002',
   'Budi Santoso',
   'owner1@multikost.dev',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj9oEetmGVkS',
   'owner', true),

  -- Owner 2
  ('00000000-0000-0000-0000-000000000003',
   'Siti Rahayu',
   'owner2@multikost.dev',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj9oEetmGVkS',
   'owner', true),

  -- Resident users (untuk portal)
  ('00000000-0000-0000-0000-000000000004',
   'Ahmad Fauzi',
   'ahmad@resident.dev',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj9oEetmGVkS',
   'resident', true),

  ('00000000-0000-0000-0000-000000000005',
   'Dewi Lestari',
   'dewi@resident.dev',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj9oEetmGVkS',
   'resident', true);

-- =====================================================
-- 2. KOST PROPERTIES (2 kos per owner)
-- =====================================================
INSERT INTO kost_properties (id, owner_id, name, address, description, phone, type, is_active) VALUES
  -- Kos milik Owner 1 (Budi)
  ('10000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000002',
   'Kos Putra Maju Jaya',
   'Jl. Merdeka No. 10, Kelurahan Kebon Jeruk, Jakarta Barat',
   'Kos putra strategis dekat kampus dan pusat perbelanjaan. WiFi gratis, parkir motor.',
   '081234567001', 'putra', true),

  ('10000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000002',
   'Kos Campur Sejahtera',
   'Jl. Sudirman No. 45, Kelurahan Tanah Abang, Jakarta Pusat',
   'Kos campur dengan fasilitas lengkap. AC, kamar mandi dalam, dapur bersama.',
   '081234567002', 'campur', true),

  -- Kos milik Owner 2 (Siti)
  ('10000000-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000003',
   'Kos Putri Melati Indah',
   'Jl. Anggrek Raya No. 7, Kelurahan Menteng, Jakarta Pusat',
   'Kos khusus putri dengan lingkungan aman dan nyaman. Dekat stasiun MRT.',
   '081234567003', 'putri', true),

  ('10000000-0000-0000-0000-000000000004',
   '00000000-0000-0000-0000-000000000003',
   'Kos Campur Bintang Lima',
   'Jl. Gatot Subroto No. 88, Kelurahan Kuningan, Jakarta Selatan',
   'Kos premium dengan fasilitas bintang lima. Kolam renang, gym, rooftop garden.',
   '081234567004', 'campur', true);

-- =====================================================
-- 3. ROOMS (3-4 kamar per kos)
-- =====================================================
INSERT INTO rooms (id, kost_id, room_number, floor, price_per_month, capacity, status, description) VALUES
  -- Kamar di Kos Putra Maju Jaya (kost 1)
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'A101', 'Lantai 1', 800000, 1, 'terisi', 'Kamar standar dengan kipas angin'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'A102', 'Lantai 1', 800000, 1, 'terisi', 'Kamar standar dengan kipas angin'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'A201', 'Lantai 2', 1000000, 1, 'kosong', 'Kamar deluxe dengan AC'),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'A202', 'Lantai 2', 1000000, 1, 'perbaikan', 'Kamar deluxe sedang renovasi'),

  -- Kamar di Kos Campur Sejahtera (kost 2)
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', 'B101', 'Lantai 1', 1200000, 1, 'terisi', 'Kamar AC kamar mandi dalam'),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000002', 'B102', 'Lantai 1', 1200000, 1, 'kosong', 'Kamar AC kamar mandi dalam'),
  ('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000002', 'B201', 'Lantai 2', 1500000, 1, 'terisi', 'Kamar premium dengan balkon'),

  -- Kamar di Kos Putri Melati Indah (kost 3)
  ('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000003', 'C101', 'Lantai 1', 900000, 1, 'terisi', 'Kamar standar putri'),
  ('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000003', 'C102', 'Lantai 1', 900000, 1, 'kosong', 'Kamar standar putri'),
  ('20000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000003', 'C201', 'Lantai 2', 1100000, 1, 'terisi', 'Kamar AC putri'),
  ('20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000003', 'C202', 'Lantai 2', 1100000, 1, 'terisi', 'Kamar AC putri'),

  -- Kamar di Kos Campur Bintang Lima (kost 4)
  ('20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000004', 'D101', 'Lantai 1', 2500000, 1, 'terisi', 'Suite premium dengan TV'),
  ('20000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000004', 'D102', 'Lantai 1', 2500000, 1, 'kosong', 'Suite premium dengan TV'),
  ('20000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000004', 'D201', 'Lantai 2', 3000000, 1, 'terisi', 'Suite mewah dengan pemandangan kota');

-- =====================================================
-- 4. RESIDENTS (2-3 penghuni per kos)
-- =====================================================
INSERT INTO residents (id, user_id, kost_id, full_name, phone, email, id_card_number, emergency_contact, is_active) VALUES
  -- Penghuni Kos 1 (Putra Maju Jaya)
  ('30000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000004',
   '10000000-0000-0000-0000-000000000001',
   'Ahmad Fauzi', '081111111001', 'ahmad@resident.dev',
   '3171010101900001', 'Pak Hasan / 081111110001', true),

  ('30000000-0000-0000-0000-000000000002',
   NULL,
   '10000000-0000-0000-0000-000000000001',
   'Rizky Pratama', '081111111002', 'rizky@email.com',
   '3171010101900002', 'Bu Ani / 081111110002', true),

  -- Penghuni Kos 2 (Campur Sejahtera)
  ('30000000-0000-0000-0000-000000000003',
   NULL,
   '10000000-0000-0000-0000-000000000002',
   'Bintang Nugraha', '081111111003', 'bintang@email.com',
   '3171010101900003', 'Pak Dodi / 081111110003', true),

  ('30000000-0000-0000-0000-000000000004',
   NULL,
   '10000000-0000-0000-0000-000000000002',
   'Citra Puspita', '081111111004', 'citra@email.com',
   '3171010101900004', 'Bu Rita / 081111110004', true),

  -- Penghuni Kos 3 (Putri Melati Indah)
  ('30000000-0000-0000-0000-000000000005',
   '00000000-0000-0000-0000-000000000005',
   '10000000-0000-0000-0000-000000000003',
   'Dewi Lestari', '081111111005', 'dewi@resident.dev',
   '3171010101900005', 'Bu Sari / 081111110005', true),

  ('30000000-0000-0000-0000-000000000006',
   NULL,
   '10000000-0000-0000-0000-000000000003',
   'Fitri Handayani', '081111111006', 'fitri@email.com',
   '3171010101900006', 'Pak Joko / 081111110006', true),

  ('30000000-0000-0000-0000-000000000007',
   NULL,
   '10000000-0000-0000-0000-000000000003',
   'Gita Permata', '081111111007', 'gita@email.com',
   '3171010101900007', 'Bu Wati / 081111110007', true),

  -- Penghuni Kos 4 (Bintang Lima)
  ('30000000-0000-0000-0000-000000000008',
   NULL,
   '10000000-0000-0000-0000-000000000004',
   'Hendra Kusuma', '081111111008', 'hendra@email.com',
   '3171010101900008', 'Pak Agus / 081111110008', true),

  ('30000000-0000-0000-0000-000000000009',
   NULL,
   '10000000-0000-0000-0000-000000000004',
   'Indah Suryani', '081111111009', 'indah@email.com',
   '3171010101900009', 'Bu Tini / 081111110009', true);

-- =====================================================
-- 5. OCCUPANCY CONTRACTS
-- =====================================================
INSERT INTO occupancy_contracts (id, resident_id, room_id, kost_id, start_date, end_date, status, monthly_rent, notes) VALUES
  -- Kontrak penghuni kos 1
  ('40000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001',
   '20000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   '2026-01-01', NULL, 'aktif', 800000, 'Kontrak bulanan perpanjang otomatis'),

  ('40000000-0000-0000-0000-000000000002',
   '30000000-0000-0000-0000-000000000002',
   '20000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000001',
   '2026-03-01', NULL, 'aktif', 800000, NULL),

  -- Kontrak penghuni kos 2
  ('40000000-0000-0000-0000-000000000003',
   '30000000-0000-0000-0000-000000000003',
   '20000000-0000-0000-0000-000000000005',
   '10000000-0000-0000-0000-000000000002',
   '2026-02-01', NULL, 'aktif', 1200000, NULL),

  ('40000000-0000-0000-0000-000000000004',
   '30000000-0000-0000-0000-000000000004',
   '20000000-0000-0000-0000-000000000007',
   '10000000-0000-0000-0000-000000000002',
   '2026-04-01', NULL, 'aktif', 1500000, 'Sewa kamar premium'),

  -- Kontrak penghuni kos 3
  ('40000000-0000-0000-0000-000000000005',
   '30000000-0000-0000-0000-000000000005',
   '20000000-0000-0000-0000-000000000008',
   '10000000-0000-0000-0000-000000000003',
   '2026-01-01', NULL, 'aktif', 900000, NULL),

  ('40000000-0000-0000-0000-000000000006',
   '30000000-0000-0000-0000-000000000006',
   '20000000-0000-0000-0000-000000000010',
   '10000000-0000-0000-0000-000000000003',
   '2026-05-01', NULL, 'aktif', 1100000, NULL),

  ('40000000-0000-0000-0000-000000000007',
   '30000000-0000-0000-0000-000000000007',
   '20000000-0000-0000-0000-000000000011',
   '10000000-0000-0000-0000-000000000003',
   '2026-06-01', NULL, 'aktif', 1100000, NULL),

  -- Kontrak penghuni kos 4
  ('40000000-0000-0000-0000-000000000008',
   '30000000-0000-0000-0000-000000000008',
   '20000000-0000-0000-0000-000000000012',
   '10000000-0000-0000-0000-000000000004',
   '2026-03-01', NULL, 'aktif', 2500000, 'Termasuk breakfast'),

  ('40000000-0000-0000-0000-000000000009',
   '30000000-0000-0000-0000-000000000009',
   '20000000-0000-0000-0000-000000000014',
   '10000000-0000-0000-0000-000000000004',
   '2026-04-01', NULL, 'aktif', 3000000, 'Kamar corner suite');

-- =====================================================
-- 6. FACILITIES
-- =====================================================
INSERT INTO facilities (id, kost_id, room_id, name, category, condition, description, last_checked) VALUES
  -- Fasilitas Kos 1
  ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', NULL, 'WiFi Indihome 100Mbps', 'umum', 'baik', 'Router berada di lobby lantai 1', '2026-10-01'),
  ('50000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', NULL, 'Parkir Motor', 'parkir', 'baik', 'Kapasitas 20 motor', '2026-10-01'),
  ('50000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', NULL, 'CCTV Lobby', 'keamanan', 'baik', '4 unit CCTV di area lobby dan lorong', '2026-09-15'),
  ('50000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004', 'AC Daikin 1PK', 'kamar', 'rusak_berat', 'AC kamar A202 tidak dingin, perlu penggantian kompresor', '2026-10-15'),

  -- Fasilitas Kos 2
  ('50000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', NULL, 'Dapur Bersama', 'umum', 'baik', 'Dilengkapi kompor, kulkas, dan peralatan masak', '2026-10-01'),
  ('50000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000002', NULL, 'WiFi Biznet', 'umum', 'rusak_ringan', 'Kadang putus, sudah lapor ke provider', '2026-10-20'),

  -- Fasilitas Kos 3
  ('50000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000003', NULL, 'Jemuran Bersama', 'umum', 'baik', 'Area jemuran di rooftop', '2026-10-01'),
  ('50000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000003', NULL, 'Satpam 24 Jam', 'keamanan', 'baik', '2 shift jaga, diprioritaskan keamanan putri', '2026-10-01'),

  -- Fasilitas Kos 4
  ('50000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000004', NULL, 'Kolam Renang', 'umum', 'baik', 'Ukuran 10x5m, buka 06.00-21.00', '2026-10-15'),
  ('50000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000004', NULL, 'Gym & Fitness Center', 'umum', 'baik', 'Peralatan gym lengkap, buka 05.00-22.00', '2026-10-15');

-- =====================================================
-- 7. BILLS (2-3 tagihan per penghuni)
-- =====================================================
INSERT INTO bills (id, resident_id, kost_id, contract_id, period_month, due_date, total_amount, paid_amount, status, notes) VALUES
  -- Tagihan Ahmad Fauzi (res 1, kos 1)
  ('60000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   '40000000-0000-0000-0000-000000000001',
   '2026-08', '2026-08-10', 850000, 850000, 'lunas', NULL),

  ('60000000-0000-0000-0000-000000000002',
   '30000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   '40000000-0000-0000-0000-000000000001',
   '2026-09', '2026-09-10', 850000, 850000, 'lunas', NULL),

  ('60000000-0000-0000-0000-000000000003',
   '30000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   '40000000-0000-0000-0000-000000000001',
   '2026-10', '2026-10-10', 850000, 400000, 'sebagian', 'Bayar sebagian dulu'),

  -- Tagihan Rizky Pratama (res 2, kos 1)
  ('60000000-0000-0000-0000-000000000004',
   '30000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000001',
   '40000000-0000-0000-0000-000000000002',
   '2026-09', '2026-09-10', 850000, 850000, 'lunas', NULL),

  ('60000000-0000-0000-0000-000000000005',
   '30000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000001',
   '40000000-0000-0000-0000-000000000002',
   '2026-10', '2026-10-10', 850000, 0, 'terlambat', 'Belum bayar bulan Oktober'),

  -- Tagihan Bintang Nugraha (res 3, kos 2)
  ('60000000-0000-0000-0000-000000000006',
   '30000000-0000-0000-0000-000000000003',
   '10000000-0000-0000-0000-000000000002',
   '40000000-0000-0000-0000-000000000003',
   '2026-09', '2026-09-05', 1250000, 1250000, 'lunas', NULL),

  ('60000000-0000-0000-0000-000000000007',
   '30000000-0000-0000-0000-000000000003',
   '10000000-0000-0000-0000-000000000002',
   '40000000-0000-0000-0000-000000000003',
   '2026-10', '2026-10-05', 1250000, 1250000, 'lunas', NULL),

  -- Tagihan Citra Puspita (res 4, kos 2)
  ('60000000-0000-0000-0000-000000000008',
   '30000000-0000-0000-0000-000000000004',
   '10000000-0000-0000-0000-000000000002',
   '40000000-0000-0000-0000-000000000004',
   '2026-10', '2026-10-05', 1550000, 0, 'belum_bayar', NULL),

  -- Tagihan Dewi Lestari (res 5, kos 3)
  ('60000000-0000-0000-0000-000000000009',
   '30000000-0000-0000-0000-000000000005',
   '10000000-0000-0000-0000-000000000003',
   '40000000-0000-0000-0000-000000000005',
   '2026-08', '2026-08-05', 950000, 950000, 'lunas', NULL),

  ('60000000-0000-0000-0000-000000000010',
   '30000000-0000-0000-0000-000000000005',
   '10000000-0000-0000-0000-000000000003',
   '40000000-0000-0000-0000-000000000005',
   '2026-09', '2026-09-05', 950000, 950000, 'lunas', NULL),

  ('60000000-0000-0000-0000-000000000011',
   '30000000-0000-0000-0000-000000000005',
   '10000000-0000-0000-0000-000000000003',
   '40000000-0000-0000-0000-000000000005',
   '2026-10', '2026-10-05', 950000, 0, 'terlambat', NULL),

  -- Tagihan Hendra Kusuma (res 8, kos 4)
  ('60000000-0000-0000-0000-000000000012',
   '30000000-0000-0000-0000-000000000008',
   '10000000-0000-0000-0000-000000000004',
   '40000000-0000-0000-0000-000000000008',
   '2026-09', '2026-09-01', 2600000, 2600000, 'lunas', NULL),

  ('60000000-0000-0000-0000-000000000013',
   '30000000-0000-0000-0000-000000000008',
   '10000000-0000-0000-0000-000000000004',
   '40000000-0000-0000-0000-000000000008',
   '2026-10', '2026-10-01', 2600000, 0, 'terlambat', 'Menunggu transfer');

-- =====================================================
-- 8. BILL DETAILS
-- =====================================================
INSERT INTO bill_details (bill_id, item_name, description, amount) VALUES
  -- Detail tagihan 1 (Ahmad Ags)
  ('60000000-0000-0000-0000-000000000001', 'sewa', 'Sewa kamar A101 bulan Agustus 2026', 800000),
  ('60000000-0000-0000-0000-000000000001', 'listrik', 'Listrik bulan Agustus', 50000),

  -- Detail tagihan 2 (Ahmad Sep)
  ('60000000-0000-0000-0000-000000000002', 'sewa', 'Sewa kamar A101 bulan September 2026', 800000),
  ('60000000-0000-0000-0000-000000000002', 'listrik', 'Listrik bulan September', 50000),

  -- Detail tagihan 3 (Ahmad Okt, sebagian)
  ('60000000-0000-0000-0000-000000000003', 'sewa', 'Sewa kamar A101 bulan Oktober 2026', 800000),
  ('60000000-0000-0000-0000-000000000003', 'listrik', 'Listrik bulan Oktober', 50000),

  -- Detail tagihan 4 (Rizky Sep)
  ('60000000-0000-0000-0000-000000000004', 'sewa', 'Sewa kamar A102 bulan September 2026', 800000),
  ('60000000-0000-0000-0000-000000000004', 'listrik', 'Listrik bulan September', 50000),

  -- Detail tagihan 5 (Rizky Okt, terlambat)
  ('60000000-0000-0000-0000-000000000005', 'sewa', 'Sewa kamar A102 bulan Oktober 2026', 800000),
  ('60000000-0000-0000-0000-000000000005', 'listrik', 'Listrik bulan Oktober', 50000),

  -- Detail tagihan 6 (Bintang Sep)
  ('60000000-0000-0000-0000-000000000006', 'sewa', 'Sewa kamar B101 bulan September 2026', 1200000),
  ('60000000-0000-0000-0000-000000000006', 'air', 'Iuran air bersama September', 50000),

  -- Detail tagihan 7 (Bintang Okt)
  ('60000000-0000-0000-0000-000000000007', 'sewa', 'Sewa kamar B101 bulan Oktober 2026', 1200000),
  ('60000000-0000-0000-0000-000000000007', 'air', 'Iuran air bersama Oktober', 50000),

  -- Detail tagihan 8 (Citra Okt)
  ('60000000-0000-0000-0000-000000000008', 'sewa', 'Sewa kamar B201 bulan Oktober 2026', 1500000),
  ('60000000-0000-0000-0000-000000000008', 'listrik', 'Listrik Oktober', 50000),

  -- Detail tagihan 9 (Dewi Ags)
  ('60000000-0000-0000-0000-000000000009', 'sewa', 'Sewa kamar C101 bulan Agustus 2026', 900000),
  ('60000000-0000-0000-0000-000000000009', 'kebersihan', 'Iuran kebersihan Agustus', 50000),

  -- Detail tagihan 10 (Dewi Sep)
  ('60000000-0000-0000-0000-000000000010', 'sewa', 'Sewa kamar C101 bulan September 2026', 900000),
  ('60000000-0000-0000-0000-000000000010', 'kebersihan', 'Iuran kebersihan September', 50000),

  -- Detail tagihan 11 (Dewi Okt, terlambat)
  ('60000000-0000-0000-0000-000000000011', 'sewa', 'Sewa kamar C101 bulan Oktober 2026', 900000),
  ('60000000-0000-0000-0000-000000000011', 'kebersihan', 'Iuran kebersihan Oktober', 50000),

  -- Detail tagihan 12 (Hendra Sep)
  ('60000000-0000-0000-0000-000000000012', 'sewa', 'Sewa kamar D101 bulan September 2026', 2500000),
  ('60000000-0000-0000-0000-000000000012', 'layanan', 'Breakfast service September', 100000),

  -- Detail tagihan 13 (Hendra Okt)
  ('60000000-0000-0000-0000-000000000013', 'sewa', 'Sewa kamar D101 bulan Oktober 2026', 2500000),
  ('60000000-0000-0000-0000-000000000013', 'layanan', 'Breakfast service Oktober', 100000);

-- =====================================================
-- 9. PAYMENTS
-- =====================================================
INSERT INTO payments (id, bill_id, resident_id, payment_date, amount, method, reference_number, notes, is_cancelled) VALUES
  -- Pembayaran Ahmad Agustus (lunas)
  ('70000000-0000-0000-0000-000000000001',
   '60000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001',
   '2026-08-05', 850000, 'transfer', 'TRF-202608-001', 'Transfer BCA', false),

  -- Pembayaran Ahmad September (lunas)
  ('70000000-0000-0000-0000-000000000002',
   '60000000-0000-0000-0000-000000000002',
   '30000000-0000-0000-0000-000000000001',
   '2026-09-08', 850000, 'transfer', 'TRF-202609-001', 'Transfer BCA', false),

  -- Pembayaran Ahmad Oktober (sebagian)
  ('70000000-0000-0000-0000-000000000003',
   '60000000-0000-0000-0000-000000000003',
   '30000000-0000-0000-0000-000000000001',
   '2026-10-10', 400000, 'tunai', NULL, 'Bayar sebagian dulu', false),

  -- Pembayaran Rizky September (lunas)
  ('70000000-0000-0000-0000-000000000004',
   '60000000-0000-0000-0000-000000000004',
   '30000000-0000-0000-0000-000000000002',
   '2026-09-09', 850000, 'qris', 'QRIS-202609-001', 'Via QRIS', false),

  -- Pembayaran Bintang September (lunas)
  ('70000000-0000-0000-0000-000000000005',
   '60000000-0000-0000-0000-000000000006',
   '30000000-0000-0000-0000-000000000003',
   '2026-09-03', 1250000, 'transfer', 'TRF-202609-002', 'Transfer Mandiri', false),

  -- Pembayaran Bintang Oktober (lunas)
  ('70000000-0000-0000-0000-000000000006',
   '60000000-0000-0000-0000-000000000007',
   '30000000-0000-0000-0000-000000000003',
   '2026-10-04', 1250000, 'transfer', 'TRF-202610-001', 'Transfer Mandiri', false),

  -- Pembayaran Dewi Agustus (lunas)
  ('70000000-0000-0000-0000-000000000007',
   '60000000-0000-0000-0000-000000000009',
   '30000000-0000-0000-0000-000000000005',
   '2026-08-03', 950000, 'tunai', NULL, 'Bayar tunai langsung', false),

  -- Pembayaran Dewi September (lunas)
  ('70000000-0000-0000-0000-000000000008',
   '60000000-0000-0000-0000-000000000010',
   '30000000-0000-0000-0000-000000000005',
   '2026-09-04', 950000, 'tunai', NULL, 'Bayar tunai langsung', false),

  -- Pembayaran Hendra September (lunas)
  ('70000000-0000-0000-0000-000000000009',
   '60000000-0000-0000-0000-000000000012',
   '30000000-0000-0000-0000-000000000008',
   '2026-09-01', 2600000, 'transfer', 'TRF-202609-003', 'Transfer BNI', false);

-- =====================================================
-- 10. COMPLAINTS
-- =====================================================
INSERT INTO complaints (id, resident_id, kost_id, facility_id, category, description, status, submitted_at) VALUES
  -- Keluhan di Kos 1
  ('80000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   NULL,
   'kebersihan', 'Kamar mandi lantai 1 kurang bersih, bau tidak sedap', 'selesai', '2026-09-15'),

  ('80000000-0000-0000-0000-000000000002',
   '30000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000001',
   '50000000-0000-0000-0000-000000000001',
   'fasilitas', 'WiFi sering putus malam hari di kamar A102', 'diproses', '2026-10-20'),

  -- Keluhan di Kos 2
  ('80000000-0000-0000-0000-000000000003',
   '30000000-0000-0000-0000-000000000003',
   '10000000-0000-0000-0000-000000000002',
   '50000000-0000-0000-0000-000000000006',
   'fasilitas', 'WiFi Biznet sering disconnect, tidak bisa kerja dari rumah', 'diproses', '2026-10-22'),

  -- Keluhan di Kos 3
  ('80000000-0000-0000-0000-000000000004',
   '30000000-0000-0000-0000-000000000005',
   '10000000-0000-0000-0000-000000000003',
   NULL,
   'kebisingan', 'Tetangga kamar C102 sering membuat kebisingan larut malam', 'baru', '2026-10-25'),

  ('80000000-0000-0000-0000-000000000005',
   '30000000-0000-0000-0000-000000000006',
   '10000000-0000-0000-0000-000000000003',
   '50000000-0000-0000-0000-000000000007',
   'fasilitas', 'Jemuran lantai atas banyak yang rusak, kawat putus', 'baru', '2026-10-26');

-- =====================================================
-- 11. MAINTENANCE RECORDS
-- =====================================================
INSERT INTO maintenance_records (complaint_id, facility_id, kost_id, action_taken, action_date, technician, cost, notes) VALUES
  -- Perbaikan dari keluhan kebersihan kos 1
  ('80000000-0000-0000-0000-000000000001',
   '50000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000001',
   'Membersihkan kamar mandi lantai 1, menyiram dengan cairan desinfektan, memasang pengharum ruangan',
   '2026-09-16', 'Petugas Kebersihan Internal', 50000, 'Dijadwalkan pembersihan rutin 2x seminggu');

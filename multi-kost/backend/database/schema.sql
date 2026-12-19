-- =====================================================
-- Multi-Kost Database Schema
-- =====================================================

-- Aktifkan ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- Tabel users (semua pengguna: owner, resident, super_admin)
-- =====================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'owner' CHECK (role IN ('super_admin', 'owner', 'resident')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Tabel kost_properties (data bangunan kos)
-- =====================================================
CREATE TABLE kost_properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  description TEXT,
  phone VARCHAR(20),
  type VARCHAR(10) NOT NULL DEFAULT 'campur' CHECK (type IN ('putra', 'putri', 'campur')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_kost_owner ON kost_properties(owner_id);

-- =====================================================
-- Tabel rooms (kamar dalam kos)
-- =====================================================
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kost_id UUID NOT NULL REFERENCES kost_properties(id) ON DELETE RESTRICT,
  room_number VARCHAR(50) NOT NULL,
  floor VARCHAR(20),
  price_per_month DECIMAL(12,2) NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(20) NOT NULL DEFAULT 'kosong' CHECK (status IN ('kosong', 'terisi', 'perbaikan')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(kost_id, room_number)
);
CREATE INDEX idx_rooms_kost ON rooms(kost_id);
CREATE INDEX idx_rooms_status ON rooms(status);

-- =====================================================
-- Tabel residents (data penghuni)
-- =====================================================
CREATE TABLE residents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  kost_id UUID NOT NULL REFERENCES kost_properties(id) ON DELETE RESTRICT,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  id_card_number VARCHAR(50),
  emergency_contact VARCHAR(255),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_residents_kost ON residents(kost_id);
CREATE INDEX idx_residents_user ON residents(user_id);

-- =====================================================
-- Tabel occupancy_contracts (kontrak hunian)
-- =====================================================
CREATE TABLE occupancy_contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resident_id UUID NOT NULL REFERENCES residents(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  kost_id UUID NOT NULL REFERENCES kost_properties(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'selesai', 'dibatalkan')),
  monthly_rent DECIMAL(12,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_contracts_resident ON occupancy_contracts(resident_id);
CREATE INDEX idx_contracts_room ON occupancy_contracts(room_id);
CREATE INDEX idx_contracts_kost ON occupancy_contracts(kost_id);

-- =====================================================
-- Tabel facilities (fasilitas kos/kamar)
-- =====================================================
CREATE TABLE facilities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kost_id UUID NOT NULL REFERENCES kost_properties(id) ON DELETE RESTRICT,
  room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(20) NOT NULL DEFAULT 'umum' CHECK (category IN ('umum', 'kamar', 'keamanan', 'parkir', 'lain')),
  condition VARCHAR(20) NOT NULL DEFAULT 'baik' CHECK (condition IN ('baik', 'rusak_ringan', 'rusak_berat')),
  description TEXT,
  last_checked DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_facilities_kost ON facilities(kost_id);

-- =====================================================
-- Tabel bills (tagihan penghuni)
-- =====================================================
CREATE TABLE bills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resident_id UUID NOT NULL REFERENCES residents(id) ON DELETE RESTRICT,
  kost_id UUID NOT NULL REFERENCES kost_properties(id) ON DELETE RESTRICT,
  contract_id UUID REFERENCES occupancy_contracts(id) ON DELETE SET NULL,
  period_month VARCHAR(7) NOT NULL,
  due_date DATE NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'belum_bayar' CHECK (status IN ('belum_bayar', 'sebagian', 'lunas', 'terlambat')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_bills_resident ON bills(resident_id);
CREATE INDEX idx_bills_kost ON bills(kost_id);
CREATE INDEX idx_bills_period ON bills(period_month);
CREATE INDEX idx_bills_status ON bills(status);

-- =====================================================
-- Tabel bill_details (rincian item tagihan)
-- =====================================================
CREATE TABLE bill_details (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  item_name VARCHAR(100) NOT NULL,
  description TEXT,
  amount DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_bill_details_bill ON bill_details(bill_id);

-- =====================================================
-- Tabel payments (pembayaran)
-- =====================================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE RESTRICT,
  resident_id UUID NOT NULL REFERENCES residents(id) ON DELETE RESTRICT,
  payment_date DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method VARCHAR(20) NOT NULL DEFAULT 'tunai' CHECK (method IN ('tunai', 'transfer', 'qris', 'lain')),
  reference_number VARCHAR(100),
  notes TEXT,
  is_cancelled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_payments_bill ON payments(bill_id);
CREATE INDEX idx_payments_resident ON payments(resident_id);

-- =====================================================
-- Tabel complaints (keluhan penghuni)
-- =====================================================
CREATE TABLE complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resident_id UUID NOT NULL REFERENCES residents(id) ON DELETE RESTRICT,
  kost_id UUID NOT NULL REFERENCES kost_properties(id) ON DELETE RESTRICT,
  facility_id UUID REFERENCES facilities(id) ON DELETE SET NULL,
  category VARCHAR(20) NOT NULL DEFAULT 'lain' CHECK (category IN ('fasilitas', 'kebersihan', 'keamanan', 'kebisingan', 'lain')),
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'baru' CHECK (status IN ('baru', 'diproses', 'selesai', 'ditolak')),
  submitted_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_complaints_kost ON complaints(kost_id);
CREATE INDEX idx_complaints_resident ON complaints(resident_id);

-- =====================================================
-- Tabel maintenance_records (catatan perbaikan)
-- =====================================================
CREATE TABLE maintenance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID REFERENCES complaints(id) ON DELETE SET NULL,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE RESTRICT,
  kost_id UUID NOT NULL REFERENCES kost_properties(id) ON DELETE RESTRICT,
  action_taken TEXT NOT NULL,
  action_date DATE NOT NULL,
  technician VARCHAR(255),
  cost DECIMAL(12,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_maintenance_kost ON maintenance_records(kost_id);
CREATE INDEX idx_maintenance_facility ON maintenance_records(facility_id);

-- =====================================================
-- Fungsi update timestamp otomatis
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger update_at untuk semua tabel relevan
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_kost_updated BEFORE UPDATE ON kost_properties FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_rooms_updated BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_residents_updated BEFORE UPDATE ON residents FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_contracts_updated BEFORE UPDATE ON occupancy_contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_facilities_updated BEFORE UPDATE ON facilities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_bills_updated BEFORE UPDATE ON bills FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_payments_updated BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_complaints_updated BEFORE UPDATE ON complaints FOR EACH ROW EXECUTE FUNCTION update_updated_at();

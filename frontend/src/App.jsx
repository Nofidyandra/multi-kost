import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import PortalLayout from './components/layout/PortalLayout';
import LoadingSpinner from './components/ui/LoadingSpinner';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Owner Pages
import DashboardPage from './pages/dashboard/DashboardPage';
import KostListPage from './pages/kost/KostListPage';
import KostFormPage from './pages/kost/KostFormPage';
import KostDetailPage from './pages/kost/KostDetailPage';

import KamarListPage from './pages/kamar/KamarListPage';
import KamarFormPage from './pages/kamar/KamarFormPage';

import PenghuniListPage from './pages/penghuni/PenghuniListPage';
import PenghuniFormPage from './pages/penghuni/PenghuniFormPage';
import PenghuniDetailPage from './pages/penghuni/PenghuniDetailPage';

import TagihanListPage from './pages/tagihan/TagihanListPage';
import TagihanFormPage from './pages/tagihan/TagihanFormPage';
import TagihanDetailPage from './pages/tagihan/TagihanDetailPage';

import PembayaranListPage from './pages/pembayaran/PembayaranListPage';
import PembayaranDetailPage from './pages/pembayaran/PembayaranDetailPage';

import FasilitasListPage from './pages/fasilitas/FasilitasListPage';
import FasilitasFormPage from './pages/fasilitas/FasilitasFormPage';

import KeluhanListPage from './pages/keluhan/KeluhanListPage';
import KeluhanDetailPage from './pages/keluhan/KeluhanDetailPage';

import LaporanPage from './pages/laporan/LaporanPage';
import PengaturanPage from './pages/pengaturan/PengaturanPage';

// Resident Portal Pages
import PortalDashboardPage from './pages/portal/PortalDashboardPage';
import PortalTagihanPage from './pages/portal/PortalTagihanPage';
import PortalKeluhanPage from './pages/portal/PortalKeluhanPage';

// Guard component untuk rute yang membutuhkan login & otorisasi role
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Arahkan ke dashboard yang sesuai peran
    if (user.role === 'resident') {
      return <Navigate to="/portal/dashboard" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Owner & Super Admin Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={['owner', 'super_admin']}>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />

            {/* Kost Properties */}
            <Route path="kos" element={<KostListPage />} />
            <Route path="kos/tambah" element={<KostFormPage />} />
            <Route path="kos/:id" element={<KostDetailPage />} />
            <Route path="kos/:id/edit" element={<KostFormPage />} />

            {/* Kamar (Rooms) */}
            <Route path="kamar" element={<KamarListPage />} />
            <Route path="kamar/tambah" element={<KamarFormPage />} />
            <Route path="kamar/:id/edit" element={<KamarFormPage />} />

            {/* Penghuni (Residents) */}
            <Route path="penghuni" element={<PenghuniListPage />} />
            <Route path="penghuni/tambah" element={<PenghuniFormPage />} />
            <Route path="penghuni/:id" element={<PenghuniDetailPage />} />

            {/* Tagihan (Bills) */}
            <Route path="tagihan" element={<TagihanListPage />} />
            <Route path="tagihan/buat" element={<TagihanFormPage />} />
            <Route path="tagihan/:id" element={<TagihanDetailPage />} />

            {/* Pembayaran (Payments) */}
            <Route path="pembayaran" element={<PembayaranListPage />} />
            <Route path="pembayaran/:id" element={<PembayaranDetailPage />} />

            {/* Fasilitas (Facilities) */}
            <Route path="fasilitas" element={<FasilitasListPage />} />
            <Route path="fasilitas/tambah" element={<FasilitasFormPage />} />
            <Route path="fasilitas/:id/edit" element={<FasilitasFormPage />} />

            {/* Keluhan & Perbaikan (Complaints & Maintenance) */}
            <Route path="keluhan" element={<KeluhanListPage />} />
            <Route path="keluhan/:id" element={<KeluhanDetailPage />} />

            {/* Laporan & Pengaturan */}
            <Route path="laporan" element={<LaporanPage />} />
            <Route path="pengaturan" element={<PengaturanPage />} />
          </Route>

          {/* Portal Penghuni (Resident Routes) */}
          <Route
            path="/portal"
            element={
              <ProtectedRoute allowedRoles={['resident']}>
                <PortalLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/portal/dashboard" replace />} />
            <Route path="dashboard" element={<PortalDashboardPage />} />
            <Route path="tagihan" element={<PortalTagihanPage />} />
            <Route path="keluhan" element={<PortalKeluhanPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  DoorOpen,
  Receipt,
  AlertCircle,
  Phone,
  Calendar,
  CreditCard,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';
import { getPortalDashboard } from '../../api/portal';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatRupiah, formatDate } from '../../utils/format';

const PortalDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPortalData();
  }, []);

  const fetchPortalData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getPortalDashboard();
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat portal penghuni.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">
        <p className="font-semibold">Portal Penghuni</p>
        <p className="text-sm mt-1">{error || 'Data akun penghuni belum terhubung dengan unit kamar kos.'}</p>
      </div>
    );
  }

  const { resident, occupancy = {}, financials = {}, recentComplaints = [] } = data;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 sm:p-8 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
            Portal Penghuni Kos
          </span>
          <h1 className="text-2xl font-bold mt-1">Halo, {resident?.full_name}!</h1>
          <p className="text-slate-300 text-sm mt-1">
            Selamat datang di hunian {occupancy.kostName} (Kamar {occupancy.roomNumber || '-'})
          </p>
        </div>

        <Link to="/portal/keluhan">
          <Button variant="primary" icon={<PlusCircle size={16} />}>
            Laporkan Keluhan Fasilitas
          </Button>
        </Link>
      </div>

      {/* Grid Informasi Hunian & Tagihan Aktif */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Info Kamar */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-teal-600 font-bold text-sm">
            <DoorOpen size={18} />
            <span>Unit Hunian Anda</span>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">
              Kamar {occupancy.roomNumber || '-'}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {occupancy.kostName} • Lantai {occupancy.floor || '1'}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{occupancy.kostAddress}</div>
          </div>
          <div className="pt-3 border-t border-gray-100 text-xs text-gray-600 space-y-1">
            <div>Sewa Bulanan: <span className="font-semibold text-teal-700">{formatRupiah(occupancy.monthlyRent)}</span></div>
            <div>Mulai Sewa: {formatDate(occupancy.startDate)}</div>
          </div>
        </div>

        {/* Status Tagihan Berjalan */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
            <Receipt size={18} />
            <span>Tagihan Menunggu Pembayaran</span>
          </div>
          <div>
            <div className="text-2xl font-bold text-rose-600">
              {formatRupiah(financials.totalDue || 0)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {financials.unpaidCount || 0} tagihan belum lunas
            </div>
          </div>
          <div className="pt-3 border-t border-gray-100">
            <Link to="/portal/tagihan" className="text-xs text-teal-600 font-semibold hover:underline flex items-center gap-1">
              Buka Rincian Tagihan <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Kontak Pengelola Kos */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm">
            <Phone size={18} />
            <span>Pengelola Kos</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-900">{occupancy.kostName}</div>
            <div className="text-xs text-gray-600 mt-1">
              {occupancy.kostPhone ? `WhatsApp: ${occupancy.kostPhone}` : 'Hubungi pemilik untuk bantuan'}
            </div>
          </div>
          <p className="text-xs text-gray-400 pt-3 border-t border-gray-100 leading-relaxed">
            Jika terjadi kendala fasilitas air, listrik, atau fasilitas kamar, laporkan via menu Keluhan.
          </p>
        </div>
      </div>

      {/* Tagihan yang Belum Lunas */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-base font-bold text-gray-900">Tagihan Menunggu Pembayaran</h2>
          <Link to="/portal/tagihan" className="text-xs text-teal-600 hover:underline">
            Semua Tagihan
          </Link>
        </div>

        {financials.unpaidBills && financials.unpaidBills.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {financials.unpaidBills.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-gray-900 text-sm">Periode {b.period_month}</div>
                  <div className="text-xs text-gray-500">Jatuh tempo: {formatDate(b.due_date)}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-rose-600 text-sm font-mono">
                    {formatRupiah(b.remaining_amount)}
                  </div>
                  <Badge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-teal-700 bg-teal-50/50 rounded-lg">
            Semua tagihan Anda telah lunas. Terima kasih atas ketepatan pembayarannya!
          </div>
        )}
      </div>

      {/* Keluhan Fasilitas Terbaru */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-base font-bold text-gray-900">Status Keluhan Fasilitas Anda</h2>
          <Link to="/portal/keluhan" className="text-xs text-teal-600 hover:underline">
            Kelola Keluhan
          </Link>
        </div>

        {recentComplaints.length > 0 ? (
          <div className="space-y-3">
            {recentComplaints.map((c) => (
              <div key={c.id} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-gray-900 uppercase">[{c.category}]</span>{' '}
                  <span className="text-gray-700">{c.description}</span>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    Dilaporkan: {formatDate(c.submitted_at || c.created_at)}
                  </div>
                </div>
                <Badge status={c.status} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-gray-400">
            Tidak ada laporan keluhan aktif saat ini.
          </div>
        )}
      </div>
    </div>
  );
};

export default PortalDashboardPage;

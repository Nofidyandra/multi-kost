import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  DoorOpen,
  Users,
  Receipt,
  AlertCircle,
  TrendingUp,
  CreditCard,
  PlusCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getDashboard } from '../../api/reports';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatRupiah, formatDate } from '../../utils/format';

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getDashboard();
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat data dashboard.');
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

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700">
        <p className="font-semibold">Terjadi Kesalahan</p>
        <p className="text-sm mt-1">{error}</p>
        <Button variant="secondary" size="sm" onClick={fetchDashboardData} className="mt-3">
          Coba Lagi
        </Button>
      </div>
    );
  }

  const {
    totalKost = 0,
    rooms = { total: 0, vacant: 0, occupied: 0, repair: 0 },
    activeResidents = 0,
    financials = { billedThisMonth: 0, paidThisMonth: 0, arrearsThisMonth: 0, allTimeArrears: 0 },
    activeComplaints = 0,
    revenueChart = [],
    upcomingBills = [],
    recentPayments = [],
  } = data || {};

  return (
    <div className="space-y-6">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Operasional</h1>
          <p className="text-sm text-gray-500 mt-1">
            Ringkasan performa kos, hunian, dan arus kas berjalan
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/tagihan/buat">
            <Button variant="primary" size="sm" icon={<Receipt size={16} />}>
              Buat Tagihan
            </Button>
          </Link>
          <Link to="/kamar/tambah">
            <Button variant="secondary" size="sm" icon={<PlusCircle size={16} />}>
              Tambah Kamar
            </Button>
          </Link>
        </div>
      </div>

      {/* Grid Statistik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Properti Kos"
          value={totalKost}
          subtitle="Bangunan kos aktif"
          icon={<Building2 size={24} className="text-blue-600" />}
          color="blue"
        />
        <StatCard
          title="Okupansi Kamar"
          value={`${rooms.occupied} / ${rooms.total}`}
          subtitle={`${rooms.vacant} kosong, ${rooms.repair} perbaikan`}
          icon={<DoorOpen size={24} className="text-emerald-600" />}
          color="green"
        />
        <StatCard
          title="Penghuni Aktif"
          value={activeResidents}
          subtitle="Penyewa berkontrak aktif"
          icon={<Users size={24} className="text-indigo-600" />}
          color="indigo"
        />
        <StatCard
          title="Keluhan Aktif"
          value={activeComplaints}
          subtitle="Menunggu & diproses"
          icon={<AlertCircle size={24} className="text-amber-600" />}
          color="amber"
        />
      </div>

      {/* Ringkasan Finansial Periode Berjalan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Total Tagihan Bulan Ini
          </span>
          <div className="text-2xl font-bold text-gray-900 mt-2">
            {formatRupiah(financials.billedThisMonth)}
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Target penerimaan sewa & utilitas
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <span className="text-xs font-semibold text-teal-600 uppercase tracking-wider">
            Pembayaran Diterima (Bulan Ini)
          </span>
          <div className="text-2xl font-bold text-teal-600 mt-2">
            {formatRupiah(financials.paidThisMonth)}
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Sudah masuk catatan kas
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
            Total Seluruh Tunggakan
          </span>
          <div className="text-2xl font-bold text-rose-600 mt-2">
            {formatRupiah(financials.allTimeArrears)}
          </div>
          <div className="mt-2 text-xs text-rose-500 font-medium">
            Perlu ditindaklanjuti ke penghuni
          </div>
        </div>
      </div>

      {/* Bagian Grafik Pendapatan & Aktivitas Pembayaran */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grafik Pendapatan 6 Bulan */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Arus Pendapatan Bulanan</h2>
              <p className="text-xs text-gray-500">Total pembayaran sah yang tercatat dalam 6 bulan terakhir</p>
            </div>
            <TrendingUp size={20} className="text-teal-600" />
          </div>

          <div className="h-64 w-full">
            {revenueChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    tickFormatter={(val) => `Rp ${(val / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip
                    formatter={(val) => [formatRupiah(val), 'Pendapatan']}
                    labelFormatter={(label) => `Periode: ${label}`}
                  />
                  <Bar dataKey="revenue" fill="#0d9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-gray-400">
                Belum ada data pembayaran dalam 6 bulan terakhir
              </div>
            )}
          </div>
        </div>

        {/* Pembayaran Terbaru */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Pembayaran Terbaru</h2>
            <Link to="/pembayaran" className="text-xs text-teal-600 hover:underline flex items-center gap-1">
              Lihat Semua <ArrowRight size={12} />
            </Link>
          </div>

          {recentPayments.length > 0 ? (
            <div className="space-y-3">
              {recentPayments.map((p) => (
                <div key={p.id} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{p.resident_name}</p>
                    <p className="text-xs text-gray-500">{p.kost_name} • {formatDate(p.payment_date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-teal-600">{formatRupiah(p.amount)}</p>
                    <span className="text-[10px] uppercase font-bold text-gray-400">{p.method}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm text-gray-400">
              Belum ada pencatatan pembayaran
            </div>
          )}
        </div>
      </div>

      {/* Tabel Tagihan Mendekati Jatuh Tempo */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-amber-500" />
            <h2 className="text-base font-semibold text-gray-900">
              Tagihan Mendekati Jatuh Tempo (≤ 7 Hari ke Depan)
            </h2>
          </div>
          <Link to="/tagihan" className="text-xs text-teal-600 hover:underline flex items-center gap-1">
            Buka Manajemen Tagihan <ArrowRight size={12} />
          </Link>
        </div>

        {upcomingBills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Penghuni / Kamar</th>
                  <th className="py-3 px-4">Kos</th>
                  <th className="py-3 px-4">Periode</th>
                  <th className="py-3 px-4">Sisa Tagihan</th>
                  <th className="py-3 px-4">Jatuh Tempo</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {upcomingBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{bill.resident_name}</div>
                      <div className="text-xs text-gray-500">Kamar {bill.room_number || '-'}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{bill.kost_name}</td>
                    <td className="py-3 px-4 font-mono text-xs">{bill.period_month}</td>
                    <td className="py-3 px-4 font-semibold text-rose-600">
                      {formatRupiah(bill.remaining_amount)}
                    </td>
                    <td className="py-3 px-4 text-xs">{formatDate(bill.due_date)}</td>
                    <td className="py-3 px-4">
                      <Badge status={bill.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`/tagihan/${bill.id}`}>
                        <Button variant="ghost" size="sm">
                          Detail
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-sm text-gray-400">
            Tidak ada tagihan yang mendekati jatuh tempo saat ini. Semua dalam keadaan aman.
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;

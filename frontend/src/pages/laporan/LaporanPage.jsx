import { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Download,
  Filter,
  Receipt,
  CreditCard,
  AlertTriangle,
  DoorOpen,
  Wrench,
} from 'lucide-react';
import {
  getBillReport,
  getPaymentReport,
  getArrearsReport,
  getRoomReport,
  getComplaintReport,
} from '../../api/reports';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatRupiah, formatDate, exportToCSV } from '../../utils/format';

const LaporanPage = () => {
  const [activeTab, setActiveTab] = useState('tagihan');
  const [kosts, setKosts] = useState([]);
  const [selectedKost, setSelectedKost] = useState('');

  // Data states
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [periodFrom, setPeriodFrom] = useState('');
  const [periodTo, setPeriodTo] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    fetchReport();
  }, [activeTab, selectedKost, periodFrom, periodTo, dateFrom, dateTo]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReport = async () => {
    try {
      setLoading(true);
      let res;
      if (activeTab === 'tagihan') {
        res = await getBillReport({
          kost_id: selectedKost || undefined,
          period_from: periodFrom || undefined,
          period_to: periodTo || undefined,
        });
        setReportData(res.data.data);
      } else if (activeTab === 'pembayaran') {
        res = await getPaymentReport({
          kost_id: selectedKost || undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        });
        setReportData(res.data.data);
      } else if (activeTab === 'tunggakan') {
        res = await getArrearsReport({ kost_id: selectedKost || undefined });
        setReportData(res.data.data);
      } else if (activeTab === 'kamar') {
        res = await getRoomReport({ kost_id: selectedKost || undefined });
        setReportData(res.data.data);
      } else if (activeTab === 'keluhan') {
        res = await getComplaintReport({
          kost_id: selectedKost || undefined,
          period_from: dateFrom || undefined,
          period_to: dateTo || undefined,
        });
        setReportData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!reportData || reportData.length === 0) return alert('Tidak ada data untuk diekspor.');
    exportToCSV(reportData, `laporan_${activeTab}_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Laporan & Rekap Operasional</h1>
          <p className="text-sm text-gray-500 mt-1">
            Data analitik keuangan, tunggakan sewa, okupansi, dan keluhan indekos
          </p>
        </div>
        <Button
          variant="secondary"
          icon={<Download size={16} />}
          onClick={handleExportCSV}
          disabled={reportData.length === 0}
        >
          Ekspor CSV / Excel
        </Button>
      </div>

      {/* Tabs Navigasi Laporan */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100 px-6 pt-3 gap-6 text-sm font-medium overflow-x-auto">
          <button
            onClick={() => setActiveTab('tagihan')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'tagihan'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Receipt size={16} />
            Rekap Tagihan
          </button>
          <button
            onClick={() => setActiveTab('pembayaran')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'pembayaran'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <CreditCard size={16} />
            Rekap Pembayaran
          </button>
          <button
            onClick={() => setActiveTab('tunggakan')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'tunggakan'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <AlertTriangle size={16} />
            Daftar Tunggakan
          </button>
          <button
            onClick={() => setActiveTab('kamar')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'kamar'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <DoorOpen size={16} />
            Okupansi Kamar
          </button>
          <button
            onClick={() => setActiveTab('keluhan')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'keluhan'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Wrench size={16} />
            Keluhan & Perbaikan
          </button>
        </div>

        {/* Filter Area */}
        <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex flex-wrap gap-4 items-center">
          <div className="w-56">
            <select
              value={selectedKost}
              onChange={(e) => setSelectedKost(e.target.value)}
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="">Semua Bangunan Kos</option>
              {kosts.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>

          {activeTab === 'tagihan' && (
            <div className="flex items-center gap-2 text-xs">
              <span>Periode Dari:</span>
              <input
                type="month"
                value={periodFrom}
                onChange={(e) => setPeriodFrom(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded bg-white"
              />
              <span>Sampai:</span>
              <input
                type="month"
                value={periodTo}
                onChange={(e) => setPeriodTo(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded bg-white"
              />
            </div>
          )}

          {(activeTab === 'pembayaran' || activeTab === 'keluhan') && (
            <div className="flex items-center gap-2 text-xs">
              <span>Tanggal Dari:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded bg-white"
              />
              <span>Sampai:</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded bg-white"
              />
            </div>
          )}
        </div>

        {/* Tabel Konten Laporan Sesuai Tab */}
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner size="md" />
            </div>
          ) : reportData.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-400">
              Tidak ada data laporan untuk kriteria filter ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              {/* Tab 1: Tagihan */}
              {activeTab === 'tagihan' && (
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="py-3 px-4">Periode</th>
                      <th className="py-3 px-4">Kos</th>
                      <th className="py-3 px-4 text-center">Jml Tagihan</th>
                      <th className="py-3 px-4 text-right">Total Ditagihkan</th>
                      <th className="py-3 px-4 text-right">Sudah Diterima</th>
                      <th className="py-3 px-4 text-right">Belum Terbayar</th>
                      <th className="py-3 px-4 text-center">Lunas / Belum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-mono font-semibold">{row.period_month}</td>
                        <td className="py-3 px-4">{row.kost_name}</td>
                        <td className="py-3 px-4 text-center">{row.total_bills}</td>
                        <td className="py-3 px-4 text-right font-mono">
                          {formatRupiah(row.total_amount)}
                        </td>
                        <td className="py-3 px-4 text-right text-teal-600 font-mono font-medium">
                          {formatRupiah(row.total_paid)}
                        </td>
                        <td className="py-3 px-4 text-right text-rose-600 font-mono font-semibold">
                          {formatRupiah(row.total_remaining)}
                        </td>
                        <td className="py-3 px-4 text-center text-xs">
                          <span className="text-teal-600 font-bold">{row.paid_count}</span> /{' '}
                          <span className="text-rose-600 font-bold">{row.unpaid_count}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Tab 2: Pembayaran */}
              {activeTab === 'pembayaran' && (
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="py-3 px-4">Tanggal Pembayaran</th>
                      <th className="py-3 px-4">Penghuni</th>
                      <th className="py-3 px-4">Kos</th>
                      <th className="py-3 px-4">Periode</th>
                      <th className="py-3 px-4">Metode</th>
                      <th className="py-3 px-4">No. Referensi</th>
                      <th className="py-3 px-4 text-right">Nominal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-3 px-4 text-xs font-semibold">
                          {formatDate(row.payment_date)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-900">
                          {row.resident_name}
                        </td>
                        <td className="py-3 px-4 text-gray-600">{row.kost_name}</td>
                        <td className="py-3 px-4 font-mono text-xs">{row.period_month}</td>
                        <td className="py-3 px-4 uppercase text-xs font-bold text-gray-500">
                          {row.method}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-gray-400">
                          {row.reference_number || '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-teal-700 font-mono">
                          {formatRupiah(row.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Tab 3: Tunggakan */}
              {activeTab === 'tunggakan' && (
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="py-3 px-4">Penghuni</th>
                      <th className="py-3 px-4">Nomor Kontak</th>
                      <th className="py-3 px-4">Kos / Kamar</th>
                      <th className="py-3 px-4 text-center">Bulan Menunggak</th>
                      <th className="py-3 px-4 text-right">Total Tunggakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-bold text-gray-900">{row.full_name}</td>
                        <td className="py-3 px-4 text-gray-600">{row.phone}</td>
                        <td className="py-3 px-4 text-xs">
                          {row.kost_name} (Kamar {row.room_number || '-'})
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-rose-600">
                          {row.unpaid_bills_count} tagihan
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-rose-600 text-base font-mono">
                          {formatRupiah(row.total_arrears)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Tab 4: Okupansi Kamar */}
              {activeTab === 'kamar' && (
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="py-3 px-4">Bangunan Kos</th>
                      <th className="py-3 px-4 text-center">Total Kamar</th>
                      <th className="py-3 px-4 text-center">Terisi</th>
                      <th className="py-3 px-4 text-center">Kosong</th>
                      <th className="py-3 px-4 text-center">Tingkat Okupansi</th>
                      <th className="py-3 px-4 text-right">Estimasi Potensi Bulanan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-bold text-gray-900">{row.kost_name}</td>
                        <td className="py-3 px-4 text-center">{row.total_rooms}</td>
                        <td className="py-3 px-4 text-center font-semibold text-teal-600">
                          {row.occupied_rooms}
                        </td>
                        <td className="py-3 px-4 text-center font-semibold text-blue-600">
                          {row.vacant_rooms}
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-gray-900">
                          {row.occupancy_rate_percent || 0}%
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-teal-800 font-mono">
                          {formatRupiah(row.estimated_monthly_potential)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Tab 5: Keluhan */}
              {activeTab === 'keluhan' && (
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="py-3 px-4">Kategori Kerusakan</th>
                      <th className="py-3 px-4 text-center">Total Laporan</th>
                      <th className="py-3 px-4 text-center">Selesai Diperbaiki</th>
                      <th className="py-3 px-4 text-center">Masih Pending</th>
                      <th className="py-3 px-4 text-right">Total Biaya Servis</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-semibold text-gray-900 uppercase">
                          {row.category}
                        </td>
                        <td className="py-3 px-4 text-center">{row.total_complaints}</td>
                        <td className="py-3 px-4 text-center font-semibold text-teal-600">
                          {row.resolved_count}
                        </td>
                        <td className="py-3 px-4 text-center font-semibold text-amber-600">
                          {row.pending_count}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-gray-900 font-mono">
                          {formatRupiah(row.total_repair_cost)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LaporanPage;

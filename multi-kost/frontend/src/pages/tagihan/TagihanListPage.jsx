import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Receipt, Plus, Zap, Filter, Search } from 'lucide-react';
import { getBills, bulkGenerateBills } from '../../api/bills';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { formatRupiah, formatDate } from '../../utils/format';

const TagihanListPage = () => {
  const [bills, setBills] = useState([]);
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKost, setSelectedKost] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [periodFilter, setPeriodFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modal Bulk Generate
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    kost_id: '',
    period_month: new Date().toISOString().slice(0, 7),
    due_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
  });
  const [bulkLoading, setBulkLoading] = useState(false);

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    fetchBills(pagination.page);
  }, [selectedKost, statusFilter, periodFilter, pagination.page]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
      if (res.data.data.length > 0) {
        setBulkForm((prev) => ({ ...prev, kost_id: res.data.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBills = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getBills({
        kost_id: selectedKost || undefined,
        status: statusFilter || undefined,
        period_month: periodFilter || undefined,
        page,
        limit: 10,
      });
      setBills(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkGenerate = async (e) => {
    e.preventDefault();
    if (!bulkForm.kost_id) return alert('Pilih bangunan kos.');
    try {
      setBulkLoading(true);
      const res = await bulkGenerateBills(bulkForm);
      alert(res.data.message);
      setShowBulkModal(false);
      fetchBills(1);
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal generate tagihan otomatis.');
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Tagihan</h1>
          <p className="text-sm text-gray-500 mt-1">
            Pantau status penagihan sewa, utilitas, dan sisa pembayaran penghuni
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            icon={<Zap size={16} />}
            onClick={() => setShowBulkModal(true)}
          >
            Generate Otomatis
          </Button>
          <Link to="/tagihan/buat">
            <Button variant="primary" icon={<Plus size={16} />}>
              Buat Tagihan Manual
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="w-48">
          <select
            value={selectedKost}
            onChange={(e) => {
              setSelectedKost(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Semua Bangunan Kos</option>
            {kosts.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-44">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Semua Status</option>
            <option value="belum_bayar">Belum Dibayar</option>
            <option value="sebagian">Dibayar Sebagian</option>
            <option value="terlambat">Terlambat</option>
            <option value="lunas">Lunas</option>
          </select>
        </div>

        <div className="w-40">
          <input
            type="month"
            value={periodFilter}
            onChange={(e) => {
              setPeriodFilter(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {(selectedKost || statusFilter || periodFilter) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedKost('');
              setStatusFilter('');
              setPeriodFilter('');
              setPagination((p) => ({ ...p, page: 1 }));
            }}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Tabel Tagihan */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : bills.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">
            Tidak ada tagihan yang ditemukan.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-700">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="py-3 px-4">Penghuni / Kamar</th>
                    <th className="py-3 px-4">Kos</th>
                    <th className="py-3 px-4">Periode</th>
                    <th className="py-3 px-4">Total Biaya</th>
                    <th className="py-3 px-4">Terbayar</th>
                    <th className="py-3 px-4">Sisa Tagihan</th>
                    <th className="py-3 px-4">Jatuh Tempo</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-gray-900">{bill.resident_name}</div>
                        <div className="text-xs text-gray-500">Kamar {bill.room_number || '-'}</div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{bill.kost_name}</td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold">
                        {bill.period_month}
                      </td>
                      <td className="py-3 px-4 font-medium">{formatRupiah(bill.total_amount)}</td>
                      <td className="py-3 px-4 text-teal-600 font-medium">
                        {formatRupiah(bill.paid_amount)}
                      </td>
                      <td className="py-3 px-4 font-bold text-rose-600">
                        {formatRupiah(bill.remaining_amount)}
                      </td>
                      <td className="py-3 px-4 text-xs">{formatDate(bill.due_date)}</td>
                      <td className="py-3 px-4">
                        <Badge status={bill.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link to={`/tagihan/${bill.id}`}>
                          <Button variant="ghost" size="sm">
                            Rincian & Bayar
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-gray-100">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(p) => setPagination((prev) => ({ ...prev, page: p }))}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal Bulk Generate */}
      <Modal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        title="Generate Tagihan Sewa Otomatis"
      >
        <form onSubmit={handleBulkGenerate} className="space-y-4">
          <p className="text-sm text-gray-500">
            Sistem akan membuat tagihan sewa otomatis untuk semua penghuni yang memiliki kontrak aktif pada kos yang dipilih.
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bangunan Kos
            </label>
            <select
              value={bulkForm.kost_id}
              onChange={(e) => setBulkForm((p) => ({ ...p, kost_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {kosts.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Periode Tagihan (Bulan)"
              type="month"
              value={bulkForm.period_month}
              onChange={(e) => setBulkForm((p) => ({ ...p, period_month: e.target.value }))}
            />

            <Input
              label="Batas Jatuh Tempo"
              type="date"
              value={bulkForm.due_date}
              onChange={(e) => setBulkForm((p) => ({ ...p, due_date: e.target.value }))}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
            <Button type="button" variant="secondary" onClick={() => setShowBulkModal(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" loading={bulkLoading}>
              Proses Generate
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TagihanListPage;

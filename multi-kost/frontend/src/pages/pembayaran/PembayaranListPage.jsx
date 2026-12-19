import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Search, Filter } from 'lucide-react';
import { getPayments } from '../../api/payments';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Pagination from '../../components/ui/Pagination';
import { formatRupiah, formatDate } from '../../utils/format';

const PembayaranListPage = () => {
  const [payments, setPayments] = useState([]);
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKost, setSelectedKost] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    fetchPayments(pagination.page);
  }, [selectedKost, pagination.page]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPayments = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getPayments({
        kost_id: selectedKost || undefined,
        page,
        limit: 10,
      });
      setPayments(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Riwayat Pembayaran</h1>
          <p className="text-sm text-gray-500 mt-1">
            Seluruh transaksi pembayaran sewa dan utilitas yang sah dicatat
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="w-56">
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

        {selectedKost && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedKost('');
              setPagination((p) => ({ ...p, page: 1 }));
            }}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Tabel Pembayaran */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : payments.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">
            Belum ada catatan pembayaran yang tersimpan.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-700">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="py-3 px-4">Tanggal Pembayaran</th>
                    <th className="py-3 px-4">Penghuni</th>
                    <th className="py-3 px-4">Kos / Periode Tagihan</th>
                    <th className="py-3 px-4">Metode</th>
                    <th className="py-3 px-4">No. Referensi</th>
                    <th className="py-3 px-4">Nominal Diterima</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 text-xs font-semibold text-gray-900">
                        {formatDate(p.payment_date)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-900">{p.resident_name}</td>
                      <td className="py-3 px-4 text-xs text-gray-600">
                        {p.kost_name} • <span className="font-mono">{p.period_month}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs uppercase font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                          {p.method}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-500">
                        {p.reference_number || '-'}
                      </td>
                      <td className="py-3 px-4 font-bold text-teal-700 font-mono">
                        {formatRupiah(p.amount)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge status={p.is_cancelled ? 'dibatalkan' : 'lunas'} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link to={`/pembayaran/${p.id}`}>
                          <Button variant="ghost" size="sm">
                            Kuitansi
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
    </div>
  );
};

export default PembayaranListPage;

import { useState, useEffect } from 'react';
import { Receipt, CreditCard, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPortalBills } from '../../api/portal';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatRupiah, formatDate } from '../../utils/format';

const PortalTagihanPage = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getPortalBills();
      setBills(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat riwayat tagihan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/portal/dashboard" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tagihan & Riwayat Pembayaran</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Daftar tagihan sewa bulanan dan rincian pelunasan Anda
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : bills.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">
            Belum ada riwayat tagihan untuk akun Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Periode</th>
                  <th className="py-3 px-4">Total Biaya</th>
                  <th className="py-3 px-4">Sudah Dibayar</th>
                  <th className="py-3 px-4">Sisa Tagihan</th>
                  <th className="py-3 px-4">Jatuh Tempo</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bills.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-gray-900">
                      {b.period_month}
                    </td>
                    <td className="py-3 px-4 font-mono">{formatRupiah(b.total_amount)}</td>
                    <td className="py-3 px-4 text-teal-600 font-mono font-medium">
                      {formatRupiah(b.paid_amount)}
                    </td>
                    <td className="py-3 px-4 font-bold text-rose-600 font-mono">
                      {formatRupiah(b.remaining_amount)}
                    </td>
                    <td className="py-3 px-4 text-xs">{formatDate(b.due_date)}</td>
                    <td className="py-3 px-4">
                      <Badge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Instruksi Pembayaran */}
      <div className="p-4 bg-teal-50 border border-teal-100 rounded-xl text-xs text-teal-900 space-y-1">
        <span className="font-bold block">Petunjuk Pembayaran:</span>
        <p>
          Silakan lakukan transfer pembayaran sewa ke nomor rekening pengelola kos dan kirimkan bukti transfer kepada pemilik/penjaga kos. Pengelola akan memverifikasi dan memperbarui status tagihan Anda menjadi lunas.
        </p>
      </div>
    </div>
  );
};

export default PortalTagihanPage;

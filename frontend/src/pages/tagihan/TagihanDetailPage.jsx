import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Receipt,
  Printer,
  CreditCard,
  Trash2,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { getBillDetail, deleteBill } from '../../api/bills';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import CatatPembayaranModal from '../pembayaran/CatatPembayaranModal';
import { formatRupiah, formatDate } from '../../utils/format';

const TagihanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getBillDetail(id);
      setBill(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat detail tagihan.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleteLoading(true);
      await deleteBill(id);
      navigate('/tagihan');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus tagihan.');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !bill) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">
        <p className="font-semibold">Tagihan Tidak Ditemukan</p>
        <p className="text-sm mt-1">{error || 'Data tidak dapat diakses.'}</p>
        <Link to="/tagihan" className="inline-block mt-3">
          <Button variant="secondary" size="sm">
            Kembali ke Daftar Tagihan
          </Button>
        </Link>
      </div>
    );
  }

  const details = bill.details || [];
  const payments = bill.payments || [];
  const percentPaid = Math.min(
    100,
    Math.round((Number(bill.paid_amount) / Number(bill.total_amount || 1)) * 100)
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Action Bar (hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link to="/tagihan" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">
                Invoice #{bill.period_month}
              </h1>
              <Badge status={bill.status} />
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {bill.resident_name} • {bill.kost_name} (Kamar {bill.room_number || '-'})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Printer size={16} />}
            onClick={() => window.print()}
          >
            Cetak Invoice
          </Button>

          {bill.status !== 'lunas' && (
            <Button
              variant="primary"
              size="sm"
              icon={<CreditCard size={16} />}
              onClick={() => setShowPayModal(true)}
            >
              Catat Pembayaran
            </Button>
          )}

          {Number(bill.paid_amount) === 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 hover:bg-red-50"
              onClick={() => setDeleteConfirm(true)}
            >
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      </div>

      {/* Dokumen Tagihan (Bisa dicetak / Printable Invoice) */}
      <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
        {/* Header Dokumen */}
        <div className="flex justify-between items-start pb-6 border-b border-gray-100">
          <div>
            <div className="text-xl font-bold text-gray-900">{bill.kost_name}</div>
            <div className="text-xs text-gray-500 mt-1 max-w-sm">{bill.kost_address}</div>
            {bill.kost_phone && (
              <div className="text-xs text-gray-500 mt-0.5">Kontak: {bill.kost_phone}</div>
            )}
          </div>
          <div className="text-right">
            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400 block">
              Lembar Tagihan Sewa
            </span>
            <span className="text-lg font-mono font-bold text-gray-900 mt-0.5 block">
              {bill.period_month}
            </span>
            <div className="mt-1">
              <Badge status={bill.status} />
            </div>
          </div>
        </div>

        {/* Data Penyewa & Jatuh Tempo */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-xs text-gray-400 uppercase font-semibold block">Ditagihkan Kepada</span>
            <div className="font-bold text-gray-900 mt-1">{bill.resident_name}</div>
            <div className="text-xs text-gray-600">Kamar {bill.room_number || '-'}</div>
            <div className="text-xs text-gray-500">{bill.resident_phone}</div>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-400 uppercase font-semibold block">Batas Jatuh Tempo</span>
            <div className="font-bold text-rose-600 mt-1">{formatDate(bill.due_date)}</div>
            <span className="text-xs text-gray-400 mt-2 block">Diterbitkan Pada</span>
            <div className="text-xs text-gray-600">{formatDate(bill.created_at)}</div>
          </div>
        </div>

        {/* Progress Pembayaran */}
        <div className="p-4 bg-gray-50 rounded-xl space-y-2 print:hidden">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-gray-600">Status Pelunasan ({percentPaid}%)</span>
            <span className="text-teal-700">
              {formatRupiah(bill.paid_amount)} / {formatRupiah(bill.total_amount)}
            </span>
          </div>
          <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                percentPaid >= 100 ? 'bg-teal-600' : 'bg-teal-500'
              }`}
              style={{ width: `${percentPaid}%` }}
            />
          </div>
        </div>

        {/* Tabel Rincian Biaya */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Rincian Item Tagihan
          </h3>
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="py-2.5 px-3">Item Biaya</th>
                <th className="py-2.5 px-3">Deskripsi</th>
                <th className="py-2.5 px-3 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {details.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 px-3 font-semibold text-gray-900">{d.item_name}</td>
                  <td className="py-3 px-3 text-gray-500 text-xs">{d.description || '-'}</td>
                  <td className="py-3 px-3 text-right font-medium text-gray-900 font-mono">
                    {formatRupiah(d.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-gray-200 text-sm">
              <tr>
                <th colSpan={2} className="py-3 px-3 text-right font-bold text-gray-700">
                  Total Tagihan:
                </th>
                <th className="py-3 px-3 text-right font-bold text-gray-900 text-base font-mono">
                  {formatRupiah(bill.total_amount)}
                </th>
              </tr>
              <tr>
                <th colSpan={2} className="py-2 px-3 text-right font-medium text-teal-600">
                  Total Terbayar:
                </th>
                <th className="py-2 px-3 text-right font-semibold text-teal-600 font-mono">
                  - {formatRupiah(bill.paid_amount)}
                </th>
              </tr>
              <tr className="bg-gray-50">
                <th colSpan={2} className="py-3 px-3 text-right font-bold text-rose-700">
                  Sisa Tagihan yang Harus Dibayar:
                </th>
                <th className="py-3 px-3 text-right font-bold text-rose-700 text-lg font-mono">
                  {formatRupiah(bill.remaining_amount)}
                </th>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Riwayat Pembayaran untuk Tagihan Ini */}
        <div className="pt-4 border-t border-gray-100 space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Riwayat Pembayaran Sah yang Dicatat
          </h3>
          {payments.length === 0 ? (
            <div className="text-xs text-gray-400 py-3 italic">
              Belum ada pembayaran yang dicatat untuk tagihan ini.
            </div>
          ) : (
            <div className="space-y-2">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-gray-50 rounded-lg flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-gray-800">
                      {formatDate(p.payment_date)}
                    </span>
                    <span className="text-gray-400 mx-2">•</span>
                    <span className="uppercase font-bold text-gray-500">{p.method}</span>
                    {p.reference_number && (
                      <span className="text-gray-400 ml-2">(Ref: {p.reference_number})</span>
                    )}
                  </div>
                  <div className="font-bold text-teal-700 font-mono text-sm">
                    {formatRupiah(p.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Catat Pembayaran */}
      <CatatPembayaranModal
        isOpen={showPayModal}
        onClose={() => setShowPayModal(false)}
        bill={bill}
        onSuccess={() => {
          setShowPayModal(false);
          fetchDetail();
        }}
      />

      {/* Dialog Konfirmasi Hapus */}
      <ConfirmDialog
        isOpen={deleteConfirm}
        title="Hapus Tagihan"
        message="Apakah Anda yakin ingin menghapus tagihan ini? Tindakan ini hanya dapat dilakukan bila belum ada pembayaran yang dicatat."
        confirmText="Hapus Tagihan"
        confirmVariant="danger"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm(false)}
      />
    </div>
  );
};

export default TagihanDetailPage;

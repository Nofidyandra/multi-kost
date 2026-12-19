import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  Ban,
  CheckCircle,
  FileCheck,
} from 'lucide-react';
import { getPaymentDetail, cancelPayment } from '../../api/payments';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatRupiah, formatDate } from '../../utils/format';

const PembayaranDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getPaymentDetail(id);
      setPayment(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat detail pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelPayment = async () => {
    try {
      setCancelLoading(true);
      await cancelPayment(id);
      setCancelConfirm(false);
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membatalkan pembayaran.');
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">
        <p className="font-semibold">Pembayaran Tidak Ditemukan</p>
        <p className="text-sm mt-1">{error || 'Data tidak dapat diakses.'}</p>
        <Link to="/pembayaran" className="inline-block mt-3">
          <Button variant="secondary" size="sm">
            Kembali ke Riwayat Pembayaran
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Top Bar (hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link to="/pembayaran" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kuitansi Pembayaran</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Bukti sah penerimaan pembayaran sewa kos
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
            Cetak Kuitansi
          </Button>

          {!payment.is_cancelled && (
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 hover:bg-red-50"
              icon={<Ban size={16} />}
              onClick={() => setCancelConfirm(true)}
            >
              Batalkan Pembayaran
            </Button>
          )}
        </div>
      </div>

      {/* Dokumen Kuitansi Resmi */}
      <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
        <div className="flex justify-between items-start pb-6 border-b border-gray-100">
          <div>
            <div className="text-xl font-bold text-gray-900">{payment.kost_name}</div>
            <div className="text-xs text-gray-500 mt-1 max-w-sm">{payment.kost_address}</div>
            {payment.kost_phone && (
              <div className="text-xs text-gray-500">Telp: {payment.kost_phone}</div>
            )}
          </div>
          <div className="text-right">
            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400 block">
              Bukti Pembayaran Sah
            </span>
            <div className="mt-1">
              <Badge status={payment.is_cancelled ? 'dibatalkan' : 'lunas'} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-xs text-gray-400 uppercase font-semibold block">Diterima Dari</span>
            <div className="font-bold text-gray-900 mt-1">{payment.resident_name}</div>
            <div className="text-xs text-gray-500">{payment.resident_phone}</div>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-400 uppercase font-semibold block">Tanggal Pembayaran</span>
            <div className="font-bold text-gray-900 mt-1">{formatDate(payment.payment_date)}</div>
            <div className="text-xs text-gray-500 mt-1">
              Metode: <span className="uppercase font-semibold">{payment.method}</span>
            </div>
          </div>
        </div>

        {/* Kotak Nominal Kuitansi */}
        <div className="p-5 bg-teal-50 border border-teal-100 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-teal-800 font-semibold uppercase block">
              Jumlah Uang Diterima
            </span>
            <span className="text-2xl font-bold text-teal-900 font-mono mt-1 block">
              {formatRupiah(payment.amount)}
            </span>
          </div>
          <div className="text-teal-700">
            <FileCheck size={36} />
          </div>
        </div>

        <div className="space-y-2 text-sm text-gray-700">
          <div className="flex justify-between py-1 border-b border-gray-100">
            <span className="text-gray-500">Untuk Pembayaran Tagihan:</span>
            <span className="font-semibold text-gray-900">Periode {payment.period_month}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-gray-100">
            <span className="text-gray-500">Nomor Referensi Transaksi:</span>
            <span className="font-mono text-gray-900">{payment.reference_number || '-'}</span>
          </div>
          {payment.notes && (
            <div className="py-2 text-xs text-gray-600 bg-gray-50 p-3 rounded-lg">
              <span className="font-semibold block mb-0.5">Catatan:</span>
              {payment.notes}
            </div>
          )}
        </div>

        <div className="pt-8 border-t border-gray-100 flex justify-between text-xs text-gray-400">
          <div>Dokumen ini sah sebagai tanda terima pembayaran Multi-Kost System.</div>
          <div className="text-right">
            <div>Pengelola Kos: {payment.kost_name}</div>
          </div>
        </div>
      </div>

      {/* Dialog Konfirmasi Pembatalan */}
      <ConfirmDialog
        isOpen={cancelConfirm}
        title="Batalkan Catatan Pembayaran"
        message="Apakah Anda yakin ingin membatalkan transaksi pembayaran ini? Nominal tagihan terkait akan otomatis bertambah kembali sesuai nilai pembatalan."
        confirmText="Ya, Batalkan Pembayaran"
        confirmVariant="danger"
        loading={cancelLoading}
        onConfirm={handleCancelPayment}
        onCancel={() => setCancelConfirm(false)}
      />
    </div>
  );
};

export default PembayaranDetailPage;

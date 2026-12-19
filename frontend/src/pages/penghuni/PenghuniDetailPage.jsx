import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Users,
  ArrowLeft,
  Phone,
  Mail,
  CreditCard,
  DoorOpen,
  Calendar,
  LogOut,
  Receipt,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { getResidentDetail, checkoutResident } from '../../api/residents';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatRupiah, formatDate } from '../../utils/format';

const PenghuniDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resident, setResident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getResidentDetail(id);
      setResident(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat detail penghuni.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    try {
      setCheckoutLoading(true);
      await checkoutResident(id);
      setShowCheckout(false);
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal melakukan checkout.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !resident) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">
        <p className="font-semibold">Penghuni Tidak Ditemukan</p>
        <p className="text-sm mt-1">{error || 'Data tidak dapat diakses.'}</p>
        <Link to="/penghuni" className="inline-block mt-3">
          <Button variant="secondary" size="sm">
            Kembali ke Daftar Penghuni
          </Button>
        </Link>
      </div>
    );
  }

  const bills = resident.bills || [];
  const complaints = resident.complaints || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/penghuni" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{resident.full_name}</h1>
              <Badge status={resident.is_active ? 'aktif' : 'selesai'} />
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {resident.kost_name} • Kamar {resident.room_number || '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {resident.is_active && (
            <>
              <Link to={`/tagihan/buat?resident_id=${resident.id}&kost_id=${resident.kost_id}`}>
                <Button variant="primary" size="sm" icon={<Receipt size={16} />}>
                  Buat Tagihan
                </Button>
              </Link>
              <Button
                variant="secondary"
                size="sm"
                className="text-rose-600 hover:bg-rose-50"
                icon={<LogOut size={16} />}
                onClick={() => setShowCheckout(true)}
              >
                Checkout Penghuni
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Grid Informasi Profil & Kontrak */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Profil & Kontak */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900 pb-2 border-b border-gray-100">
            Data Pribadi & Kontak
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <span className="text-xs text-gray-400 block">Nomor WhatsApp / HP</span>
              <div className="flex items-center gap-2 font-medium text-gray-800 mt-0.5">
                <Phone size={14} className="text-teal-600" />
                <span>{resident.phone}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-400 block">Alamat Email</span>
              <div className="flex items-center gap-2 font-medium text-gray-800 mt-0.5">
                <Mail size={14} className="text-teal-600" />
                <span>{resident.email || '-'}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-400 block">No. KTP / Identitas</span>
              <span className="font-mono text-gray-800">{resident.id_card_number || '-'}</span>
            </div>

            <div>
              <span className="text-xs text-gray-400 block">Kontak Darurat</span>
              <span className="text-gray-800">{resident.emergency_contact || '-'}</span>
            </div>
          </div>
        </div>

        {/* Kolom Tengah & Kanan: Kontrak Hunian */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900 pb-2 border-b border-gray-100">
            Kontrak Hunian Berjalan
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-xs text-gray-500 block">Kamar Ditempati</span>
              <span className="text-lg font-bold text-gray-900 mt-1 block">
                Kamar {resident.room_number || '-'}
              </span>
              <span className="text-xs text-gray-400">Lantai {resident.floor || '1'}</span>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-xs text-gray-500 block">Sewa Bulanan</span>
              <span className="text-lg font-bold text-teal-600 mt-1 block">
                {formatRupiah(resident.monthly_rent)}
              </span>
              <span className="text-xs text-gray-400">per bulan</span>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="text-xs text-gray-500 block">Periode Mulai Sewa</span>
              <span className="text-sm font-semibold text-gray-800 mt-1 block">
                {resident.start_date ? formatDate(resident.start_date) : '-'}
              </span>
              <span className="text-xs text-gray-400">
                Sampai: {resident.end_date ? formatDate(resident.end_date) : 'Tidak Ditentukan'}
              </span>
            </div>
          </div>

          {resident.contract_notes && (
            <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg text-xs text-amber-800">
              <span className="font-semibold block mb-0.5">Catatan Kontrak:</span>
              {resident.contract_notes}
            </div>
          )}
        </div>
      </div>

      {/* Bagian Riwayat Tagihan & Keluhan Penghuni */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900">Riwayat Tagihan Penghuni</h2>

        {bills.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-400">
            Belum ada riwayat tagihan yang dibuat untuk penghuni ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Periode</th>
                  <th className="py-3 px-4">Total Biaya</th>
                  <th className="py-3 px-4">Terbayar</th>
                  <th className="py-3 px-4">Jatuh Tempo</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono font-semibold">{bill.period_month}</td>
                    <td className="py-3 px-4">{formatRupiah(bill.total_amount)}</td>
                    <td className="py-3 px-4 text-teal-600 font-medium">
                      {formatRupiah(bill.paid_amount)}
                    </td>
                    <td className="py-3 px-4 text-xs">{formatDate(bill.due_date)}</td>
                    <td className="py-3 px-4">
                      <Badge status={bill.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`/tagihan/${bill.id}`}>
                        <Button variant="ghost" size="sm">
                          Lihat Rincian
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Dialog Konfirmasi Checkout */}
      <ConfirmDialog
        isOpen={showCheckout}
        title="Konfirmasi Checkout Penghuni"
        message={`Apakah Anda yakin ingin menyelesaikan kontrak hunian untuk ${resident.full_name}? Kamar ${resident.room_number} akan otomatis kembali kosong dan siap disewakan kembali.`}
        confirmText="Ya, Selesaikan & Checkout"
        confirmVariant="danger"
        loading={checkoutLoading}
        onConfirm={handleCheckout}
        onCancel={() => setShowCheckout(false)}
      />
    </div>
  );
};

export default PenghuniDetailPage;

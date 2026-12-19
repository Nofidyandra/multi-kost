import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  AlertCircle,
  Wrench,
  CheckCircle,
  User,
  Phone,
  Clock,
  DollarSign,
} from 'lucide-react';
import { getComplaintDetail, updateComplaintStatus } from '../../api/complaints';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatRupiah, formatDate } from '../../utils/format';

const KeluhanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Tindak Lanjut
  const [form, setForm] = useState({
    status: 'diproses',
    action_taken: '',
    technician: '',
    cost: '',
    notes: '',
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getComplaintDetail(id);
      const data = res.data.data;
      setComplaint(data);
      setForm((prev) => ({
        ...prev,
        status: data.status === 'baru' ? 'diproses' : data.status,
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat detail keluhan.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await updateComplaintStatus(id, form);
      alert('Status keluhan dan tindakan perbaikan berhasil diperbarui.');
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memperbarui status keluhan.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">
        <p className="font-semibold">Keluhan Tidak Ditemukan</p>
        <p className="text-sm mt-1">{error || 'Data keluhan tidak dapat diakses.'}</p>
        <Link to="/keluhan" className="inline-block mt-3">
          <Button variant="secondary" size="sm">
            Kembali ke Daftar Keluhan
          </Button>
        </Link>
      </div>
    );
  }

  const maintenanceRecords = complaint.maintenance_records || [];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/keluhan" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">Tindak Lanjut Keluhan</h1>
              <Badge status={complaint.status} />
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              Dilaporkan oleh {complaint.resident_name} • {formatDate(complaint.submitted_at)}
            </p>
          </div>
        </div>
      </div>

      {/* Informasi Isi Keluhan */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex justify-between items-start border-b border-gray-100 pb-3">
          <div>
            <span className="text-xs uppercase font-bold text-gray-400 block">Kategori Masalah</span>
            <span className="text-sm font-semibold text-gray-900 uppercase">
              {complaint.category}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs uppercase font-bold text-gray-400 block">Lokasi & Kamar</span>
            <span className="text-sm font-semibold text-gray-900">
              {complaint.kost_name} (Kamar {complaint.room_number || '-'})
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
            Deskripsi Keluhan dari Penghuni:
          </span>
          <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-800 leading-relaxed">
            "{complaint.description}"
          </div>
        </div>

        {complaint.facility_name && (
          <div className="text-xs text-gray-500">
            Fasilitas Terkait: <span className="font-semibold text-gray-700">{complaint.facility_name}</span>
          </div>
        )}

        <div className="pt-2 text-xs text-gray-400 flex items-center gap-4">
          <span>Kontak Pelapor: {complaint.resident_phone}</span>
          {complaint.resident_email && <span>Email: {complaint.resident_email}</span>}
        </div>
      </div>

      {/* Form Update Status & Tindakan Perbaikan */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900">Perbarui Status & Catatan Perbaikan</h2>

        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status Penanganan
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 font-semibold"
            >
              <option value="baru">Baru Masuk</option>
              <option value="diproses">Sedang Diproses / Pengecekan</option>
              <option value="selesai">Selesai Diperbaiki</option>
              <option value="ditolak">Ditolak / Tidak Valid</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tindakan Perbaikan yang Dilakukan (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Contoh: Teknisi AC telah membersihkan filter dan menambah freon R32."
              value={form.action_taken}
              onChange={(e) => setForm((p) => ({ ...p, action_taken: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nama Teknisi / Petugas"
              placeholder="Pak Budi / CV Teknik Sejuk"
              value={form.technician}
              onChange={(e) => setForm((p) => ({ ...p, technician: e.target.value }))}
            />

            <Input
              label="Biaya Perbaikan (Rp)"
              type="number"
              placeholder="Contoh: 150000"
              value={form.cost}
              onChange={(e) => setForm((p) => ({ ...p, cost: e.target.value }))}
            />
          </div>

          <div className="pt-3 flex justify-end">
            <Button type="submit" variant="primary" loading={actionLoading}>
              Simpan Tindak Lanjut
            </Button>
          </div>
        </form>
      </div>

      {/* Riwayat Penanganan Perbaikan */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-gray-900">Riwayat Penanganan Perbaikan</h2>

        {maintenanceRecords.length === 0 ? (
          <div className="py-6 text-center text-xs text-gray-400">
            Belum ada tindakan perbaikan fisik yang tercatat untuk keluhan ini.
          </div>
        ) : (
          <div className="space-y-3">
            {maintenanceRecords.map((mr) => (
              <div key={mr.id} className="p-3 bg-gray-50 rounded-lg text-xs space-y-1">
                <div className="flex justify-between font-semibold text-gray-800">
                  <span>{formatDate(mr.action_date)}</span>
                  <span className="text-teal-700 font-mono">
                    Biaya: {formatRupiah(mr.cost || 0)}
                  </span>
                </div>
                <p className="text-gray-700">{mr.action_taken}</p>
                {mr.technician && (
                  <p className="text-gray-400">Teknisi: {mr.technician}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KeluhanDetailPage;

import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createKost, getKostDetail, updateKost } from '../../api/kost';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const KostFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    address: '',
    description: '',
    phone: '',
    type: 'campur',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      fetchDetail();
    }
  }, [id]);

  const fetchDetail = async () => {
    try {
      setPageLoading(true);
      const res = await getKostDetail(id);
      const data = res.data.data;
      setForm({
        name: data.name || '',
        address: data.address || '',
        description: data.description || '',
        phone: data.phone || '',
        type: data.type || 'campur',
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memuat data kos.');
      navigate('/kos');
    } finally {
      setPageLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Nama kos wajib diisi.';
    if (!form.address.trim()) errs.address = 'Alamat lengkap kos wajib diisi.';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        await updateKost(id, form);
      } else {
        await createKost(form);
      }
      navigate('/kos');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data kos.');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/kos" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Properti Kos' : 'Tambah Bangunan Kos Baru'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isEdit ? 'Perbarui informasi properti kos Anda' : 'Daftarkan properti baru ke sistem Multi-Kost'}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Bangunan Kos"
            name="name"
            placeholder="Contoh: Kos Melati Indah Residence"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alamat Lengkap
            </label>
            <textarea
              name="address"
              rows={3}
              placeholder="Contoh: Jl. Kaliurang KM 5 No. 12, Sleman, D.I. Yogyakarta"
              value={form.address}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.address ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.address && (
              <p className="mt-1 text-xs text-red-600">{errors.address}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipe Kos
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="campur">Campur (Putra & Putri)</option>
                <option value="putra">Khusus Putra</option>
                <option value="putri">Khusus Putri</option>
              </select>
            </div>

            <Input
              label="Nomor Kontak Pengelola / Penjaga"
              name="phone"
              placeholder="Contoh: 081234567890"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deskripsi & Peraturan Umum (Opsional)
            </label>
            <textarea
              name="description"
              rows={3}
              placeholder="Keterangan singkat tentang fasilitas umum, jam malam, peraturan tamu, dll."
              value={form.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
            <Link to="/kos">
              <Button type="button" variant="secondary">
                Batal
              </Button>
            </Link>
            <Button type="submit" variant="primary" loading={loading}>
              {isEdit ? 'Simpan Perubahan' : 'Daftarkan Kos'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KostFormPage;

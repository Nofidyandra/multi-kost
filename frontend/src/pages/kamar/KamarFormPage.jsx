import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createRoom, getRoomDetail, updateRoom } from '../../api/rooms';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const KamarFormPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [kosts, setKosts] = useState([]);
  const [form, setForm] = useState({
    kost_id: searchParams.get('kost_id') || '',
    room_number: '',
    floor: '1',
    price_per_month: '',
    capacity: 1,
    status: 'kosong',
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEdit);

  useEffect(() => {
    fetchKosts();
    if (isEdit) {
      fetchDetail();
    }
  }, [id]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
      if (!isEdit && !form.kost_id && res.data.data.length > 0) {
        setForm((prev) => ({ ...prev, kost_id: res.data.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDetail = async () => {
    try {
      setPageLoading(true);
      const res = await getRoomDetail(id);
      const data = res.data.data;
      setForm({
        kost_id: data.kost_id || '',
        room_number: data.room_number || '',
        floor: data.floor || '1',
        price_per_month: data.price_per_month || '',
        capacity: data.capacity || 1,
        status: data.status || 'kosong',
        description: data.description || '',
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memuat data kamar.');
      navigate('/kamar');
    } finally {
      setPageLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.kost_id) errs.kost_id = 'Pilih properti kos.';
    if (!form.room_number.trim()) errs.room_number = 'Nomor kamar wajib diisi.';
    if (!form.price_per_month || Number(form.price_per_month) <= 0) {
      errs.price_per_month = 'Harga sewa bulanan harus berupa nominal positif.';
    }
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
        await updateRoom(id, form);
      } else {
        await createRoom(form);
      }
      navigate('/kamar');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data kamar.');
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
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/kamar" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Data Kamar' : 'Tambah Kamar Baru'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isEdit ? 'Perbarui informasi dan harga kamar' : 'Alokasikan nomor kamar baru ke kos'}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bangunan Kos
            </label>
            <select
              name="kost_id"
              value={form.kost_id}
              onChange={handleChange}
              disabled={isEdit}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.kost_id ? 'border-red-500' : 'border-gray-300'
              } ${isEdit ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            >
              <option value="">-- Pilih Bangunan Kos --</option>
              {kosts.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
            {errors.kost_id && (
              <p className="mt-1 text-xs text-red-600">{errors.kost_id}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nomor / Kode Kamar"
              name="room_number"
              placeholder="Contoh: A101 / 01"
              value={form.room_number}
              onChange={handleChange}
              error={errors.room_number}
            />

            <Input
              label="Lantai"
              name="floor"
              placeholder="Contoh: 1 / 2"
              value={form.floor}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Harga Sewa / Bulan (Rp)"
              type="number"
              name="price_per_month"
              placeholder="Contoh: 1500000"
              value={form.price_per_month}
              onChange={handleChange}
              error={errors.price_per_month}
            />

            <Input
              label="Kapasitas Maksimal"
              type="number"
              name="capacity"
              min="1"
              value={form.capacity}
              onChange={handleChange}
            />
          </div>

          {isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status Kamar
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="kosong">Kosong</option>
                <option value="terisi">Terisi</option>
                <option value="perbaikan">Dalam Perbaikan</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Catatan Fasilitas Kamar (Opsional)
            </label>
            <textarea
              name="description"
              rows={3}
              placeholder="Contoh: AC, Kamar Mandi Dalam, Kasur Queen, Lemari 2 Pintu"
              value={form.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
            <Link to="/kamar">
              <Button type="button" variant="secondary">
                Batal
              </Button>
            </Link>
            <Button type="submit" variant="primary" loading={loading}>
              {isEdit ? 'Simpan Perubahan' : 'Tambah Kamar'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KamarFormPage;

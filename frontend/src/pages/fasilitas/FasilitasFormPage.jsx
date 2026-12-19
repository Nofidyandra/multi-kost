import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createFacility, getFacilityDetail, updateFacility } from '../../api/facilities';
import { getKostList } from '../../api/kost';
import { getRooms } from '../../api/rooms';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const FasilitasFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [kosts, setKosts] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [form, setForm] = useState({
    kost_id: '',
    room_id: '',
    name: '',
    category: 'umum',
    condition: 'baik',
    description: '',
    last_checked: new Date().toISOString().split('T')[0],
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

  useEffect(() => {
    if (form.kost_id) {
      fetchRooms(form.kost_id);
    } else {
      setRooms([]);
    }
  }, [form.kost_id]);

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

  const fetchRooms = async (kostId) => {
    try {
      const res = await getRooms({ kost_id: kostId });
      setRooms(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDetail = async () => {
    try {
      setPageLoading(true);
      const res = await getFacilityDetail(id);
      const data = res.data.data;
      setForm({
        kost_id: data.kost_id || '',
        room_id: data.room_id || '',
        name: data.name || '',
        category: data.category || 'umum',
        condition: data.condition || 'baik',
        description: data.description || '',
        last_checked: data.last_checked ? data.last_checked.split('T')[0] : '',
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memuat fasilitas.');
      navigate('/fasilitas');
    } finally {
      setPageLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.kost_id) errs.kost_id = 'Pilih bangunan kos.';
    if (!form.name.trim()) errs.name = 'Nama fasilitas wajib diisi.';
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
        await updateFacility(id, form);
      } else {
        await createFacility(form);
      }
      navigate('/fasilitas');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan fasilitas.');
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
        <Link to="/fasilitas" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Perbarui Fasilitas' : 'Tambah Fasilitas Baru'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isEdit ? 'Ubah kondisi fisik atau detail fasilitas' : 'Catat inventaris fasilitas baru'}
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Penempatan Kamar (Opsional, jika fasilitas kamar)
            </label>
            <select
              name="room_id"
              value={form.room_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Fasilitas Umum (Bukan khusus kamar)</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Kamar {r.room_number} (Lt. {r.floor || '1'})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Nama Fasilitas / Barang"
            name="name"
            placeholder="Contoh: AC Daikin 1/2 PK, WiFi Router, CCTV Depan"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kategori
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="umum">Umum</option>
                <option value="kamar">Kamar</option>
                <option value="keamanan">Keamanan</option>
                <option value="parkir">Area Parkir</option>
                <option value="lain">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kondisi Fisik Saat Ini
              </label>
              <select
                name="condition"
                value={form.condition}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="baik">Baik (Normal)</option>
                <option value="rusak_ringan">Rusak Ringan (Perlu Servis)</option>
                <option value="rusak_berat">Rusak Berat (Tidak Berfungsi)</option>
              </select>
            </div>
          </div>

          <Input
            label="Tanggal Terakhir Diperiksa / Diservis"
            type="date"
            name="last_checked"
            value={form.last_checked}
            onChange={handleChange}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Keterangan & Catatan Kondisi
            </label>
            <textarea
              name="description"
              rows={3}
              placeholder="Contoh: Terakhir diservis bulan lalu, freon aman, remote ada di kamar."
              value={form.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
            <Link to="/fasilitas">
              <Button type="button" variant="secondary">
                Batal
              </Button>
            </Link>
            <Button type="submit" variant="primary" loading={loading}>
              {isEdit ? 'Simpan Perubahan' : 'Tambah Fasilitas'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FasilitasFormPage;

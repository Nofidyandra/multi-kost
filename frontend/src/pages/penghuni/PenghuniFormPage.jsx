import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, UserPlus, Eye, EyeOff, KeyRound } from 'lucide-react';
import { createResident } from '../../api/residents';
import { getKostList } from '../../api/kost';
import { getRooms } from '../../api/rooms';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { formatRupiah } from '../../utils/format';

const PenghuniFormPage = () => {
  const navigate = useNavigate();

  const [kosts, setKosts] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    kost_id: '',
    room_id: '',
    full_name: '',
    phone: '',
    email: '',
    password: '',
    id_card_number: '',
    emergency_contact: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    monthly_rent: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    if (form.kost_id) {
      fetchVacantRooms(form.kost_id);
    } else {
      setAvailableRooms([]);
      setForm((prev) => ({ ...prev, room_id: '', monthly_rent: '' }));
    }
  }, [form.kost_id]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
      if (res.data.data.length > 0) {
        setForm((prev) => ({ ...prev, kost_id: res.data.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVacantRooms = async (kostId) => {
    try {
      setLoadingRooms(true);
      const res = await getRooms({ kost_id: kostId, status: 'kosong' });
      setAvailableRooms(res.data.data);
      if (res.data.data.length > 0) {
        const firstRoom = res.data.data[0];
        setForm((prev) => ({
          ...prev,
          room_id: firstRoom.id,
          monthly_rent: firstRoom.price_per_month,
        }));
      } else {
        setForm((prev) => ({ ...prev, room_id: '', monthly_rent: '' }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleRoomChange = (e) => {
    const roomId = e.target.value;
    const selected = availableRooms.find((r) => r.id === roomId);
    setForm((prev) => ({
      ...prev,
      room_id: roomId,
      monthly_rent: selected ? selected.price_per_month : '',
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.kost_id) errs.kost_id = 'Pilih properti kos.';
    if (!form.room_id) errs.room_id = 'Pilih kamar yang tersedia.';
    if (!form.full_name.trim()) errs.full_name = 'Nama lengkap penghuni wajib diisi.';
    if (!form.phone.trim()) errs.phone = 'Nomor HP/WhatsApp wajib diisi.';
    if (!form.start_date) errs.start_date = 'Tanggal mulai sewa wajib diisi.';
    if (!form.monthly_rent || Number(form.monthly_rent) <= 0) {
      errs.monthly_rent = 'Harga sewa per bulan harus valid.';
    }
    if (form.password && !form.email.trim()) {
      errs.email = 'Email wajib diisi jika membuat password akun portal.';
    }
    if (form.email.trim() && !/\S+@\S+\.\S+/.test(form.email)) {
      errs.email = 'Format email tidak valid.';
    }
    if (form.password && form.password.length < 8) {
      errs.password = 'Password minimal 8 karakter.';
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
      await createResident(form);
      navigate('/penghuni');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mendaftarkan penghuni baru.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/penghuni"
          className="p-2 text-[#4A5852] hover:text-[#0C2D23] rounded-xl hover:bg-[#F2EDE4] transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#0C2D23]">
            Pendaftaran Penghuni Baru
          </h1>
          <p className="text-sm text-[#6E7873] mt-0.5">
            Input data identitas penyewa, akun portal, dan kontrak hunian kamar
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bagian 1: Alokasi Kos & Kamar */}
        <div className="bg-white p-6 rounded-2xl border border-[#EAE3D7] shadow-soft space-y-4">
          <h2 className="font-sans text-base font-bold text-[#0C2D23] flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#0C2D23] text-[#D4B46A] text-xs flex items-center justify-center font-bold">
              1
            </span>
            Lokasi Kos & Pilihan Kamar
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1C2420] mb-1">
                Pilih Bangunan Kos
              </label>
              <select
                name="kost_id"
                value={form.kost_id}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#E5DCCD] rounded-xl text-sm focus:outline-none focus:border-[#0C2D23]"
              >
                {kosts.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1C2420] mb-1">
                Pilih Kamar (Status Kosong)
              </label>
              {loadingRooms ? (
                <div className="text-xs text-[#6E7873] py-2">Memeriksa kamar kosong...</div>
              ) : availableRooms.length === 0 ? (
                <div className="text-xs text-rose-600 py-2">
                  Tidak ada kamar kosong di kos ini.
                </div>
              ) : (
                <select
                  name="room_id"
                  value={form.room_id}
                  onChange={handleRoomChange}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:border-[#0C2D23] ${
                    errors.room_id ? 'border-rose-500' : 'border-[#E5DCCD]'
                  }`}
                >
                  {availableRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Kamar {r.room_number} (Lt. {r.floor || '1'}) - {formatRupiah(r.price_per_month)}
                    </option>
                  ))}
                </select>
              )}
              {errors.room_id && (
                <p className="mt-1 text-xs text-rose-600">{errors.room_id}</p>
              )}
            </div>
          </div>
        </div>

        {/* Bagian 2: Data Identitas & Akun Portal Penghuni */}
        <div className="bg-white p-6 rounded-2xl border border-[#EAE3D7] shadow-soft space-y-4">
          <h2 className="font-sans text-base font-bold text-[#0C2D23] flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#0C2D23] text-[#D4B46A] text-xs flex items-center justify-center font-bold">
              2
            </span>
            Data Pribadi & Akses Portal Penghuni
          </h2>

          <Input
            label="Nama Lengkap"
            name="full_name"
            placeholder="Contoh: Rian Pratama"
            value={form.full_name}
            onChange={handleChange}
            error={errors.full_name}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nomor HP / WhatsApp"
              name="phone"
              placeholder="Contoh: 08123456789"
              value={form.phone}
              onChange={handleChange}
              error={errors.phone}
            />

            <Input
              label="Nomor KTP / Identitas (Opsional)"
              name="id_card_number"
              placeholder="3201..."
              value={form.id_card_number}
              onChange={handleChange}
            />
          </div>

          <Input
            label="Kontak Darurat (Keluarga / Ortu)"
            name="emergency_contact"
            placeholder="Ibu: 0813..."
            value={form.emergency_contact}
            onChange={handleChange}
          />

          {/* Box Akun Login Portal */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D7] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0C2D23]">
              <KeyRound size={15} className="text-[#C59B43]" />
              Akun Login Portal Penghuni (Opsional)
            </div>
            <p className="text-xs text-[#6E7873]">
              Isi Email & Password di bawah ini agar penghuni dapat langsung login ke Portal Penghuni.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <Input
                label="Email Login Penghuni"
                type="email"
                name="email"
                placeholder="penghuni@gmail.com"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
              />

              <div className="relative">
                <Input
                  label="Password Awal"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Minimal 8 karakter"
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-[#7A847F] hover:text-[#0C2D23]"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bagian 3: Kontrak Hunian */}
        <div className="bg-white p-6 rounded-2xl border border-[#EAE3D7] shadow-soft space-y-4">
          <h2 className="font-sans text-base font-bold text-[#0C2D23] flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-[#0C2D23] text-[#D4B46A] text-xs flex items-center justify-center font-bold">
              3
            </span>
            Kesepakatan Sewa & Kontrak
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Tanggal Masuk (Mulai)"
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              error={errors.start_date}
            />

            <Input
              label="Selesai Sewa (Opsional)"
              type="date"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
            />

            <Input
              label="Biaya Sewa / Bulan (Rp)"
              type="number"
              name="monthly_rent"
              value={form.monthly_rent}
              onChange={handleChange}
              error={errors.monthly_rent}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1C2420] mb-1">
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              name="notes"
              rows={2}
              placeholder="Catatan deposit jaminan kunci, bawa alat elektronik tambahan, dll."
              value={form.notes}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 border border-[#E5DCCD] rounded-xl text-sm focus:outline-none focus:border-[#0C2D23]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link to="/penghuni">
            <Button type="button" variant="secondary">
              Batal
            </Button>
          </Link>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={availableRooms.length === 0}
          >
            <UserPlus size={16} />
            Daftarkan & Alokasikan Kamar
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PenghuniFormPage;
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Home, ShieldCheck, Check, Building2, User } from 'lucide-react';
import { login as loginApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [loginAs, setLoginAs] = useState('owner'); // 'owner' | 'resident'
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const isOwner = loginAs === 'owner';

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email wajib diisi';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Format email tidak valid';
    if (!form.password) errs.password = 'Password wajib diisi';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleRoleSwitch = (role) => {
    setLoginAs(role);
    if (apiError) setApiError('');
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
      const res = await loginApi(form);
      const { token, refreshToken, user } = res.data.data;

      // Validasi kecocokan peran yang dipilih di halaman login
      if (loginAs === 'resident' && user.role !== 'resident') {
        setApiError('Akun ini bukan akun Penghuni. Silakan pilih "Pemilik Kos" untuk masuk.');
        setLoading(false);
        return;
      }

      if (loginAs === 'owner' && user.role === 'resident') {
        setApiError('Akun ini terdaftar sebagai Penghuni. Silakan pilih "Penghuni Kos" untuk masuk.');
        setLoading(false);
        return;
      }

      login(token, refreshToken, user);

      // Redirect berdasarkan role
      if (user.role === 'resident') {
        navigate('/portal/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Email atau password salah. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAF8F5]">
      {/* Panel kiri: branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0C2D23] text-[#FAF8F5] flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#D4B46A]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-24 w-96 h-96 bg-[#164638]/50 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#164638] border border-[#D4B46A]/40 flex items-center justify-center shadow-sm">
              <Home className="w-5 h-5 text-[#D4B46A]" />
            </div>
            <div>
              <span className="font-serif text-xl font-semibold tracking-wide block leading-none text-[#FAF8F5]">
                Multi-Kost
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D4B46A]/80 mt-1 block">
                Residences
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-serif text-3xl font-semibold leading-tight text-[#FAF8F5] mb-4">
            {isOwner
              ? 'Kelola seluruh properti kos Anda dalam satu ruang kerja elegan.'
              : 'Pantau tagihan dan layanan kamar kos Anda dengan mudah.'}
          </h1>
          <p className="text-[#B4C6BE] text-sm leading-relaxed mb-8">
            {isOwner
              ? 'Sistem manajemen indekos multi-tenant dengan pencatatan tagihan otomatis, laporan keuangan real-time, dan pengelolaan penghuni terpadu.'
              : 'Masuk ke portal penghuni menggunakan akun yang telah dibuatkan oleh pemilik kos untuk melihat status tagihan dan menyampaikan keluhan.'}
          </p>

          <div className="space-y-3.5">
            {(isOwner
              ? [
                  'Kelola multiple properti kos dalam satu platform',
                  'Otomatisasi tagihan & pencatatan pembayaran',
                  'Laporan keuangan transparan dan real-time',
                  'Isolasi data aman antar-pemilik kos',
                ]
              : [
                  'Lihat rincian tagihan bulanan secara real-time',
                  'Pantau riwayat pembayaran yang sudah terverifikasi',
                  'Kirim dan lacak status keluhan fasilitas kamar',
                  'Akses cepat dari perangkat apa saja',
                ]
            ).map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#D4B46A]/15 border border-[#D4B46A]/40 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-[#D4B46A]" />
                </div>
                <span className="text-[#D8E2DC] text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#8FA89E] pt-6 border-t border-white/10">
          <span>&copy; 2026 Multi-Kost System</span>
          <span className="inline-flex items-center gap-1.5 text-[#D4B46A] font-medium">
            <ShieldCheck className="w-4 h-4" />
            Multi-Tenant Protected
          </span>
        </div>
      </div>

      {/* Panel kanan: form login */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl shadow-soft border border-[#EAE3D7]">
          {/* Logo mobile */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-[#0C2D23] border border-[#D4B46A]/40 flex items-center justify-center">
              <Home className="w-5 h-5 text-[#D4B46A]" />
            </div>
            <h1 className="font-serif text-xl font-bold text-[#0C2D23]">Multi-Kost</h1>
          </div>

          <div className="mb-6">
            <h2 className="font-serif text-2xl font-semibold text-[#0C2D23] mb-1.5">
              Selamat Datang Kembali
            </h2>
            <p className="text-[#6E7873] text-sm">
              Pilih peran Anda lalu masuk ke akun untuk melanjutkan
            </p>
          </div>

          {/* Pilihan Masuk Sebagai (Owner vs Resident) */}
          <div className="mb-6">
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[#6E7873] mb-2">
              Masuk Sebagai
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleSwitch('owner')}
                className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all ${
                  isOwner
                    ? 'border-[#0C2D23] bg-[#0C2D23] text-[#FAF8F5] shadow-sm'
                    : 'border-[#E5DCCD] bg-[#FAF8F5]/60 text-[#4A5852] hover:border-[#D4B46A] hover:bg-white'
                }`}
              >
                <Building2
                  size={20}
                  className={isOwner ? 'text-[#D4B46A] mb-2' : 'text-[#7A847F] mb-2'}
                />
                <span className="text-sm font-semibold">Pemilik Kos</span>
                <span
                  className={`text-xs mt-0.5 ${
                    isOwner ? 'text-[#B4C6BE]' : 'text-[#8E9692]'
                  }`}
                >
                  Dashboard manajemen
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSwitch('resident')}
                className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all ${
                  !isOwner
                    ? 'border-[#0C2D23] bg-[#0C2D23] text-[#FAF8F5] shadow-sm'
                    : 'border-[#E5DCCD] bg-[#FAF8F5]/60 text-[#4A5852] hover:border-[#D4B46A] hover:bg-white'
                }`}
              >
                <User
                  size={20}
                  className={!isOwner ? 'text-[#D4B46A] mb-2' : 'text-[#7A847F] mb-2'}
                />
                <span className="text-sm font-semibold">Penghuni Kos</span>
                <span
                  className={`text-xs mt-0.5 ${
                    !isOwner ? 'text-[#B4C6BE]' : 'text-[#8E9692]'
                  }`}
                >
                  Portal tagihan & keluhan
                </span>
              </button>
            </div>
          </div>

          {/* Pesan error API */}
          {apiError && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Alamat Email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder={isOwner ? 'pemilik@email.com' : 'penghuni@email.com'}
              error={errors.email}
              required
              autoComplete="email"
            />

            {/* Password dengan toggle show/hide */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#1C2420]">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none pr-10 transition-all
                    ${errors.password
                      ? 'border-rose-500 focus:ring-2 focus:ring-rose-100 bg-rose-50/40'
                      : 'border-[#E5DCCD] focus:border-[#0C2D23] focus:ring-2 focus:ring-[#0C2D23]/10'
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A847F] hover:text-[#0C2D23]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600">{errors.password}</p>}
            </div>

            <div className="pt-2">
              <Button type="submit" fullWidth loading={loading} size="lg">
                {isOwner ? 'Masuk Sebagai Pemilik' : 'Masuk Sebagai Penghuni'}
              </Button>
            </div>
          </form>

          {isOwner ? (
            <p className="mt-7 text-center text-sm text-[#6E7873]">
              Belum punya akun pemilik?{' '}
              <Link to="/register" className="text-[#0C2D23] font-semibold hover:underline">
                Daftar sekarang
              </Link>
            </p>
          ) : (
            <p className="mt-7 text-center text-xs text-[#7A847F] leading-relaxed">
              Akun penghuni dibuatkan langsung oleh pemilik kos Anda. Hubungi pengelola kos jika belum menerima akses login.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
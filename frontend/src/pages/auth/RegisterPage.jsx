import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Home, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { register as registerApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Nama lengkap wajib diisi.';
    if (!form.email.trim()) errs.email = 'Email wajib diisi.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Format email tidak valid.';

    if (!form.password) errs.password = 'Password wajib diisi.';
    else if (form.password.length < 8) errs.password = 'Password minimal 8 karakter.';
    else if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      errs.password = 'Password harus mengandung huruf besar dan angka.';
    }

    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Konfirmasi password tidak cocok.';
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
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
      const res = await registerApi(form);
      const { token, refreshToken, user } = res.data.data;
      login(token, refreshToken, user);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAF8F5]">
      {/* Kolom Kiri: Branding */}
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
          <h2 className="font-serif text-3xl font-semibold leading-tight text-[#FAF8F5]">
            Mulai kelola bisnis kos Anda dengan rapi dan otomatis.
          </h2>
          <p className="mt-4 text-[#B4C6BE] leading-relaxed text-sm">
            Daftarkan kos Anda sekarang. Nikmati manajemen kamar, otomatisasi penagihan bulanan, pencatatan pembayaran akurat, serta isolasi data aman antar-pemilik kos.
          </p>
          <div className="mt-6 flex items-center gap-2.5 text-xs text-[#D4B46A] font-medium">
            <ShieldCheck size={18} />
            <span>Multi-Tenant Data Isolation Protected</span>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#8FA89E] pt-6 border-t border-white/10">
          &copy; 2026 Multi-Kost System. Solusi Manajemen Kos Terpadu.
        </div>
      </div>

      {/* Kolom Kanan: Formulir Registrasi */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl shadow-soft border border-[#EAE3D7]">
          <div className="mb-6">
            <h1 className="font-serif text-2xl font-semibold text-[#0C2D23]">
              Daftar Akun Pemilik
            </h1>
            <p className="text-sm text-[#6E7873] mt-1">
              Buat akun pemilik untuk mulai mengelola properti kos Anda
            </p>
          </div>

          {apiError && (
            <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nama Lengkap Pemilik"
              name="name"
              placeholder="Contoh: Budi Santoso"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
            />

            <Input
              label="Alamat Email"
              type="email"
              name="email"
              placeholder="nama@email.com"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Minimal 8 karakter (huruf besar & angka)"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-[#7A847F] hover:text-[#0C2D23]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <Input
              label="Konfirmasi Password"
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Ulangi password"
              value={form.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
            />

            <Button type="submit" variant="primary" className="w-full mt-2" size="lg" loading={loading}>
              Daftar Sebagai Pemilik
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6E7873]">
            Sudah memiliki akun?{' '}
            <Link to="/login" className="text-[#0C2D23] font-semibold hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
import { useState } from 'react';
import { User, Lock, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { updateMe, changePassword } from '../../api/auth';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const PengaturanPage = () => {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profil');

  // Profil Form
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password Form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [passSuccess, setPassSuccess] = useState('');
  const [passError, setPassError] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileSuccess('');
    setProfileError('');
    try {
      const res = await updateMe({ name, email });
      setUser(res.data.data);
      localStorage.setItem('user', JSON.stringify(res.data.data));
      setProfileSuccess('Data profil Anda berhasil diperbarui.');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Gagal memperbarui profil.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPassError('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError('Konfirmasi password baru tidak cocok.');
      return;
    }

    setPassLoading(true);
    setPassSuccess('');
    setPassError('');
    try {
      await changePassword({ old_password: oldPassword, new_password: newPassword });
      setPassSuccess('Password Anda berhasil diubah.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPassError(err.response?.data?.message || 'Gagal mengubah password.');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Akun</h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola profil pengguna, alamat email, dan keamanan password
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100 px-6 pt-3 gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('profil')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'profil'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <User size={16} />
            Profil Akun
          </button>
          <button
            onClick={() => setActiveTab('keamanan')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'keamanan'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Lock size={16} />
            Keamanan Password
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'profil' ? (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              {profileSuccess && (
                <div className="p-3 bg-teal-50 border border-teal-200 text-teal-800 text-xs rounded-lg flex items-center gap-2">
                  <CheckCircle size={16} />
                  <span>{profileSuccess}</span>
                </div>
              )}
              {profileError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {profileError}
                </div>
              )}

              <Input
                label="Nama Lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <Input
                label="Alamat Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Peran Akun (Role)
                </label>
                <input
                  type="text"
                  value={user?.role?.toUpperCase() || 'OWNER'}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 bg-gray-50 text-gray-500 rounded-lg text-sm cursor-not-allowed font-semibold"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <Button type="submit" variant="primary" loading={profileLoading}>
                  Simpan Perubahan
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4">
              {passSuccess && (
                <div className="p-3 bg-teal-50 border border-teal-200 text-teal-800 text-xs rounded-lg flex items-center gap-2">
                  <CheckCircle size={16} />
                  <span>{passSuccess}</span>
                </div>
              )}
              {passError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {passError}
                </div>
              )}

              <Input
                label="Password Saat Ini"
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />

              <Input
                label="Password Baru"
                type="password"
                placeholder="Minimal 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />

              <Input
                label="Konfirmasi Password Baru"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <div className="pt-4 flex justify-end">
                <Button type="submit" variant="primary" loading={passLoading}>
                  Perbarui Password
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default PengaturanPage;

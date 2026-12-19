import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Plus, Phone, MapPin, DoorOpen, Users } from 'lucide-react';
import { getKostList, deleteKost } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';

const KostListPage = () => {
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchKosts();
  }, []);

  const fetchKosts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getKostList();
      setKosts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengambil data properti kos.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      await deleteKost(deleteId);
      setDeleteId(null);
      fetchKosts();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus properti kos.');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Data Kos</h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola seluruh bangunan dan cabang properti indekos milik Anda
          </p>
        </div>
        <Link to="/kos/tambah">
          <Button variant="primary" icon={<Plus size={16} />}>
            Tambah Kos Baru
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {kosts.length === 0 ? (
        <EmptyState
          icon={<Building2 size={48} className="text-gray-400" />}
          title="Belum ada properti kos"
          description="Tambahkan bangunan kos pertama Anda untuk mulai mengelola kamar dan penghuni."
          action={
            <Link to="/kos/tambah">
              <Button variant="primary" icon={<Plus size={16} />}>
                Tambah Kos Sekarang
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kosts.map((k) => (
            <div
              key={k.id}
              className="bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold text-gray-900 line-clamp-1">{k.name}</h2>
                  <Badge status={k.type} />
                </div>

                <div className="mt-3 space-y-2 text-sm text-gray-600">
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-gray-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{k.address}</span>
                  </div>
                  {k.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="text-gray-400 shrink-0" />
                      <span>{k.phone}</span>
                    </div>
                  )}
                </div>

                {k.description && (
                  <p className="mt-3 text-xs text-gray-500 line-clamp-2">{k.description}</p>
                )}

                <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 text-center">
                  <div className="p-2 bg-gray-50 rounded-lg">
                    <span className="text-xs text-gray-500 block">Total Kamar</span>
                    <span className="text-base font-bold text-gray-900">
                      {k.total_rooms ?? 0}
                    </span>
                  </div>
                  <div className="p-2 bg-gray-50 rounded-lg">
                    <span className="text-xs text-gray-500 block">Kamar Terisi</span>
                    <span className="text-base font-bold text-teal-600">
                      {k.occupied_rooms ?? 0}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                <Link to={`/kos/${k.id}`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    Detail & Kamar
                  </Button>
                </Link>
                <Link to={`/kos/${k.id}/edit`}>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => setDeleteId(k.id)}
                >
                  Hapus
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialog Konfirmasi Hapus */}
      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Hapus Properti Kos"
        message="Apakah Anda yakin ingin menghapus bangunan kos ini? Kamar dan penghuni yang masih terdaftar tidak dapat dihapus secara sepihak."
        confirmText="Hapus Kos"
        confirmVariant="danger"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};

export default KostListPage;

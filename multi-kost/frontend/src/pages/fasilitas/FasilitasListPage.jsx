import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Plus, Filter, AlertTriangle } from 'lucide-react';
import { getFacilities, deleteFacility } from '../../api/facilities';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatDate } from '../../utils/format';

const FasilitasListPage = () => {
  const [facilities, setFacilities] = useState([]);
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKost, setSelectedKost] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    fetchFacilities();
  }, [selectedKost, selectedCondition]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFacilities = async () => {
    try {
      setLoading(true);
      const res = await getFacilities({
        kost_id: selectedKost || undefined,
        condition: selectedCondition || undefined,
      });
      setFacilities(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      await deleteFacility(deleteId);
      setDeleteId(null);
      fetchFacilities();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus fasilitas.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Fasilitas</h1>
          <p className="text-sm text-gray-500 mt-1">
            Data inventaris fasilitas kamar dan area publik beserta kondisi fisiknya
          </p>
        </div>
        <Link to="/fasilitas/tambah">
          <Button variant="primary" icon={<Plus size={16} />}>
            Tambah Fasilitas
          </Button>
        </Link>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="w-56">
          <select
            value={selectedKost}
            onChange={(e) => setSelectedKost(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Semua Bangunan Kos</option>
            {kosts.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-48">
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Semua Kondisi</option>
            <option value="baik">Kondisi Baik</option>
            <option value="rusak_ringan">Rusak Ringan</option>
            <option value="rusak_berat">Rusak Berat</option>
          </select>
        </div>

        {(selectedKost || selectedCondition) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedKost('');
              setSelectedCondition('');
            }}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Grid Kartu Fasilitas */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="md" />
        </div>
      ) : facilities.length === 0 ? (
        <div className="py-12 bg-white rounded-xl border border-gray-100 text-center text-sm text-gray-400">
          Tidak ada inventaris fasilitas yang sesuai.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map((f) => (
            <div
              key={f.id}
              className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-bold text-gray-900 text-base">{f.name}</h2>
                  <Badge status={f.condition} />
                </div>

                <div className="mt-2 text-xs text-gray-500 space-y-1">
                  <div>
                    Lokasi: <span className="font-medium text-gray-700">{f.kost_name}</span>
                    {f.room_number && ` (Kamar ${f.room_number})`}
                  </div>
                  <div>
                    Kategori: <span className="uppercase font-semibold">{f.category}</span>
                  </div>
                  {f.last_checked && (
                    <div>Terakhir Diperiksa: {formatDate(f.last_checked)}</div>
                  )}
                </div>

                {f.description && (
                  <p className="mt-3 text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg">
                    {f.description}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <Link to={`/fasilitas/${f.id}/edit`}>
                  <Button variant="ghost" size="sm">
                    Edit Kondisi
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => setDeleteId(f.id)}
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
        title="Hapus Inventaris Fasilitas"
        message="Apakah Anda yakin ingin menghapus catatan fasilitas ini dari sistem?"
        confirmText="Hapus Fasilitas"
        confirmVariant="danger"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};

export default FasilitasListPage;

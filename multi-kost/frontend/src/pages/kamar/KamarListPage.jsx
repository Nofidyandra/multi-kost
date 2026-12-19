import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DoorOpen, Plus, Search, Filter } from 'lucide-react';
import { getRooms, deleteRoom } from '../../api/rooms';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatRupiah } from '../../utils/format';

const KamarListPage = () => {
  const [rooms, setRooms] = useState([]);
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKost, setSelectedKost] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [selectedKost, selectedStatus]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await getRooms({
        kost_id: selectedKost || undefined,
        status: selectedStatus || undefined,
      });
      setRooms(res.data.data);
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
      await deleteRoom(deleteId);
      setDeleteId(null);
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus kamar.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Kamar</h1>
          <p className="text-sm text-gray-500 mt-1">
            Data nomor kamar, harga sewa bulanan, dan status keterisian
          </p>
        </div>
        <Link to="/kamar/tambah">
          <Button variant="primary" icon={<Plus size={16} />}>
            Tambah Kamar Baru
          </Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[200px]">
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
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Semua Status</option>
            <option value="kosong">Kosong</option>
            <option value="terisi">Terisi</option>
            <option value="perbaikan">Dalam Perbaikan</option>
          </select>
        </div>

        {(selectedKost || selectedStatus) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedKost('');
              setSelectedStatus('');
            }}
          >
            Reset Filter
          </Button>
        )}
      </div>

      {/* Tabel Kamar */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : rooms.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">
            Tidak ada kamar yang sesuai dengan filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">No. Kamar</th>
                  <th className="py-3 px-4">Bangunan Kos</th>
                  <th className="py-3 px-4">Lantai</th>
                  <th className="py-3 px-4">Kapasitas</th>
                  <th className="py-3 px-4">Harga Sewa / Bulan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rooms.map((room) => (
                  <tr key={room.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-gray-900">
                      Kamar {room.room_number}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{room.kost_name}</td>
                    <td className="py-3 px-4">{room.floor || '1'}</td>
                    <td className="py-3 px-4">{room.capacity || 1} orang</td>
                    <td className="py-3 px-4 font-semibold text-teal-700">
                      {formatRupiah(room.price_per_month)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={room.status} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <Link to={`/kamar/${room.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteId(room.id)}
                        disabled={room.status === 'terisi'}
                      >
                        Hapus
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Hapus Kamar"
        message="Apakah Anda yakin ingin menghapus kamar ini? Kamar yang terisi tidak dapat dihapus."
        confirmText="Hapus Kamar"
        confirmVariant="danger"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};

export default KamarListPage;

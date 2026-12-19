import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, Search, Phone, DoorOpen } from 'lucide-react';
import { getResidents } from '../../api/residents';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/format';

const PenghuniListPage = () => {
  const [residents, setResidents] = useState([]);
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKost, setSelectedKost] = useState('');
  const [statusFilter, setStatusFilter] = useState('true');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    fetchResidents();
  }, [selectedKost, statusFilter]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchResidents = async () => {
    try {
      setLoading(true);
      const res = await getResidents({
        kost_id: selectedKost || undefined,
        is_active: statusFilter !== '' ? statusFilter : undefined,
        search: search || undefined,
      });
      setResidents(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchResidents();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Penghuni</h1>
          <p className="text-sm text-gray-500 mt-1">
            Data identitas penyewa, riwayat kontrak hunian, dan kontak darurat
          </p>
        </div>
        <Link to="/penghuni/tambah">
          <Button variant="primary" icon={<Plus size={16} />}>
            Daftarkan Penghuni Baru
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[240px] flex gap-2">
          <input
            type="text"
            placeholder="Cari nama, no. HP, atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <Button type="submit" variant="secondary" size="sm">
            Cari
          </Button>
        </form>

        <div className="w-48">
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

        <div className="w-44">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="true">Penghuni Aktif</option>
            <option value="false">Sudah Keluar (History)</option>
            <option value="">Semua Status</option>
          </select>
        </div>
      </div>

      {/* Tabel Penghuni */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : residents.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">
            Tidak ada penghuni yang ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Nama Lengkap</th>
                  <th className="py-3 px-4">Nomor WhatsApp</th>
                  <th className="py-3 px-4">Kos / Kamar</th>
                  <th className="py-3 px-4">Mulai Sewa</th>
                  <th className="py-3 px-4">Status Hunian</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {residents.map((res) => (
                  <tr key={res.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{res.full_name}</div>
                      {res.email && <div className="text-xs text-gray-400">{res.email}</div>}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Phone size={14} className="text-gray-400" />
                        <span>{res.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">{res.kost_name}</div>
                      <div className="text-xs text-teal-600 font-semibold">
                        Kamar {res.room_number || '-'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {res.start_date ? formatDate(res.start_date) : '-'}
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={res.is_active ? 'aktif' : 'selesai'} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <Link to={`/penghuni/${res.id}`}>
                        <Button variant="ghost" size="sm">
                          Detail & Tagihan
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PenghuniListPage;

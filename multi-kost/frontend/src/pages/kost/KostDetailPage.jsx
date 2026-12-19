import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Phone,
  DoorOpen,
  Users,
  Plus,
  ArrowLeft,
  Wrench,
} from 'lucide-react';
import { getKostDetail } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatRupiah } from '../../utils/format';

const KostDetailPage = () => {
  const { id } = useParams();
  const [kost, setKost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('kamar');

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getKostDetail(id);
      setKost(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat detail kos.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !kost) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">
        <p className="font-semibold">Kos Tidak Ditemukan</p>
        <p className="text-sm mt-1">{error || 'Data properti tidak dapat diakses.'}</p>
        <Link to="/kos" className="inline-block mt-3">
          <Button variant="secondary" size="sm">
            Kembali ke Daftar Kos
          </Button>
        </Link>
      </div>
    );
  }

  const rooms = kost.rooms || [];
  const residents = kost.residents || [];
  const facilities = kost.facilities || [];

  return (
    <div className="space-y-6">
      {/* Header & Nav Back */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/kos" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{kost.name}</h1>
              <Badge status={kost.type} />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
              <MapPin size={14} />
              <span>{kost.address}</span>
              {kost.phone && (
                <>
                  <span>•</span>
                  <Phone size={14} />
                  <span>{kost.phone}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/kos/${kost.id}/edit`}>
            <Button variant="secondary" size="sm">
              Edit Kos
            </Button>
          </Link>
          <Link to={`/kamar/tambah?kost_id=${kost.id}`}>
            <Button variant="primary" size="sm" icon={<Plus size={16} />}>
              Tambah Kamar
            </Button>
          </Link>
        </div>
      </div>

      {/* Ringkasan Statistik Kamar Kos Ini */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
          <span className="text-xs text-gray-500 block">Total Kamar</span>
          <span className="text-xl font-bold text-gray-900 mt-1 block">{rooms.length}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
          <span className="text-xs text-gray-500 block">Kamar Terisi</span>
          <span className="text-xl font-bold text-teal-600 mt-1 block">
            {rooms.filter((r) => r.status === 'terisi').length}
          </span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
          <span className="text-xs text-gray-500 block">Kamar Kosong</span>
          <span className="text-xl font-bold text-blue-600 mt-1 block">
            {rooms.filter((r) => r.status === 'kosong').length}
          </span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
          <span className="text-xs text-gray-500 block">Dalam Perbaikan</span>
          <span className="text-xl font-bold text-amber-600 mt-1 block">
            {rooms.filter((r) => r.status === 'perbaikan').length}
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100 px-6 pt-3 gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('kamar')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'kamar'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <DoorOpen size={16} />
            Daftar Kamar ({rooms.length})
          </button>
          <button
            onClick={() => setActiveTab('penghuni')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'penghuni'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Users size={16} />
            Penghuni Aktif ({residents.length})
          </button>
          <button
            onClick={() => setActiveTab('fasilitas')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'fasilitas'
                ? 'border-teal-600 text-teal-600 font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Wrench size={16} />
            Fasilitas ({facilities.length})
          </button>
        </div>

        {/* Tab 1: Kamar */}
        {activeTab === 'kamar' && (
          <div className="p-6">
            {rooms.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">
                Belum ada data kamar di kos ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900 text-base">
                          Kamar {room.room_number}
                        </span>
                        <Badge status={room.status} />
                      </div>
                      <div className="mt-2 text-xs text-gray-500 space-y-1">
                        <div>Lantai: {room.floor || '1'}</div>
                        <div>Kapasitas: {room.capacity || 1} orang</div>
                      </div>
                      <div className="mt-3 font-semibold text-teal-700 text-sm">
                        {formatRupiah(room.price_per_month)} / bulan
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-200/60 flex items-center justify-end gap-2">
                      <Link to={`/kamar/${room.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          Edit
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Penghuni */}
        {activeTab === 'penghuni' && (
          <div className="p-6">
            {residents.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">
                Belum ada penghuni aktif di kos ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="py-3 px-4">Nama Lengkap</th>
                      <th className="py-3 px-4">Kontak / WA</th>
                      <th className="py-3 px-4">Kamar</th>
                      <th className="py-3 px-4">Mulai Sewa</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {residents.map((res) => (
                      <tr key={res.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-semibold text-gray-900">{res.full_name}</td>
                        <td className="py-3 px-4 text-gray-600">{res.phone}</td>
                        <td className="py-3 px-4">Kamar {res.room_number || '-'}</td>
                        <td className="py-3 px-4 text-xs">{res.start_date || '-'}</td>
                        <td className="py-3 px-4 text-right">
                          <Link to={`/penghuni/${res.id}`}>
                            <Button variant="ghost" size="sm">
                              Detail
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
        )}

        {/* Tab 3: Fasilitas */}
        {activeTab === 'fasilitas' && (
          <div className="p-6">
            {facilities.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">
                Belum ada data fasilitas tercatat di kos ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {facilities.map((f) => (
                  <div key={f.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900">{f.name}</span>
                      <Badge status={f.condition} />
                    </div>
                    <span className="text-xs text-gray-400 uppercase tracking-wider block mt-1">
                      Kategori: {f.category}
                    </span>
                    {f.description && (
                      <p className="mt-2 text-xs text-gray-500">{f.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default KostDetailPage;

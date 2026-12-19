import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Filter, Search } from 'lucide-react';
import { getComplaints } from '../../api/complaints';
import { getKostList } from '../../api/kost';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/format';

const KeluhanListPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKost, setSelectedKost] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [selectedKost, statusFilter]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await getComplaints({
        kost_id: selectedKost || undefined,
        status: statusFilter || undefined,
      });
      setComplaints(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Keluhan & Perbaikan Fasilitas</h1>
          <p className="text-sm text-gray-500 mt-1">
            Laporan kerusakan dari penghuni kos dan tindak lanjut perbaikan teknisi
          </p>
        </div>
      </div>

      {/* Filter Bar */}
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Semua Status</option>
            <option value="baru">Baru Masuk</option>
            <option value="diproses">Sedang Diproses</option>
            <option value="selesai">Selesai Diperbaiki</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>

        {(selectedKost || statusFilter) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedKost('');
              setStatusFilter('');
            }}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Tabel Keluhan */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : complaints.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">
            Tidak ada laporan keluhan yang sesuai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Tanggal Lapor</th>
                  <th className="py-3 px-4">Penghuni / Kamar</th>
                  <th className="py-3 px-4">Kos</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Isi Keluhan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 text-xs font-semibold text-gray-900 whitespace-nowrap">
                      {formatDate(c.submitted_at || c.created_at)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{c.resident_name}</div>
                      <div className="text-xs text-gray-500">Kamar {c.room_number || '-'}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{c.kost_name}</td>
                    <td className="py-3 px-4">
                      <span className="text-xs uppercase font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                        {c.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="line-clamp-2 text-gray-800 text-xs leading-relaxed">
                        {c.description}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={c.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`/keluhan/${c.id}`}>
                        <Button variant="ghost" size="sm">
                          Tindak Lanjut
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

export default KeluhanListPage;

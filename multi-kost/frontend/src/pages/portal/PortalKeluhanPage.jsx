import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Send, CheckCircle } from 'lucide-react';
import { getPortalComplaints, createPortalComplaint } from '../../api/portal';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/format';

const PortalKeluhanPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Lapor Keluhan
  const [category, setCategory] = useState('fasilitas');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await getPortalComplaints();
      setComplaints(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setErrorMsg('Tuliskan rincian keluhan fasilitas Anda.');
      return;
    }

    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await createPortalComplaint({ category, description });
      setSuccessMsg('Laporan keluhan Anda berhasil dikirim ke pengelola kos.');
      setDescription('');
      fetchComplaints();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal mengirim keluhan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/portal/dashboard" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Keluhan & Laporan Kerusakan</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Sampaikan kendala fasilitas kamar atau area publik kos kepada pengelola
          </p>
        </div>
      </div>

      {/* Form Kirim Keluhan Baru */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900">Form Lapor Keluhan Baru</h2>

        {successMsg && (
          <div className="p-3 bg-teal-50 border border-teal-200 text-teal-800 text-xs rounded-lg flex items-center gap-2">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kategori Masalah
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="fasilitas">Kerusakan Fasilitas (Kran, Lampu, AC, WiFi)</option>
              <option value="kebersihan">Kebersihan Area Kos</option>
              <option value="keamanan">Keamanan & Kunci</option>
              <option value="kebisingan">Kebisingan / Gangguan Ketertiban</option>
              <option value="lain">Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rincian Masalah yang Dihadapi
            </label>
            <textarea
              rows={3}
              placeholder="Jelaskan kendala secara spesifik, misal: Kran wastafel kamar mandi bocor sejak pagi..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" loading={submitting} icon={<Send size={14} />}>
              Kirimkan Laporan
            </Button>
          </div>
        </form>
      </div>

      {/* Riwayat Keluhan Penghuni */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900">Riwayat Penanganan Keluhan</h2>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <LoadingSpinner size="md" />
          </div>
        ) : complaints.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400">
            Anda belum pernah mengirimkan laporan keluhan.
          </div>
        ) : (
          <div className="space-y-4">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2 text-xs"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-semibold text-gray-900 uppercase">[{c.category}]</span>
                    <span className="text-gray-400 ml-2">
                      {formatDate(c.submitted_at || c.created_at)}
                    </span>
                  </div>
                  <Badge status={c.status} />
                </div>

                <p className="text-gray-800 text-sm leading-relaxed">{c.description}</p>

                {c.action_taken && (
                  <div className="mt-2 pt-2 border-t border-gray-200/60 bg-white p-2.5 rounded-lg text-xs text-gray-700">
                    <span className="font-bold text-teal-800 block mb-0.5">
                      Tindakan Pengelola:
                    </span>
                    {c.action_taken}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PortalKeluhanPage;

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Calculator } from 'lucide-react';
import { createBill } from '../../api/bills';
import { getKostList } from '../../api/kost';
import { getResidents } from '../../api/residents';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { formatRupiah } from '../../utils/format';

const TagihanFormPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [kosts, setKosts] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loadingResidents, setLoadingResidents] = useState(false);

  const [form, setForm] = useState({
    kost_id: searchParams.get('kost_id') || '',
    resident_id: searchParams.get('resident_id') || '',
    period_month: new Date().toISOString().slice(0, 7),
    due_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    notes: '',
  });

  const [items, setItems] = useState([
    { item_name: 'Sewa Kamar', description: 'Biaya sewa kamar bulanan', amount: 0 },
  ]);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchKosts();
  }, []);

  useEffect(() => {
    if (form.kost_id) {
      fetchResidents(form.kost_id);
    } else {
      setResidents([]);
    }
  }, [form.kost_id]);

  const fetchKosts = async () => {
    try {
      const res = await getKostList();
      setKosts(res.data.data);
      if (!form.kost_id && res.data.data.length > 0) {
        setForm((prev) => ({ ...prev, kost_id: res.data.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchResidents = async (kostId) => {
    try {
      setLoadingResidents(true);
      const res = await getResidents({ kost_id: kostId, is_active: true });
      setResidents(res.data.data);
      if (!form.resident_id && res.data.data.length > 0) {
        const first = res.data.data[0];
        setForm((prev) => ({ ...prev, resident_id: first.id }));
        // Default nominal sewa dari kontrak penghuni
        setItems([
          {
            item_name: 'Sewa Kamar',
            description: `Sewa kamar ${first.room_number || ''}`,
            amount: Number(first.monthly_rent || 0),
          },
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingResidents(false);
    }
  };

  const handleResidentChange = (e) => {
    const resId = e.target.value;
    const selected = residents.find((r) => r.id === resId);
    setForm((prev) => ({ ...prev, resident_id: resId }));
    if (selected) {
      setItems([
        {
          item_name: 'Sewa Kamar',
          description: `Sewa kamar ${selected.room_number || ''}`,
          amount: Number(selected.monthly_rent || 0),
        },
      ]);
    }
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, { item_name: '', description: '', amount: 0 }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length <= 1) return alert('Tagihan harus memiliki minimal 1 rincian biaya.');
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index][field] = field === 'amount' ? Number(value) : value;
      return updated;
    });
  };

  const totalAmount = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const validate = () => {
    const errs = {};
    if (!form.kost_id) errs.kost_id = 'Pilih properti kos.';
    if (!form.resident_id) errs.resident_id = 'Pilih penghuni kos.';
    if (!form.period_month) errs.period_month = 'Pilih periode tagihan (YYYY-MM).';
    if (!form.due_date) errs.due_date = 'Tentukan tanggal jatuh tempo.';
    if (items.some((it) => !it.item_name.trim())) {
      errs.items = 'Nama semua rincian item wajib diisi.';
    }
    if (totalAmount <= 0) {
      errs.items = 'Total tagihan harus lebih dari 0.';
    }
    return errs;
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
      await createBill({
        ...form,
        items,
      });
      navigate('/tagihan');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membuat tagihan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/tagihan" className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buat Tagihan Penghuni</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Rincikan biaya sewa kamar, listrik, air, dan utilitas lainnya
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Info Penghuni & Periode */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900">Informasi Tagihan</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bangunan Kos
              </label>
              <select
                name="kost_id"
                value={form.kost_id}
                onChange={(e) => setForm((p) => ({ ...p, kost_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {kosts.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Penghuni Ditagih
              </label>
              {loadingResidents ? (
                <div className="text-xs text-gray-400 py-2">Memuat penghuni...</div>
              ) : (
                <select
                  name="resident_id"
                  value={form.resident_id}
                  onChange={handleResidentChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {residents.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.full_name} (Kamar {r.room_number || '-'})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Periode Tagihan (Bulan)"
              type="month"
              name="period_month"
              value={form.period_month}
              onChange={(e) => setForm((p) => ({ ...p, period_month: e.target.value }))}
              error={errors.period_month}
            />

            <Input
              label="Batas Jatuh Tempo"
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
              error={errors.due_date}
            />
          </div>
        </div>

        {/* Rincian Item Tagihan */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Rincian Item Biaya</h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<Plus size={14} />}
              onClick={handleAddItem}
            >
              Tambah Rincian
            </Button>
          </div>

          {errors.items && (
            <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{errors.items}</p>
          )}

          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-gray-50 rounded-lg items-center"
              >
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Nama Item (cth: Sewa, Listrik)"
                    value={item.item_name}
                    onChange={(e) => handleItemChange(index, 'item_name', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm bg-white"
                  />
                </div>
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Keterangan opsional"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm bg-white"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    placeholder="Nominal (Rp)"
                    value={item.amount}
                    onChange={(e) => handleItemChange(index, 'amount', e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm bg-white font-mono"
                  />
                </div>
                <div className="sm:col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Kalkulasi Total */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Total Akumulasi Tagihan:</span>
            <span className="text-xl font-bold text-teal-700">{formatRupiah(totalAmount)}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link to="/tagihan">
            <Button type="button" variant="secondary">
              Batal
            </Button>
          </Link>
          <Button type="submit" variant="primary" loading={loading}>
            Simpan & Terbitkan Tagihan
          </Button>
        </div>
      </form>
    </div>
  );
};

export default TagihanFormPage;

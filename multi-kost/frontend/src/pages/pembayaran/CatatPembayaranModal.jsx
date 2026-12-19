import { useState, useEffect } from 'react';
import { createPayment } from '../../api/payments';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { formatRupiah } from '../../utils/format';

const CatatPembayaranModal = ({ isOpen, onClose, bill, onSuccess }) => {
  if (!bill) return null;

  const remaining = Number(bill.total_amount) - Number(bill.paid_amount);

  const [form, setForm] = useState({
    bill_id: bill.id,
    payment_date: new Date().toISOString().split('T')[0],
    amount: remaining,
    method: 'transfer',
    reference_number: '',
    notes: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (bill) {
      const rem = Number(bill.total_amount) - Number(bill.paid_amount);
      setForm({
        bill_id: bill.id,
        payment_date: new Date().toISOString().split('T')[0],
        amount: rem,
        method: 'transfer',
        reference_number: '',
        notes: '',
      });
      setError('');
    }
  }, [bill]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payAmount = Number(form.amount);

    if (isNaN(payAmount) || payAmount <= 0) {
      setError('Nominal pembayaran harus berupa angka lebih dari 0.');
      return;
    }

    if (payAmount > remaining) {
      setError(`Nominal pembayaran melebihi sisa tagihan (${formatRupiah(remaining)}).`);
      return;
    }

    setLoading(true);
    try {
      await createPayment(form);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mencatat pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Catat Penerimaan Pembayaran">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Info Ringkas Tagihan */}
        <div className="p-3 bg-gray-50 rounded-lg text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-500">Penghuni:</span>
            <span className="font-semibold text-gray-900">{bill.resident_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Periode Tagihan:</span>
            <span className="font-mono font-semibold">{bill.period_month}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Sisa Tagihan Saat Ini:</span>
            <span className="font-bold text-rose-600">{formatRupiah(remaining)}</span>
          </div>
        </div>

        {error && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
            {error}
          </div>
        )}

        <Input
          label="Tanggal Pembayaran Diterima"
          type="date"
          name="payment_date"
          value={form.payment_date}
          onChange={handleChange}
          required
        />

        <Input
          label="Nominal Pembayaran (Rp)"
          type="number"
          name="amount"
          value={form.amount}
          onChange={handleChange}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Metode Pembayaran
            </label>
            <select
              name="method"
              value={form.method}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="transfer">Transfer Bank</option>
              <option value="tunai">Tunai / Cash</option>
              <option value="qris">QRIS / E-Wallet</option>
              <option value="lain">Lainnya</option>
            </select>
          </div>

          <Input
            label="No. Referensi / Bukti Transfer"
            name="reference_number"
            placeholder="TRX-123..."
            value={form.reference_number}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Catatan Tambahan (Opsional)
          </label>
          <textarea
            name="notes"
            rows={2}
            placeholder="Catatan tambahan pembayaran..."
            value={form.notes}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Simpan Pembayaran
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CatatPembayaranModal;

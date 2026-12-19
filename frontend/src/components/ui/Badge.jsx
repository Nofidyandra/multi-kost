import { getStatusLabel } from '../../utils/format';

// Pemetaan status ke kelas warna Tailwind yang lembut & elegan
const colorMap = {
  lunas: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dot: 'bg-emerald-500' },
  belum_bayar: { pill: 'bg-amber-50 text-amber-700 border-amber-200/80', dot: 'bg-amber-500' },
  terlambat: { pill: 'bg-rose-50 text-rose-700 border-rose-200/80', dot: 'bg-rose-500' },
  sebagian: { pill: 'bg-orange-50 text-orange-700 border-orange-200/80', dot: 'bg-orange-500' },
  kosong: { pill: 'bg-slate-100 text-slate-600 border-slate-200/80', dot: 'bg-slate-400' },
  terisi: { pill: 'bg-sky-50 text-sky-700 border-sky-200/80', dot: 'bg-sky-500' },
  perbaikan: { pill: 'bg-orange-50 text-orange-700 border-orange-200/80', dot: 'bg-orange-500' },
  baru: { pill: 'bg-sky-50 text-sky-700 border-sky-200/80', dot: 'bg-sky-500' },
  diproses: { pill: 'bg-amber-50 text-amber-700 border-amber-200/80', dot: 'bg-amber-500' },
  selesai: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dot: 'bg-emerald-500' },
  ditolak: { pill: 'bg-rose-50 text-rose-700 border-rose-200/80', dot: 'bg-rose-500' },
  baik: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dot: 'bg-emerald-500' },
  rusak_ringan: { pill: 'bg-amber-50 text-amber-700 border-amber-200/80', dot: 'bg-amber-500' },
  rusak_berat: { pill: 'bg-rose-50 text-rose-700 border-rose-200/80', dot: 'bg-rose-500' },
  aktif: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dot: 'bg-emerald-500' },
  dibatalkan: { pill: 'bg-slate-100 text-slate-600 border-slate-200/80', dot: 'bg-slate-400' },
  putra: { pill: 'bg-sky-50 text-sky-700 border-sky-200/80', dot: 'bg-sky-500' },
  putri: { pill: 'bg-pink-50 text-pink-700 border-pink-200/80', dot: 'bg-pink-500' },
  campur: { pill: 'bg-violet-50 text-violet-700 border-violet-200/80', dot: 'bg-violet-500' },
};

// Badge status dengan warna otomatis berdasarkan nilai status
const Badge = ({ status, label, className = '' }) => {
  const style = colorMap[status] || {
    pill: 'bg-slate-100 text-slate-600 border-slate-200/80',
    dot: 'bg-slate-400',
  };
  const displayLabel = label || getStatusLabel(status) || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.pill} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {displayLabel}
    </span>
  );
};

export default Badge;
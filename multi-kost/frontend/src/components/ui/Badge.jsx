import { getStatusLabel } from '../../utils/format';

// Pemetaan status ke kelas warna Tailwind
const colorMap = {
  lunas: 'bg-green-100 text-green-700 border-green-200',
  belum_bayar: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  terlambat: 'bg-red-100 text-red-700 border-red-200',
  sebagian: 'bg-orange-100 text-orange-700 border-orange-200',
  kosong: 'bg-gray-100 text-gray-600 border-gray-200',
  terisi: 'bg-blue-100 text-blue-700 border-blue-200',
  perbaikan: 'bg-orange-100 text-orange-700 border-orange-200',
  baru: 'bg-blue-100 text-blue-700 border-blue-200',
  diproses: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  selesai: 'bg-green-100 text-green-700 border-green-200',
  ditolak: 'bg-red-100 text-red-700 border-red-200',
  baik: 'bg-green-100 text-green-700 border-green-200',
  rusak_ringan: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  rusak_berat: 'bg-red-100 text-red-700 border-red-200',
  aktif: 'bg-green-100 text-green-700 border-green-200',
  dibatalkan: 'bg-gray-100 text-gray-600 border-gray-200',
  putra: 'bg-blue-100 text-blue-700 border-blue-200',
  putri: 'bg-pink-100 text-pink-700 border-pink-200',
  campur: 'bg-purple-100 text-purple-700 border-purple-200',
};

// Badge status dengan warna otomatis berdasarkan nilai status
const Badge = ({ status, label, className = '' }) => {
  const colorClass = colorMap[status] || 'bg-gray-100 text-gray-600 border-gray-200';
  const displayLabel = label || getStatusLabel(status) || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass} ${className}`}>
      {displayLabel}
    </span>
  );
};

export default Badge;

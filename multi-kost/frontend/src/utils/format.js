// Format angka menjadi Rupiah: Rp 1.500.000
export const formatRupiah = (amount) => {
  if (!amount && amount !== 0) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Format tanggal: 27 Oktober 2026
export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

// Format tanggal pendek: 27 Okt 2026
export const formatDateShort = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// Format periode bulan: 2026-10 → Oktober 2026
export const formatPeriod = (period) => {
  if (!period) return '-';
  const [year, month] = period.split('-');
  const date = new Date(year, month - 1);
  return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};

// Label status dalam Bahasa Indonesia
export const getStatusLabel = (status) => {
  const labels = {
    lunas: 'Lunas',
    belum_bayar: 'Belum Dibayar',
    terlambat: 'Terlambat',
    sebagian: 'Dibayar Sebagian',
    kosong: 'Kosong',
    terisi: 'Terisi',
    perbaikan: 'Dalam Perbaikan',
    baru: 'Baru',
    diproses: 'Diproses',
    selesai: 'Selesai',
    ditolak: 'Ditolak',
    baik: 'Baik',
    rusak_ringan: 'Rusak Ringan',
    rusak_berat: 'Rusak Berat',
    aktif: 'Aktif',
    dibatalkan: 'Dibatalkan',
    putra: 'Putra',
    putri: 'Putri',
    campur: 'Campur'
  };
  return labels[status] || status;
};

// Export data ke file CSV
export const exportToCSV = (data, filename) => {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(h => `"${row[h] ?? ''}"`).join(','))
  ].join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// Truncate teks panjang dengan ellipsis
export const truncate = (text, maxLength = 50) => {
  if (!text) return '-';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

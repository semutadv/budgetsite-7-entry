// SakuRumah data: the example household, its budget plan and its November
// transactions. These are illustrative figures for a fictional family, shown
// so every tool on the site has real numbers to work with; the visitor's own
// numbers replace them as soon as they start typing.

const HOUSEHOLD = {
  name: 'Keluarga Rahma',
  members: 'Budi & Sari + 2 anak',
  month: 'November 2026',
  income: 8500000,
  incomeLabel: 'Gaji Budi + usaha Sari',
};

// The 50/30/20 rule: 50% needs, 30% wants, 20% savings. The plan below is
// the family's own allocation, compared against the rule on the planner page.
const RULE_503020 = { needs: 50, wants: 30, savings: 20 };

const GROUPS = [
  { id: 'needs', label: 'Kebutuhan', rule: 50, color: '#0e6b6b' },
  { id: 'wants', label: 'Keinginan', rule: 30, color: '#e8a13a' },
  { id: 'savings', label: 'Tabungan & tujuan', rule: 20, color: '#5b7fa6' },
];

const CATEGORIES = [
  { id: 'makan', group: 'needs', label: 'Makan & belanja', plan: 2000000 },
  { id: 'rumah', group: 'needs', label: 'Rumah (listrik, air, internet)', plan: 900000 },
  { id: 'transport', group: 'needs', label: 'Transport', plan: 800000 },
  { id: 'kesehatan', group: 'needs', label: 'Kesehatan', plan: 300000 },
  { id: 'pendidikan', group: 'needs', label: 'Pendidikan anak', plan: 600000 },
  { id: 'hiburan', group: 'wants', label: 'Hiburan', plan: 400000 },
  { id: 'jajan', group: 'wants', label: 'Jajan & nongkrong', plan: 350000 },
  { id: 'langganan', group: 'wants', label: 'Langganan (streaming, dll)', plan: 250000 },
  { id: 'darurat', group: 'savings', label: 'Dana darurat', plan: 1200000 },
  { id: 'liburan', group: 'savings', label: 'Tabungan liburan', plan: 300000 },
  { id: 'investasi', group: 'savings', label: 'Investasi', plan: 400000 },
];

const SAMPLE_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Gaji Budi', cat: 'income', amount: 6500000 },
  { id: 't02', date: '2026-11-02', desc: 'Belanja mingguan pasar', cat: 'makan', amount: -520000 },
  { id: 't03', date: '2026-11-03', desc: 'Token listrik', cat: 'rumah', amount: -310000 },
  { id: 't04', date: '2026-11-04', desc: 'Bensin motor', cat: 'transport', amount: -150000 },
  { id: 't05', date: '2026-11-05', desc: 'Usaha Sari (kue)', cat: 'income', amount: 2000000 },
  { id: 't06', date: '2026-11-06', desc: 'SPP anak', cat: 'pendidikan', amount: -600000 },
  { id: 't07', date: '2026-11-08', desc: 'Internet rumah', cat: 'rumah', amount: -350000 },
  { id: 't08', date: '2026-11-09', desc: 'Belanja mingguan pasar', cat: 'makan', amount: -480000 },
  { id: 't09', date: '2026-11-10', desc: 'Nonton bioskop keluarga', cat: 'hiburan', amount: -220000 },
  { id: 't10', date: '2026-11-12', desc: 'Dana darurat (transfer)', cat: 'darurat', amount: -1200000 },
  { id: 't11', date: '2026-11-14', desc: 'Obat & vitamin', cat: 'kesehatan', amount: -180000 },
  { id: 't12', date: '2026-11-15', desc: 'Langganan streaming', cat: 'langganan', amount: -149000 },
  { id: 't13', date: '2026-11-16', desc: 'Belanja mingguan pasar', cat: 'makan', amount: -510000 },
  { id: 't14', date: '2026-11-18', desc: 'Ojek & parkir', cat: 'transport', amount: -120000 },
  { id: 't15', date: '2026-11-20', desc: 'Jajan akhir pekan', cat: 'jajan', amount: -160000 },
  { id: 't16', date: '2026-11-22', desc: 'Tabungan liburan', cat: 'liburan', amount: -300000 },
  { id: 't17', date: '2026-11-24', desc: 'Investasi reksa dana', cat: 'investasi', amount: -400000 },
  { id: 't18', date: '2026-11-25', desc: 'Belanja mingguan pasar', cat: 'makan', amount: -495000 },
];

const SAMPLE_GOALS = [
  { id: 'g1', name: 'Dana darurat', target: 10000000, saved: 3250000, note: 'Target 6x pengeluaran pokok' },
  { id: 'g2', name: 'Liburan keluarga', target: 5000000, saved: 1200000, note: 'Rencana berangkat Juni 2027' },
  { id: 'g3', name: 'Laptop anak', target: 7500000, saved: 2100000, note: 'Untuk sekolah, butuh sebelum 2027' },
];

const PAGES = [
  { hash: '#/', title: 'Dasbor', label: 'Dasbor' },
  { hash: '#/anggaran', title: 'Anggaran', label: 'Anggaran' },
  { hash: '#/transaksi', title: 'Transaksi', label: 'Transaksi' },
  { hash: '#/tujuan', title: 'Tujuan', label: 'Tujuan' },
  { hash: '#/panduan', title: 'Panduan', label: 'Panduan' },
];

function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

function groupById(id) {
  return GROUPS.find((g) => g.id === id) || null;
}

function formatRp(n) {
  const sign = n < 0 ? '−' : '';
  return sign + 'Rp' + Math.abs(n).toLocaleString('id-ID');
}

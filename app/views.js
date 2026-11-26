// SakuRumah views: hash router and one renderer per page. All tools read
// and write the shared store, so every control updates the numbers live.

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function moneyInput(value) {
  const input = document.createElement('input');
  input.type = 'number';
  input.min = '0';
  input.step = '1000';
  input.value = String(value);
  input.className = 'money-input';
  input.inputMode = 'numeric';
  return input;
}

function kpiCard(big, label, sub) {
  const card = el('article', 'kpi');
  card.append(el('div', 'kpi-big', big), el('div', 'kpi-label', label), el('div', 'kpi-sub', sub));
  return card;
}

function sectionTitle(title, intro) {
  const head = el('div', 'page-head');
  head.append(el('h1', '', title));
  if (intro) head.append(el('p', 'lede', intro));
  return head;
}

function groupSlices(t) {
  return GROUPS.map((g) => ({ label: g.label, value: t.byGroup[g.id], color: g.color }));
}

function renderDashboard() {
  const root = el('div', 'page');
  root.appendChild(sectionTitle(`Dasbor ${HOUSEHOLD.month}`, `${HOUSEHOLD.name} · ${HOUSEHOLD.members} · Penghasilan ${formatRp(state.income)} per bulan. Angka contoh — ubah di halaman Anggaran & Transaksi.`));
  const t = totals();
  const kpis = el('div', 'kpi-grid');
  kpis.append(
    kpiCard(formatRp(t.income), 'Pemasukan bulan ini', 'gaji + usaha'),
    kpiCard(formatRp(t.spent), 'Pengeluaran tercatat', `${state.transactions.filter((x) => x.cat !== 'income').length} transaksi`),
    kpiCard(formatRp(t.left), t.left >= 0 ? 'Sisa bulan ini' : 'Lebih dari pemasukan', t.left >= 0 ? 'belum dialokasikan ke tujuan' : 'pengeluaran melebihi pemasukan'),
  );
  root.appendChild(kpis);

  const grid = el('div', 'two-col');
  const c1 = el('section', 'card');
  c1.append(el('h2', '', 'Ke mana uang pergi'), el('p', 'card-sub', 'Pengeluaran November 2026 per kelompok.'));
  c1.appendChild(donutChart(groupSlices(t), { center: formatRp(t.spent), centerSub: 'total keluar', label: 'Pengeluaran per kelompok' }));
  const c2 = el('section', 'card');
  c2.append(el('h2', '', 'Aturan 50/30/20'), el('p', 'card-sub', 'Rencana vs kenyataan bulan ini.'));
  const rows = GROUPS.map((g) => {
    const planned = plannedByGroup()[g.id];
    return { label: `${g.label} (target ${g.rule}%)`, plan: planned, actual: t.byGroup[g.id], color: g.color };
  });
  c2.appendChild(planBars(rows));
  const verdict = el('p', 'verdict');
  const needsPct = Math.round((t.byGroup.needs / Math.max(t.spent, 1)) * 100);
  verdict.textContent = needsPct > 55
    ? `Kebutuhan memakan ${needsPct}% pengeluaran — di atas target 50%. Cek kategori Makan & Transport di halaman Anggaran.`
    : `Kebutuhan ${needsPct}% dari pengeluaran — masih dalam jalur target 50%. Tabungan berjalan ${formatRp(t.byGroup.savings)} bulan ini.`;
  c2.appendChild(verdict);
  grid.append(c1, c2);
  root.appendChild(grid);

  const goals = el('section', 'card');
  goals.append(el('h2', '', 'Tujuan menabung'), el('p', 'card-sub', 'Tiga tujuan keluarga — lihat detailnya di halaman Tujuan.'));
  const gwrap = el('div', 'goal-mini');
  for (const g of state.goals) {
    const pct = Math.round((g.saved / g.target) * 100);
    const item = el('div', 'goal-mini-item');
    item.append(el('div', 'goal-mini-name', g.name), el('div', 'goal-mini-nums', `${formatRp(g.saved)} dari ${formatRp(g.target)} · ${pct}%`));
    const track = el('div', 'goal-track');
    const fill = el('div', 'goal-fill');
    fill.style.width = `${Math.min(pct, 100)}%`;
    track.appendChild(fill);
    item.appendChild(track);
    gwrap.appendChild(item);
  }
  goals.appendChild(gwrap);
  const more = el('p', '');
  const a = el('a', '', 'Kelola tujuan & tambah tabungan →');
  a.href = '#/tujuan';
  more.appendChild(a);
  goals.appendChild(more);
  root.appendChild(goals);

  const recent = el('section', 'card');
  recent.append(el('h2', '', 'Transaksi terakhir'));
  const list = el('ul', 'tx-mini');
  const last = [...state.transactions].sort((x, y) => (x.date < y.date ? 1 : -1)).slice(0, 5);
  for (const tx of last) {
    const li = el('li', '');
    const cat = tx.cat === 'income' ? 'Pemasukan' : (categoryById(tx.cat)?.label || tx.cat);
    li.append(el('span', 'tx-date', tx.date.slice(5)), el('span', 'tx-desc', `${tx.desc} · ${cat}`), el('span', tx.amount < 0 ? 'tx-amt out' : 'tx-amt in', formatRp(tx.amount)));
    list.appendChild(li);
  }
  recent.appendChild(list);
  const all = el('p', '');
  const a2 = el('a', '', 'Lihat semua transaksi →');
  a2.href = '#/transaksi';
  all.appendChild(a2);
  recent.appendChild(all);
  root.appendChild(recent);
  return root;
}

function renderAnggaran() {
  const root = el('div', 'page');
  root.appendChild(sectionTitle('Anggaran bulanan', 'Atur rencana pengeluaran per kategori. Total rencana dibandingkan dengan penghasilan — sisanya adalah ruang untuk menabung lebih.'));

  const incomeCard = el('section', 'card');
  incomeCard.append(el('h2', '', 'Penghasilan bulanan'));
  const incomeRow = el('div', 'income-row');
  incomeRow.append(el('label', '', 'Penghasilan keluarga (Rp / bulan)'));
  const incomeIn = moneyInput(state.income);
  incomeIn.addEventListener('change', () => {
    setIncome(Number(incomeIn.value));
    render();
  });
  incomeRow.appendChild(incomeIn);
  incomeCard.append(incomeRow, el('p', 'card-sub', HOUSEHOLD.incomeLabel + '. Perubahan tersimpan otomatis di peramban ini.'));
  root.appendChild(incomeCard);

  const summary = el('div', 'plan-summary');
  const total = plannedTotal();
  const left = state.income - total;
  summary.append(
    kpiCard(formatRp(state.income), 'Penghasilan', 'per bulan'),
    kpiCard(formatRp(total), 'Total rencana', `${Math.round((total / Math.max(state.income, 1)) * 100)}% dari penghasilan`),
    kpiCard(formatRp(left), left >= 0 ? 'Belum dialokasikan' : 'Rencana melebihi penghasilan', left >= 0 ? 'bisa ditambah ke tabungan' : 'kurangi salah satu kategori'),
  );
  root.appendChild(summary);

  for (const group of GROUPS) {
    const card = el('section', 'card');
    const planned = plannedByGroup()[group.id];
    const pct = Math.round((planned / Math.max(state.income, 1)) * 100);
    card.append(el('h2', '', `${group.label} — ${formatRp(planned)} (${pct}% dari penghasilan, target ${group.rule}%)`));
    const table = el('div', 'plan-table');
    for (const cat of CATEGORIES.filter((c) => c.group === group.id)) {
      const row = el('div', 'plan-edit-row');
      row.append(el('label', 'plan-edit-label', cat.label));
      const input = moneyInput(state.plans[cat.id]);
      input.setAttribute('aria-label', `Rencana ${cat.label}`);
      input.addEventListener('change', () => {
        setPlan(cat.id, Number(input.value));
        render();
      });
      row.appendChild(input);
      table.appendChild(row);
    }
    card.appendChild(table);
    root.appendChild(card);
  }

  const tip = el('section', 'card');
  tip.append(el('h2', '', 'Cara memakai aturan 50/30/20'), el('p', '', 'Bagi penghasilan: 50% kebutuhan (makan, rumah, transport), 30% keinginan (hiburan, jajan), 20% tabungan & tujuan. Keluarga Rahma saat ini di 54% kebutuhan — sedikit di atas target, karena SPP dan token listrik jatuh di bulan yang sama. Geser angka di atas dan lihat totalnya berubah langsung.'));
  root.appendChild(tip);
  return root;
}

function renderTransaksi() {
  const root = el('div', 'page');
  root.appendChild(sectionTitle('Transaksi', 'Catat setiap uang masuk dan keluar. Daftar di bawah ini tersimpan di peramban — tutup lalu buka lagi, datanya tetap ada.'));
  const t = totals();
  const kpis = el('div', 'kpi-grid');
  kpis.append(
    kpiCard(formatRp(t.income), 'Masuk', 'bulan ini'),
    kpiCard(formatRp(t.spent), 'Keluar', 'bulan ini'),
    kpiCard(formatRp(t.left), 'Sisa', 'pemasukan − pengeluaran'),
  );
  root.appendChild(kpis);

  const form = el('section', 'card');
  form.append(el('h2', '', 'Tambah transaksi'));
  const grid = el('div', 'form-grid');
  const dateIn = document.createElement('input');
  dateIn.type = 'date';
  dateIn.value = '2026-11-26';
  dateIn.className = 'field';
  const descIn = document.createElement('input');
  descIn.type = 'text';
  descIn.placeholder = 'Keterangan, mis. Belanja pasar';
  descIn.className = 'field';
  const catSel = document.createElement('select');
  catSel.className = 'field';
  const optIncome = document.createElement('option');
  optIncome.value = 'income';
  optIncome.textContent = 'Pemasukan';
  catSel.appendChild(optIncome);
  for (const c of CATEGORIES) {
    const o = document.createElement('option');
    o.value = c.id;
    o.textContent = c.label;
    catSel.appendChild(o);
  }
  const amtIn = document.createElement('input');
  amtIn.type = 'number';
  amtIn.min = '0';
  amtIn.step = '1000';
  amtIn.placeholder = 'Jumlah (Rp)';
  amtIn.className = 'field';
  const addBtn = el('button', 'btn', 'Tambah');
  addBtn.type = 'button';
  const msg = el('p', 'form-msg', '');
  addBtn.addEventListener('click', () => {
    const amount = Math.round(Number(amtIn.value));
    const desc = descIn.value.trim();
    if (!desc || !amount || amount <= 0 || !dateIn.value) {
      msg.textContent = 'Isi tanggal, keterangan, dan jumlah lebih dari Rp0.';
      return;
    }
    addTransaction({ date: dateIn.value, desc, cat: catSel.value, amount: catSel.value === 'income' ? amount : -amount });
    descIn.value = '';
    amtIn.value = '';
    msg.textContent = 'Transaksi ditambahkan.';
    render();
  });
  grid.append(dateIn, descIn, catSel, amtIn, addBtn);
  form.append(grid, msg);
  root.appendChild(form);

  const listCard = el('section', 'card');
  listCard.append(el('h2', '', 'Semua transaksi'));
  const filterRow = el('div', 'filter-row');
  filterRow.append(el('label', '', 'Saring kategori:'));
  const filter = document.createElement('select');
  filter.className = 'field';
  const allOpt = document.createElement('option');
  allOpt.value = '';
  allOpt.textContent = 'Semua';
  filter.appendChild(allOpt);
  const incOpt = document.createElement('option');
  incOpt.value = 'income';
  incOpt.textContent = 'Pemasukan';
  filter.appendChild(incOpt);
  for (const c of CATEGORIES) {
    const o = document.createElement('option');
    o.value = c.id;
    o.textContent = c.label;
    filter.appendChild(o);
  }
  filterRow.appendChild(filter);
  listCard.appendChild(filterRow);
  const list = el('ul', 'tx-list');
  const drawList = (catId) => {
    list.replaceChildren();
    const rows = [...state.transactions]
      .filter((x) => !catId || x.cat === catId)
      .sort((x, y) => (x.date < y.date ? 1 : -1));
    if (!rows.length) {
      list.appendChild(el('li', 'tx-empty', 'Tidak ada transaksi untuk kategori ini.'));
      return;
    }
    for (const tx of rows) {
      const li = el('li', 'tx-row');
      const cat = tx.cat === 'income' ? 'Pemasukan' : (categoryById(tx.cat)?.label || tx.cat);
      const del = el('button', 'btn-del', 'Hapus');
      del.type = 'button';
      del.setAttribute('aria-label', `Hapus ${tx.desc}`);
      del.addEventListener('click', () => {
        removeTransaction(tx.id);
        render();
      });
      li.append(el('span', 'tx-date', tx.date.slice(5)), el('span', 'tx-desc', `${tx.desc} · ${cat}`), el('span', tx.amount < 0 ? 'tx-amt out' : 'tx-amt in', formatRp(tx.amount)), del);
      list.appendChild(li);
    }
  };
  filter.addEventListener('change', () => drawList(filter.value));
  drawList('');
  listCard.appendChild(list);
  root.appendChild(listCard);

  const reset = el('p', 'reset-line');
  const resetBtn = el('button', 'btn-ghost', 'Kembalikan data contoh');
  resetBtn.type = 'button';
  resetBtn.addEventListener('click', () => {
    state = resetState();
    render();
  });
  reset.append(resetBtn, document.createTextNode(' Menghapus semua perubahan dan mengembalikan transaksi contoh Keluarga Rahma.'));
  root.appendChild(reset);
  return root;
}

function renderTujuan() {
  const root = el('div', 'page');
  root.appendChild(sectionTitle('Tujuan menabung', 'Tiga tujuan keluarga — masing-masing dengan target, progres, dan tombol untuk menambah tabungan. Menabung terasa nyata kalau ada namanya.'));
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const kpis = el('div', 'kpi-grid');
  kpis.append(
    kpiCard(formatRp(totalSaved), 'Total terkumpul', `${state.goals.length} tujuan aktif`),
    kpiCard(formatRp(totalTarget), 'Total target', 'semua tujuan'),
    kpiCard(`${Math.round((totalSaved / Math.max(totalTarget, 1)) * 100)}%`, 'Progres gabungan', 'dari semua target'),
  );
  root.appendChild(kpis);

  for (const goal of state.goals) {
    const pct = Math.round((goal.saved / goal.target) * 100);
    const card = el('section', 'card');
    card.append(el('h2', '', goal.name), el('p', 'card-sub', goal.note));
    const nums = el('div', 'goal-nums', `${formatRp(goal.saved)} dari ${formatRp(goal.target)} · ${pct}% · kurang ${formatRp(Math.max(goal.target - goal.saved, 0))}`);
    const track = el('div', 'goal-track big');
    const fill = el('div', 'goal-fill');
    fill.style.width = `${Math.min(pct, 100)}%`;
    track.appendChild(fill);
    card.append(nums, track);
    const addRow = el('div', 'goal-add');
    const amtIn = moneyInput(100000);
    amtIn.setAttribute('aria-label', `Tambah tabungan ${goal.name}`);
    const btn = el('button', 'btn', 'Tambah tabungan');
    btn.type = 'button';
    const msg = el('span', 'form-msg', '');
    btn.addEventListener('click', () => {
      const amount = Math.round(Number(amtIn.value));
      if (!amount || amount <= 0) {
        msg.textContent = 'Masukkan jumlah lebih dari Rp0.';
        return;
      }
      addToGoal(goal.id, amount);
      msg.textContent = `Ditambahkan ${formatRp(amount)}.`;
      render();
    });
    addRow.append(amtIn, btn, msg);
    card.appendChild(addRow);
    root.appendChild(card);
  }

  const newGoal = el('section', 'card');
  newGoal.append(el('h2', '', 'Buat tujuan baru'));
  const grid = el('div', 'form-grid');
  const nameIn = document.createElement('input');
  nameIn.type = 'text';
  nameIn.placeholder = 'Nama tujuan, mis. Umrah';
  nameIn.className = 'field';
  const targetIn = document.createElement('input');
  targetIn.type = 'number';
  targetIn.min = '0';
  targetIn.step = '100000';
  targetIn.placeholder = 'Target (Rp)';
  targetIn.className = 'field';
  const createBtn = el('button', 'btn', 'Buat tujuan');
  createBtn.type = 'button';
  const msg2 = el('p', 'form-msg', '');
  createBtn.addEventListener('click', () => {
    const name = nameIn.value.trim();
    const target = Math.round(Number(targetIn.value));
    if (!name || !target || target <= 0) {
      msg2.textContent = 'Isi nama tujuan dan target lebih dari Rp0.';
      return;
    }
    addGoal(name, target);
    nameIn.value = '';
    targetIn.value = '';
    msg2.textContent = `Tujuan “${name}” dibuat.`;
    render();
  });
  grid.append(nameIn, targetIn, createBtn);
  newGoal.append(grid, msg2);
  root.appendChild(newGoal);
  return root;
}

function renderPanduan() {
  const root = el('div', 'page');
  root.appendChild(sectionTitle('Panduan anggaran rumah tangga', 'Lima langkah yang dipakai Keluarga Rahma — dan bisa dipakai keluarga mana pun, berapa pun penghasilannya.'));
  const steps = el('ol', 'guide-steps');
  const items = [
    ['1. Catat penghasilan bersih', 'Jumlahkan semua pemasukan tetap per bulan — gaji setelah potongan, ditambah usaha sampingan. Keluarga Rahma: Rp8.500.000.'],
    ['2. Bagi dengan 50/30/20', '50% kebutuhan, 30% keinginan, 20% tabungan. Untuk Rp8.500.000: Rp4.250.000 / Rp2.550.000 / Rp1.700.000. Bukan hukum — patokan awal yang sehat.'],
    ['3. Rencanakan sebelum belanja', 'Tulis anggaran per kategori di awal bulan (halaman Anggaran), bukan di akhir bulan saat uang sudah habis.'],
    ['4. Catat setiap transaksi', 'Satu menit per struk di halaman Transaksi. Tanpa catatan, kebocoran terbesar — jajan dan langganan — tidak pernah terlihat.'],
    ['5. Beri nama pada tabungan', '“Dana darurat” menabung lebih disiplin daripada “sisa uang”. Buat tujuan di halaman Tujuan, lalu isi sedikit demi sedikit.'],
  ];
  for (const [b, rest] of items) {
    const li = el('li', '');
    li.append(el('strong', '', b + ' — '), document.createTextNode(rest));
    steps.appendChild(li);
  }
  root.appendChild(steps);

  const example = el('section', 'card');
  example.append(el('h2', '', 'Contoh: anggaran Keluarga Rahma'), el('p', 'card-sub', 'Penghasilan Rp8.500.000 per bulan.'));
  example.appendChild(planBars(GROUPS.map((g) => {
    const planned = plannedByGroup()[g.id];
    const target = Math.round((state.income * g.rule) / 100);
    return { label: `${g.label} (target 50/30/20: ${formatRp(target)})`, plan: target, actual: planned, color: g.color };
  })));
  example.appendChild(el('p', '', 'Rencana keluarga saat ini: kebutuhan Rp4.600.000 (54%), keinginan Rp1.000.000 (12%), tabungan Rp1.900.000 (22%). Keinginan di bawah target karena hiburan dipangkas — selisihnya dialihkan ke dana darurat.'));
  root.appendChild(example);

  const tips = el('section', 'card');
  tips.append(el('h2', '', 'Kebiasaan kecil yang menghemat besar'));
  const list = el('ul', 'tips-list');
  for (const tip of [
    'Belanja mingguan dengan daftar — Keluarga Rahma menghabiskan rata-rata Rp500.000 per minggu untuk makan.',
    'Audit langganan tiap 3 bulan: yang tidak dibuka 30 hari, berhenti.',
    'Pisahkan rekening tabungan dari rekening belanja — yang tidak terlihat, tidak terbelanjakan.',
    'Dana darurat dulu, liburan kemudian: target 3–6x pengeluaran pokok sebelum menabung untuk senang-senang.',
    'Rayakan kemajuan kecil: setiap Rp1 juta terkumpul, keluarga makan malam bersama — dari anggaran hiburan.',
  ]) list.appendChild(el('li', '', tip));
  tips.appendChild(list);
  root.appendChild(tips);
  return root;
}

const ROUTES = {
  '#/': renderDashboard,
  '#/anggaran': renderAnggaran,
  '#/transaksi': renderTransaksi,
  '#/tujuan': renderTujuan,
  '#/panduan': renderPanduan,
};

function currentRoute() {
  const hash = window.location.hash || '#/';
  return ROUTES[hash] ? hash : '#/';
}

function render() {
  const main = document.getElementById('main');
  main.replaceChildren();
  const route = currentRoute();
  main.appendChild(ROUTES[route]());
  for (const link of document.querySelectorAll('.nav-link')) {
    link.classList.toggle('active', link.getAttribute('href') === route);
    if (link.getAttribute('href') === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const title = PAGES.find((p) => p.hash === route)?.title || 'Dasbor';
  document.title = `SakuRumah — ${title} · Anggaran Rumah Tangga`;
  window.scrollTo(0, 0);
}

// SakuRumah boot: navigation and routing. Pages live in views.js; this file
// only wires them up.

function buildNav() {
  const nav = document.getElementById('nav');
  for (const page of PAGES) {
    const a = document.createElement('a');
    a.className = 'nav-link';
    a.href = page.hash;
    a.textContent = page.label;
    nav.appendChild(a);
  }
}

function buildFooter() {
  const foot = document.getElementById('foot-note');
  foot.textContent = 'SakuRumah — perencana anggaran rumah tangga. Data contoh Keluarga Rahma tersimpan di peramban ini saja; tidak ada data yang dikirim ke mana pun.';
}

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', () => {
  buildNav();
  buildFooter();
  render();
});

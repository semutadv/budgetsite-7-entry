# SakuRumah — Anggaran Rumah Tangga

Perencana anggaran rumah tangga yang benar-benar bekerja: dasbor, anggaran 50/30/20, pencatatan transaksi, dan tujuan menabung — semuanya interaktif dan tersimpan di peramban. Situs statis yang bekerja luring di desktop dan ponsel, tanpa permintaan jaringan.

[![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/semutadv/budgetsite-7-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/semutadv/budgetsite-7-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

## Isinya

- **Dasbor** — pemasukan, pengeluaran, dan sisa bulan ini; diagram pengeluaran per kelompok; perbandingan rencana vs kenyataan 50/30/20; progres tujuan; transaksi terakhir.
- **Anggaran** — atur penghasilan dan rencana per kategori; total rencana dan sisa yang belum dialokasikan terhitung langsung.
- **Transaksi** — tambah dan hapus pemasukan/pengeluaran, saring per kategori; tersimpan otomatis di localStorage.
- **Tujuan** — dana darurat, liburan, laptop anak: tambah tabungan, buat tujuan baru, lihat progres.
- **Panduan** — aturan 50/30/20 dalam lima langkah, contoh anggaran Keluarga Rahma, dan kebiasaan hemat.

## Data contoh

Keluarga Rahma (fiktif): penghasilan Rp8.500.000/bulan, 18 transaksi November 2026. Semua angka contoh bisa diganti — ubah di Anggaran & Transaksi, dan situs mengingatnya.

## Menjalankan

```sh
node serve.ts        # buka http://localhost:8080
```

`main.ts` menyalin `app/` dan `screenshots/` ke `/output` (atau `MAKEFUN_OUTPUT_DIR`) dan menulis `dossier.json`.

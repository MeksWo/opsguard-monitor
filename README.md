<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/header-light.svg" />
  <img src="assets/header-dark.svg" alt="OpsGuard Monitor" width="100%" />
</picture>

<p align="center">
  <a href="#preview">Preview</a> &nbsp;·&nbsp;
  <a href="#alur-data--sinkronisasi">Arsitektur</a> &nbsp;·&nbsp;
  <a href="#konfigurasi-script-properties">Konfigurasi</a> &nbsp;·&nbsp;
  <a href="#deploy">Deploy</a>
</p>

Dashboard pencatatan insiden operasional dan analitik downtime berbasis **Google Apps Script**, **Chart.js**, dan **Leaflet** (OpenStreetMap). Data disimpan per tahun pada tab `DATA_INSIDEN_<YEAR>` (19 kolom) yang juga dipakai langsung oleh modul Incident Auto-Recap di [`wa-ops-bot-suite`](https://github.com/MeksWo/wa-ops-bot-suite).

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Multi-Chart Analytics (Chart.js)</strong><br />
      Ganti tampilan Bar, Doughnut, dan Pie secara langsung berdasarkan tim penanganan (<code>UNIT_TIM</code>) maupun kategori akar masalah.
    </td>
    <td width="50%" valign="top">
      <strong>Import Teks WhatsApp (<code>Import WA</code>)</strong><br />
      Tempel laporan mentah <code>INFO INSIDEN</code> atau format garis miring untuk mengekstrak tanggal, zona, tag aset (<code>SERVER</code>, <code>ROUTER</code>, <code>SWITCH</code>, <code>HVAC</code>, <code>UPS</code>, <code>CCTV</code>, <code>NODE</code>), dan penyebab gangguan.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Pemilih Lokasi Leaflet + OSM</strong><br />
      Cari titik lokasi lewat Nominatim, ambil koordinat GPS browser, dan simpan tautan langsung ke Google Maps.
    </td>
    <td width="50%" valign="top">
      <strong>Partisi Tahunan &amp; <code>LockService</code></strong><br />
      Membaca lintas tab (<code>DATA_INSIDEN_2026</code>, <code>2025</code>), membuat header 19 kolom otomatis saat penulisan pertama, dan mengunci proses simpan/hapus massal.
    </td>
  </tr>
</table>

## Preview

<p align="center">
  <img src="assets/preview.png" alt="OpsGuard Monitor Dashboard Preview" width="100%" />
</p>

## Alur Data & Sinkronisasi

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/flow-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/flow-light.svg" />
  <img src="assets/flow-dark.svg" alt="OpsGuard Monitor Data & Sync Pipeline" width="100%" />
</picture>

## Konfigurasi (`Script Properties`)

Atur di **Project Settings → Script Properties** Google Apps Script:

| Key | Wajib | Contoh / Default | Keterangan |
| :--- | :---: | :--- | :--- |
| `SPREADSHEET_URL` | Ya | `https://docs.google.com/spreadsheets/d/...` | URL Google Sheets target (bisa disamakan dengan `wa-ops-bot-suite`) |
| `SPREADSHEET_ID` | Opsional | `1AbC...xyz` | Alternatif jika `SPREADSHEET_URL` tidak diisi |
| `PHOTO_FOLDER_NAME` | Tidak | `FOTO_INSIDEN` | Nama folder Google Drive untuk foto insiden terkompresi `480px` |

<details>
<summary><strong>Struktur Repo &amp; Data Contoh (Dummy)</strong></summary>

```text
opsguard-monitor/
├── assets/
├── sample-data/
│   └── DATA_INSIDEN_2026.csv   # Contoh skema 19 kolom (data dummy)
├── src/
│   ├── Kode.gs                 # CRUD Google Sheets (LockService) & upload foto Drive
│   └── Index.html              # SPA Tailwind, Chart.js, Leaflet & parser Import WA
└── appsscript.json
```

</details>

## Deploy

1. Siapkan Google Spreadsheet (atau pakai Spreadsheet yang sama dengan `wa-ops-bot-suite`).
2. Buat project di [script.google.com](https://script.google.com/) dan masukkan file dari `src/` beserta `appsscript.json` (atau pakai `clasp push` dengan `--rootDir src`).
3. Tambahkan `SPREADSHEET_URL` (atau `SPREADSHEET_ID`) di **Project Settings → Script Properties**.
4. Deploy sebagai **Web app** (*Execute as: Me*).

---

<p align="center">
  <sub><a href="LICENSE">MIT License</a> · <a href="https://github.com/MeksWo">github.com/MeksWo</a></sub>
</p>

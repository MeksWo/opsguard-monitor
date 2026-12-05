# OpsGuard Monitor

Dashboard pencatatan insiden operasional dan analitik downtime berbasis **Google Apps Script**, **Chart.js**, dan **Leaflet** (OpenStreetMap).

Data disimpan per tahun pada tab `DATA_INSIDEN_<YEAR>` (19 kolom) di Google Sheets. Skema ini sama persis dengan modul Incident Auto-Recap di [`wa-ops-bot-suite`](https://github.com/MeksWo/wa-ops-bot-suite), jadi laporan yang masuk dari chat WhatsApp bisa langsung terbaca di dashboard ini.

![OpsGuard Monitor](assets/preview.png)

## Ringkasan Fitur

- **Grafik interaktif (Chart.js):** tampilan Bar, Doughnut, dan Pie berdasarkan tim penanganan (`UNIT_TIM`) serta kategori penyebab gangguan.
- **Import teks WhatsApp (`Import WA`):** tempel laporan mentah berformat `INFO INSIDEN` atau baris berpemisah `/` untuk mengekstrak tanggal, zona, tag aset (`SERVER`, `ROUTER`, `SWITCH`, `HVAC`, `UPS`, `CCTV`, `NODE`), dan akar masalah secara otomatis.
- **Pemilih koordinat peta (Leaflet + OSM):** cari lokasi lewat Nominatim, ambil koordinat dari browser, dan simpan tautan langsung ke Google Maps.
- **Partisi tahunan & `LockService`:** membaca lintas tab tahun (`DATA_INSIDEN_2026`, `DATA_INSIDEN_2025`), membuat header 19 kolom otomatis saat penulisan pertama, dan mengunci proses simpan/hapus massal agar tidak bentrok.
- **Foto & ekspor:** foto lapangan dikompresi ke JPEG `480px` di Google Drive; rekap bisa diekspor ke PDF landscape maupun CSV.

## Konfigurasi (`Script Properties`)

Atur di **Project Settings → Script Properties** Google Apps Script:

| Key | Wajib | Contoh / Default | Keterangan |
| :--- | :---: | :--- | :--- |
| `SPREADSHEET_URL` | Ya | `https://docs.google.com/spreadsheets/d/...` | URL Google Sheets target (bisa disamakan dengan `wa-ops-bot-suite`) |
| `SPREADSHEET_ID` | Opsional | `1AbC...xyz` | Alternatif jika `SPREADSHEET_URL` tidak diisi |
| `PHOTO_FOLDER_NAME` | Tidak | `FOTO_INSIDEN` | Nama folder Google Drive untuk foto insiden |

## Struktur Repo

```text
opsguard-monitor/
├── assets/preview.png
├── sample-data/
│   └── DATA_INSIDEN_2026.csv   # Contoh skema 19 kolom (data dummy)
├── src/
│   ├── Kode.gs                 # CRUD Google Sheets (LockService) & upload foto Drive
│   └── Index.html              # SPA Tailwind, Chart.js, Leaflet & parser Import WA
└── appsscript.json
```

## Deploy

1. Siapkan Google Spreadsheet (atau pakai Spreadsheet yang sama dengan `wa-ops-bot-suite`).
2. Buat project di [script.google.com](https://script.google.com/) dan masukkan file dari folder `src/` beserta `appsscript.json` (bisa juga lewat `clasp push` dengan `--rootDir src`).
3. Tambahkan `SPREADSHEET_URL` (atau `SPREADSHEET_ID`) di **Project Settings → Script Properties**.
4. Deploy sebagai **Web app** (*Execute as: Me*).

## License

[MIT](LICENSE)

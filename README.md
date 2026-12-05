<div align="center">
  <img src="assets/banner.svg" alt="OpsGuard Monitor Banner" width="100%" />
  <br /><br />
  <p>
    <img src="https://img.shields.io/badge/Platform-Google%20Apps%20Script-0d9488?style=for-the-badge" alt="Platform"/>
    <img src="https://img.shields.io/badge/Charts-Chart.js-0f766e?style=for-the-badge" alt="Chart.js"/>
    <img src="https://img.shields.io/badge/Map-Leaflet%20%2B%20OSM-f59e0b?style=for-the-badge" alt="Leaflet"/>
    <img src="https://img.shields.io/badge/License-MIT-slate?style=for-the-badge" alt="License"/>
  </p>
  <p><strong>Real-Time Operational Incident Logbook, Downtime Analytics &amp; Geolocation Map Dashboard</strong></p>
</div>

## Overview

**OpsGuard Monitor** is an end-to-end field incident tracking and downtime analytics portal powered by **Google Apps Script**, **Chart.js**, and **Leaflet**. It stores structured 19-column incident logs partitioned automatically per year (`DATA_INSIDEN_<YEAR>`), uploads field photos directly to Google Drive, calculates exact downtime duration, and parses bulk semi-structured WhatsApp reports straight into the database.

It shares the exact 19-column schema with the **Incident Auto-Recap** module in [`wa-ops-bot-suite`](https://github.com/MeksWo/wa-ops-bot-suite), enabling zero-touch mobile reporting via WhatsApp straight to the live dashboard.

## Key Features

- **Year-Partitioned Sheet Storage:** Reads across current and prior year sheets (`DATA_INSIDEN_2026`, `DATA_INSIDEN_2025`) while auto-creating yearly headers on first write.
- **Interactive Analytics:** Switchable **Bar**, **Doughnut**, and **Pie** visualizations segmented by response team (`UNIT_TIM`) and root-cause category.
- **Multi-Facet Filtering & Bulk Actions:** Instant global search, team/zone/category/month/year filters, pagination, and multi-select bulk deletion with `LockService` concurrency protection.
- **Smart Chat Import (`Import WA`):** Extracts dates, service zones, asset tags (`SERVER`, `ROUTER`, `SWITCH`, `HVAC`, `UPS`, `CCTV`, `NODE`), impact severity, and causes from free-form text or slash-delimited lists.
- **Interactive Map Picker & Field Photos:** Leaflet + OpenStreetMap coordinate picker with Nominatim search and GPS detection, plus `480px` client-side photo compression to Google Drive.
- **Executive Exports:** Generates landscape PDF summaries (`jsPDF`) and semicolon-delimited CSV backups.

## Visual Preview

<div align="center">
  <img src="assets/preview.png" alt="OpsGuard Monitor Dashboard Preview" width="95%" />
</div>

## Project Structure

```text
opsguard-monitor/
├── assets/
│   ├── banner.svg          # Custom vector hero banner
│   └── preview.png         # Dashboard & Chart.js live render with dummy incidents
├── sample-data/
│   └── DATA_INSIDEN_2026.csv
├── src/
│   ├── Kode.gs             # Concurrency-safe Sheets CRUD & Drive photo storage
│   └── Index.html          # Tailwind SPA + Chart.js + Leaflet + WA smart parser
├── appsscript.json
├── .gitignore
├── LICENSE
└── README.md
```

## Configuration (`Script Properties`)

Configure the following keys under **Project Settings → Script Properties** in Google Apps Script (zero secrets are committed to this repository):

| Property Key | Required | Example Value | Description |
| :--- | :---: | :--- | :--- |
| `SPREADSHEET_URL` | Yes | `https://docs.google.com/spreadsheets/d/...` | Target Google Sheets URL (shared schema with `wa-ops-bot-suite`) |
| `SPREADSHEET_ID` | Optional | `1AbC...xyz` | Alternative to `SPREADSHEET_URL` |
| `PHOTO_FOLDER_NAME` | No | `FOTO_INSIDEN` | Drive folder where uploaded field photos are stored |

## Sample Data

- [`sample-data/DATA_INSIDEN_2026.csv`](sample-data/DATA_INSIDEN_2026.csv) — Synthetic 19-column incident records compatible with both `opsguard-monitor` and `wa-ops-bot-suite`

## Architecture

```mermaid
flowchart LR
    WEB["Browser UI (Chart.js + Leaflet Map)"] -->|"getData / saveData / deleteBulkData"| GAS["Apps Script Controller (Kode.gs)"]
    WA["WhatsApp Smart Paste / WA Bot"] -->|"Parsed Incident Objects"| GAS
    GAS -->|"Partitioned Tab: DATA_INSIDEN_YYYY"| GS["Google Sheets"]
    GAS -->|"Compressed JPEG Attachments"| DRV["Google Drive Folder"]
```

## Deployment Guide

### Option A — Google Apps Script Editor
1. Create a new Google Spreadsheet (optional for client-side tools) and note its ID/URL.
2. Open [script.google.com](https://script.google.com/) and create a **New Project**.
3. Copy the source files from `src/` into matching files (`Kode.gs` / `.html`) and replace `appsscript.json` if needed (View → Show manifest file).
4. Add required keys under **Project Settings → Script Properties**.
5. Run an initialization/check function once to authorize Google Workspace permissions.
6. Click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone* or organization users).

### Option B — Using `clasp` CLI
```bash
git clone https://github.com/MeksWo/opsguard-monitor.git
cd opsguard-monitor
npm install -g @google/clasp
clasp login
clasp create --type webapp --title "OpsGuard Monitor" --rootDir src
clasp push
clasp deploy
```

## Security & Privacy Notice

- This repository is a **clean, white-labeled portfolio template**.
- No real Spreadsheet IDs, API tokens, coordinates, staff records, or customer PII are stored in the codebase.
- All runtime secrets and environment settings live exclusively inside `PropertiesService.getScriptProperties()`.
- All datasets inside `sample-data/` are **100% synthetic** demo records.

## License

Released under the [MIT License](LICENSE) · Copyright © 2026 **Apmaus** ([github.com/MeksWo](https://github.com/MeksWo)).

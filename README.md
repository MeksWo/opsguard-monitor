<div align="center">
  <img src="assets/banner.svg" alt="OpsGuard Monitor Banner" width="100%" />
  <br /><br />
  <p>
    <img src="https://img.shields.io/badge/Google%20Apps%20Script-0d9488?style=for-the-badge&logo=google&logoColor=white" alt="Apps Script"/>
    <img src="https://img.shields.io/badge/Chart.js-0f766e?style=for-the-badge&logo=chartdotjs&logoColor=white" alt="Chart.js"/>
    <img src="https://img.shields.io/badge/Leaflet%20%2B%20OSM-d97706?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet"/>
    <img src="https://img.shields.io/github/v/release/MeksWo/opsguard-monitor?style=for-the-badge&color=34d399&label=Release" alt="Release"/>
    <img src="https://img.shields.io/github/license/MeksWo/opsguard-monitor?style=for-the-badge&color=475569&label=License" alt="License"/>
  </p>
  <p><strong>Real-Time Operational Incident Logbook, Downtime Analytics &amp; Geolocation Map Dashboard</strong></p>
</div>

<p align="center">
  [Overview](#overview) &nbsp;&bull;&nbsp;
  [Features](#key-features) &nbsp;&bull;&nbsp;
  [Preview](#visual-preview) &nbsp;&bull;&nbsp;
  [Architecture](#architecture) &nbsp;&bull;&nbsp;
  [Configuration](#configuration) &nbsp;&bull;&nbsp;
  [Deployment](#deployment-guide) &nbsp;&bull;&nbsp;
  [More Projects](#more-projects)
</p>

---

## Overview

**OpsGuard Monitor** is an end-to-end field incident tracking and downtime analytics dashboard built on **Google Apps Script**, **Chart.js**, and **Leaflet**. It maintains year-partitioned 19-column logs (`DATA_INSIDEN_<YEAR>`), computes downtime duration automatically, supports bulk WhatsApp text parsing, attaches compressed field photos to Google Drive, and exports executive landscape PDFs and CSV backups.

> [!TIP]
> **Cross-Repo Integration:** OpsGuard Monitor shares its exact 19-column `DATA_INSIDEN_<YEAR>` schema with the **Incident Auto-Recap** module in [**wa-ops-bot-suite**](https://github.com/MeksWo/wa-ops-bot-suite), letting field engineers log incidents straight from private WhatsApp chat and inspect charts here immediately.

## Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>📊 Multi-Chart Analytics</h4>
      <p>Interactive **Chart.js** dashboards with instant view switching (**Bar**, **Doughnut**, **Pie**) across response teams (`UNIT_TIM`) and root-cause categories.</p>
    </td>
    <td width="50%" valign="top">
      <h4>💬 Smart Chat Import (Import WA)</h4>
      <p>Paste raw semi-structured WhatsApp incident reports (`INFO INSIDEN` or slash-delimited rows) to extract dates, zones, asset tags (`SERVER`, `ROUTER`, `SWITCH`, `HVAC`, `UPS`, `CCTV`, `NODE`), and root causes automatically.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>🗺️ Leaflet + OSM Geo Picker</h4>
      <p>Integrated **Leaflet** coordinate picker powered by OpenStreetMap and Nominatim search, plus browser geolocation detection and direct Google Maps deep links.</p>
    </td>
    <td width="50%" valign="top">
      <h4>📅 Year-Partitioned Concurrency</h4>
      <p>Reads across yearly tabs (`DATA_INSIDEN_2026`, `DATA_INSIDEN_2025`), auto-provisions missing 19-column headers on first write, and uses `LockService` during bulk saves/deletes.</p>
    </td>
  </tr>
</table>

## Visual Preview

<div align="center">
  <img src="assets/preview.png" alt="OpsGuard Monitor Studio Preview" width="96%" />
  <br />
  <sub><em>Interactive analytics dashboard rendered in Playwright with synthetic P1–P4 incidents across 3 operational teams.</em></sub>
</div>

## Architecture

```mermaid
flowchart LR
    classDef ui fill:#042f2e,stroke:#2dd4bf,color:#f0fdfa,stroke-width:1.5px;
    classDef gas fill:#0f172a,stroke:#fbbf24,color:#f8fafc,stroke-width:1.5px;
    classDef db fill:#1e293b,stroke:#34d399,color:#ecfdf5,stroke-width:1.5px;

    WEB["Web SPA (Chart.js + Leaflet Map)"]:::ui -->|"getData / saveBulkData / deleteBulkData"| GAS["Apps Script API (Kode.gs)"]:::gas
    WABOT["WA Ops Bot Suite (Incident Recap)"]:::ui -->|"Writes Identical 19-Column Schema"| GS["Google Sheets (DATA_INSIDEN_YYYY)"]:::db
    GAS -->|"LockService Synchronized Read/Write"| GS
    GAS -->|"480px JPEG Photos"| DRV["Google Drive Folder"]:::db
```

## Configuration

Configure the following keys under **Project Settings → Script Properties** in Google Apps Script (zero secrets or credentials are committed to this repository):

| Property Key | Required | Example Value | Description |
| :--- | :---: | :--- | :--- |
| `SPREADSHEET_URL` | Yes | `https://docs.google.com/spreadsheets/d/...` | Target Google Sheets URL (shared schema with `wa-ops-bot-suite`) |
| `SPREADSHEET_ID` | Optional | `1AbC...xyz` | Alternative Spreadsheet ID when URL is omitted |
| `PHOTO_FOLDER_NAME` | No | `FOTO_INSIDEN` | Drive folder for compressed `480px` JPEG incident photos |

## Project Files & Sample Data

<details>
<summary><strong>Project Directory Structure</strong></summary>

```text
opsguard-monitor/
├── assets/
│   ├── banner.svg          # Animated dark-glassmorphism hero banner
│   └── preview.png         # Studio browser mockup with live Chart.js dashboards
├── sample-data/
│   └── DATA_INSIDEN_2026.csv
├── src/
│   ├── Kode.gs             # LockService Sheets CRUD & Drive photo storage
│   └── Index.html          # Tailwind SPA + Chart.js + Leaflet + WA Smart Paste
├── appsscript.json
├── .gitignore
├── LICENSE
└── README.md
```

</details>

<details>
<summary><strong>Sample Data Preview (100% Synthetic)</strong></summary>

- [`sample-data/DATA_INSIDEN_2026.csv`](sample-data/DATA_INSIDEN_2026.csv) — Synthetic 19-column incident log schema aligned with `wa-ops-bot-suite`

| ID_ROW | ZONA_LAYANAN | TIPE_ASET | KODE_ASET | DURASI_DOWNTIME | TINGKAT_DAMPAK | UNIT_TIM |
| :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| `ID-1765001` | Zona Pusat | `SERVER` | `SRV-APP-02` | `35 Menit` | `Tinggi (P2)` | Tim Cloud Ops |
| `ID-1765002` | Zona Barat | `ROUTER` | `RTR-EDGE-01` | `20 Menit` | `Sedang (P3)` | Tim Jaringan |
| `ID-1765003` | Zona Timur | `HVAC` | `HVAC-04` | `Auto-Recover / Sesaat` | `Rendah (P4)` | Tim Fasilitas |

</details>

## Deployment Guide

<details>
<summary><strong>Option A — Google Apps Script Editor (No CLI Required)</strong></summary>

1. Create a new Google Spreadsheet (optional for purely client-side apps) and copy its Sheet ID / URL.
2. Open [script.google.com](https://script.google.com/) and create a **New Project**.
3. Copy the source files from `src/` into matching files (`Kode.gs` / `.html`), and replace `appsscript.json` if needed (*Project Settings → Show "appsscript.json" manifest file*).
4. Add required runtime configuration keys under **Project Settings → Script Properties**.
5. Run an initialization check function once to grant Google Workspace permissions.
6. Click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone* or organization users).

</details>

<details>
<summary><strong>Option B — Deploying via <code>clasp</code> CLI</strong></summary>

```bash
git clone https://github.com/MeksWo/opsguard-monitor.git
cd opsguard-monitor
npm install -g @google/clasp
clasp login
clasp create --type webapp --title "OpsGuard Monitor" --rootDir src
clasp push
clasp deploy
```

</details>

> [!NOTE]
> **Security & Privacy Guarantee:** Every repository in this portfolio is a sanitized, white-labeled open-source template containing **zero** internal company names, production Spreadsheet IDs, private tokens, employee records, or PII. All `sample-data/` datasets are 100% synthetic.

## More Projects

Part of the **Operations & Automation Portfolio** engineered by **[Apmaus](https://github.com/MeksWo)**:

| Repository | Overview | Core Stack |
| :--- | :--- | :--- |
| [**AttendGeo**](https://github.com/MeksWo/attendgeo) | Geofenced attendance portal with live selfie capture & fail-closed RBAC | `Apps Script · Haversine · Tailwind` |
| **OpsGuard Monitor** *(Current)* | 19-column operational incident logbook, downtime analytics & GIS map | `Apps Script · Chart.js · Leaflet` |
| [**InspectDoc BA**](https://github.com/MeksWo/inspectdoc-ba) | Facility inspection checklists, 3x canvas signatures & 2-page A4 PDF engine | `Apps Script · Drive · A4 PDF` |
| [**SheetPulse Analytics**](https://github.com/MeksWo/sheetpulse-analytics) | 100% browser-side Excel/CSV classification & automatic kit BOM calculator | `SheetJS · Chart.js · Vanilla JS` |
| [**WA Ops Bot Suite**](https://github.com/MeksWo/wa-ops-bot-suite) | Modular WhatsApp webhook router (Order lookup, Incident recap & Shift roster) | `Apps Script · Fonnte · NLP` |

---

<div align="center">
  <sub>Released under the <a href="LICENSE">MIT License</a> &middot; Engineered by <a href="https://github.com/MeksWo"><strong>Apmaus</strong></a></sub>
</div>

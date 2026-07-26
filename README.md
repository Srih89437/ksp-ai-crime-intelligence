# 🚀 KSP Crime Intelligence AI Assistant
> **Enterprise AI Command Center & Investigation Platform for Karnataka State Police (KSP)**  
> *Developed for the Antigravity Hackathon 2026*

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18-cyan.svg)
![Zoho Catalyst](https://img.shields.io/badge/Zoho_Catalyst-AdvancedIO-orange.svg)
![Node.js](https://img.shields.io/badge/Node.js-CommonJS-green.svg)
![Gemini LLM](https://img.shields.io/badge/AI-Google_Gemini_1.5-purple.svg)

---

## 📌 Executive Overview

The **KSP Crime Intelligence AI Assistant** is a cutting-edge, enterprise-grade AI command center built for law enforcement officers, crime analysts, and station commanders across Karnataka. 

Inspired by **Palantir Intelligence Platform** and **Apple Vision Pro UI**, it provides real-time Retrieval-Augmented Generation (RAG) intelligence search, bilingual voice query input (English & Kannada), criminal network linkage visualization, 30-day predictive hotspot analytics, and automated PDF dossier generation.

---

## 🌟 Key Capabilities

- **🤖 Bilingual RAG AI Assistant (`/chat`)**: 
  - Natural language crime search querying 214,918+ records stored in Zoho Catalyst.
  - **Web Speech API Voice Input**: Native `en-IN` and `kn-IN` voice search with live microphone indicator.
  - **Kannada Script Switcher**: Instant translation and rendering of responses in Kannada.
  - **AI Explainability Drawer**: Step-by-step audit reasoning (`reasoningSteps`) detailing how RAG contexts were retrieved.
  - **1-Click PDF Report Exporter**: Official KSP Intelligence briefing generator powered by `jsPDF`.

- **⚡ Command Center Dashboard (`/`)**:
  - **Top KPI Grid**: Live animated counters (`AnimatedCounter.jsx`) and SVG sparklines (`Sparkline.jsx`) for Total Cases, Active Cases, Solved Cases, Crime Rate Index, and Hotspot District.
  - **Live Real-time Intelligence Activity Feed**: Ticker stream with timestamps and alert indicators.
  - **Quick Module Launch Grid**: Rapid navigation cards.
  - **District Hotspot Risk Meters**: Jurisdiction crime density breakdown.

- **🕸️ Criminal Network Graph Visualizer (`/network`)**:
  - Interactive relationship cards linking suspects, co-conspirators, and registered FIRs.
  - Offender Linkage Inspector side-drawer detailing primary subjects, linked cases, and threat levels (`CRITICAL`, `HIGH`, `MEDIUM`).

- **📁 FIR Management & Criminal Registry (`/firs`, `/criminals`)**:
  - Debounced search filtering (300ms delay), column sorting, status pills (`INVESTIGATING`, `SOLVED`), and slide-in registration modals.
  - Illustrated empty state fallbacks (`EmptyState.jsx`) for zero search matches.

- **📊 Crime Analytics & Early Warning System (`/analytics`)**:
  - Recharts monthly crime trend lines, category distribution donut charts, and district volume bar charts.
  - **30-Day Predictive Alert Banner**: Proactive police patrol recommendations.

- **🔒 Zoho Catalyst Auth & RBAC (`/login`)**:
  - Pre-filled 1-click evaluation access (`vijay.shankar` / `ksp2026`).
  - Clearance roles (`Admin`, `Officer`, `Analyst`) with ProtectedRoute route guarding.

- **⌨️ Keyboard Shortcuts System**:
  - Press `?` anywhere to open hotkey cheat-sheet, `/` for search focus, `Esc` to close overlays, or `g + <key>` for rapid page navigation.

---

## 🏗️ Project Architecture

```
KSP-Datathon/
├── functions/
│   └── ksp-datathon-2026-function/               # Zoho Catalyst AdvancedIO Node.js Function
│       ├── config/catalyst.js                    # zcatalyst-sdk-node Initializer
│       ├── controllers/                          # MVC Controllers (Dashboard, FIR, Criminal, Chat, Network)
│       ├── routes/                               # Express HTTP Endpoint Routes
│       ├── services/                             # datastoreService.js & ragService.js
│       ├── scripts/uploadAllData.js              # Data Store Batch Uploader
│       └── index.js                              # Main Function Dispatcher
│
├── ksp-ai-assistant/                             # React 18 + Vite Frontend Application
│   ├── src/
│   │   ├── auth/                                 # Catalyst Auth SDK & Local Storage Session
│   │   ├── components/                           # Common & Layout Components
│   │   │   ├── common/                           # StatCard, DataTable, EmptyState, KeyboardShortcutsModal
│   │   │   └── layout/                           # Header, Sidebar, Footer, Layout
│   │   ├── context/                              # AuthContext & ToastContext
│   │   ├── hooks/                                # useKeyboardShortcuts
│   │   ├── pages/                                # Dashboard, FIRs, Criminals, Network, Analytics, Chatbot, Login
│   │   ├── services/api.js                       # Axios Backend Client
│   │   ├── styles/layout.css                     # Neon Cyan Glassmorphism Design Tokens (#050816)
│   │   └── utils/pdfReport.js                    # jsPDF Official Briefing Exporter
│   ├── index.html
│   └── vite.config.js
│
├── synthetic-data-generator/                     # Python Data Pipeline (Faker)
│   ├── generators/                               # FIR, Criminal, Network, Analytics Generators
│   └── output/                                   # Generated Datasets (214,918 records)
│
├── catalyst.json                                 # Zoho Catalyst Project Manifest
└── README.md                                     # Main Project Documentation
```

---

## 🗄️ Zoho Catalyst Data Store Tables

The system interacts with **11 Data Store tables** inside Zoho Catalyst:

1. `FIRs`: First Information Report details, station names, offense categories, and status.
2. `Criminals`: Offender profiles, aliases, risk levels, and gang affiliations.
3. `CrimeNetwork`: Relationship linkage pairs and confidence scores.
4. `CrimeAnalytics`: District-wide resolution indexes and historical monthly counts.
5. `CrimeTypes`: IPC section classifications and severity indexes.
6. `Districts`: Karnataka district jurisdiction metadata.
7. `PoliceStations`: Station contact details and assigned officers.
8. `Users`: Officer profiles and role-based permissions (`Admin`, `Officer`, `Analyst`).
9. `ChatHistory`: RAG AI conversation logs and prompt history.
10. `AuditLogs`: Security access trails and query logs.
11. `UploadedDocuments`: Document metadata for PDF/case evidence files.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js **v18+**
- npm **v9+**

### 1. Run Frontend Locally

```bash
# Navigate to frontend folder
cd ksp-ai-assistant

# Install dependencies
npm install

# Start Vite Development Server
npm run dev
```
The Command Center will open at **`http://localhost:5173/`**.

### 2. Verify Production Build

```bash
# Execute Vite Production Build
npm run build
```

---

## 🔑 Demo Access Credentials

For instant hackathon evaluation, click **`🚀 Auto-Fill Demo Credentials`** on the Login screen:

- **Username / Officer ID**: `vijay.shankar`
- **Security Access Key**: `ksp2026`
- **Default Role**: `Officer` (Clearance: Full FIR & Offender CRUD)

---

## ⌨️ Global Keyboard Shortcuts Cheat-Sheet

| Hotkey | Action |
| :--- | :--- |
| `?` | Open / Close Keyboard Shortcuts Modal |
| `/` | Focus Global Search Input |
| `Esc` | Close Active Modal / Drawer Overlay |
| `g` + `h` | Navigate to **Dashboard** (`/`) |
| `g` + `f` | Navigate to **FIR Management** (`/firs`) |
| `g` + `c` | Navigate to **Criminal Registry** (`/criminals`) |
| `g` + `n` | Navigate to **Criminal Network** (`/network`) |
| `g` + `a` | Navigate to **Crime Analytics** (`/analytics`) |
| `g` + `i` | Navigate to **AI Chat Assistant** (`/chat`) |

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

**Developed for the Karnataka State Police (KSP) Datathon 2026**

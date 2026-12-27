# Implementation Plan: FARMA-SIM - Educational Pharmacy & Lab Simulator

We will build an offline-first, gamified React application in Catalan for vocational pharmacy students (CFGM Farmàcia i Parafarmàcia). It simulates POS dispensing (TPV), laboratory compounding (formulation + drag & drop), warehouse management (SIGRE + expiration), commercial merchandising, basic life support (emergency triaging), and includes a teacher dashboard using Zustand, Dexie.js (IndexedDB), Tailwind CSS, React Router v6, and @dnd-kit.

## User Review Required

> [!IMPORTANT]
> - **Self-Contained Components**: To ensure absolute reliability in a sandboxed offline-first setup, we will create clean, tailored shadcn-like UI components directly in `src/components/ui/` (e.g., Dialog, Card, Button, Badge, Alert) instead of relying on the interactive shadcn-cli wrapper which can prompt for keyboard input or cause installation issues.
> - **IndexedDB Persistence**: We will initialize Dexie.js with a seed dataset containing 100+ drugs, 30 patients, and 50 e-prescriptions on the first render. All session metrics, inventory stock updates, and logs will be saved directly in the browser's IndexedDB, ensuring zero external API calls.
> - **Drag & Drop Interactions**: We will use `@dnd-kit/core` for the laboratory instrument bench and merchandising planograms. 
> - **Role System**: Access permissions:
>   - `student_year1`: Access to TPV, Warehouse, and First Aid (no Lab).
>   - `student_year2`: Access to everything.
>   - `teacher`: Access to the teacher analytics dashboard containing charts representing student performance, logs, and simulation metrics.

---

## Proposed Changes

### 1. Project Initialization & Tooling
We will set up the React + TS project using Vite and install required packages:
- `react-router-dom` (v6)
- `zustand`
- `dexie` & `dexie-react-hooks`
- `@dnd-kit/core` `@dnd-kit/sortable` `@dnd-kit/utilities`
- `lucide-react`
- `recharts`
- `react-hook-form` & `zod` & `@hookform/resolvers`
- `i18next` & `react-i18next`
- `tailwindcss` & `autoprefixer` & `postcss`

#### [NEW] [package.json](file:///Users/josep/FARMA_SIM/package.json)
Standard npm package manager file declaring dependencies.

#### [NEW] [tailwind.config.js](file:///Users/josep/FARMA_SIM/tailwind.config.js)
Tailwind configurations using the custom palette:
- Primary Green (Creu Farmàcia): `#00994C`
- Clinical Blue: `#0284C7`
- Warning Yellow: `#F59E0B`
- Alert Red: `#DC2626`

#### [NEW] [src/index.css](file:///Users/josep/FARMA_SIM/src/index.css)
Global styling including typography (`Inter` for UI, `JetBrains Mono` for CNs, CIPs, and codes), custom reset, and theme utilities.

---

### 2. Database & State Layer (Dexie.js & Zustand)

#### [NEW] [src/database/db.ts](file:///Users/josep/FARMA_SIM/src/database/db.ts)
Dexie.js database setup. Defines stores for:
- `drugs`: Product code, active principles, stock, ATC code, SIGRE group, price, category.
- `patients`: CIP, DNI, name, allergies, conditions.
- `eprescriptions`: Linked doctor prescription details.
- `pntRecords`: Compounding log records.
- `actionLogs`: Detailed logs of student steps (for teachers & M1713 portfolio export).
- `missions`: List of current and past scenarios.

#### [NEW] [src/database/seed.ts](file:///Users/josep/FARMA_SIM/src/database/seed.ts)
Seed script populating 100+ drugs (Paracetamol, Ibuprofen, Morphine, Alprazolam, Sintrom, etc.), 30 patients (with allergies, preferred language), and 50 prescriptions.

#### [NEW] [src/app/store.ts](file:///Users/josep/FARMA_SIM/src/app/store.ts)
Zustand stores:
- `useAuthStore`: User profile (roles: student_year1, student_year2, teacher).
- `useMissionStore`: Handles current active mission state (Morning shift, Warehouse audit, Lab recipe, English case).
- `useSimulationStore`: Handles current active patient in TPV, current prescription basket, and logs.

---

### 3. Localization & Domain Components

#### [NEW] [src/locales/ca.json](file:///Users/josep/FARMA_SIM/src/locales/ca.json)
Catalan language translation bundle for pharmacy operations.

#### [NEW] [src/locales/es.json](file:///Users/josep/FARMA_SIM/src/locales/es.json)
Spanish language fallback bundle.

#### [NEW] [src/locales/en.json](file:///Users/josep/FARMA_SIM/src/locales/en.json)
English technical language bundle (crucial for "John Smith" mission).

#### [NEW] [src/components/shared/ProductBox.tsx](file:///Users/josep/FARMA_SIM/src/components/shared/ProductBox.tsx)
A product box UI rendering codes, prices, categories, and safety symbols (❄️ cold chain, 🚗 driving alert, 🧊 storage type).

#### [NEW] [src/components/shared/EprescriptionReader.tsx](file:///Users/josep/FARMA_SIM/src/components/shared/EprescriptionReader.tsx)
Displays CatSalut style prescription screen with active therapies, dosage rules, and validation checks.

#### [NEW] [src/components/shared/BarcodeScannerMock.tsx](file:///Users/josep/FARMA_SIM/src/components/shared/BarcodeScannerMock.tsx)
A text-input drawer simulating code scans. Typing a National Code (CN) triggers an item scan.

---

### 4. Modular Domain Views (`src/modules/`)

#### [NEW] [src/modules/pos/TPVView.tsx](file:///Users/josep/FARMA_SIM/src/modules/pos/TPVView.tsx)
POS client interface. Simulates patient arrivals, e-prescription scanning, check for drug allergy and drug-drug interactions (ATC code checking), substitution requests (branded vs. generic), and ticketing.

#### [NEW] [src/modules/backoffice/WarehouseView.tsx](file:///Users/josep/FARMA_SIM/src/modules/backoffice/WarehouseView.tsx)
Backoffice view featuring:
- Expiration control (products expiring within 3 months must be quarantined).
- Narcotics register (requires patient DNI input and digital signature).
- Interactive SIGRE bin sorting game using `@dnd-kit`.

#### [NEW] [src/modules/laboratory/LabView.tsx](file:///Users/josep/FARMA_SIM/src/modules/laboratory/LabView.tsx)
Lab view with:
- Drag & Drop laboratory tools (Beakers, flasks, balance scale, mortar & pestle).
- PNT Formulation card (caclulations within 5% tolerance, chemical measurements, validation audit scoring).

#### [NEW] [src/modules/merchandising/MerchandisingView.tsx](file:///Users/josep/FARMA_SIM/src/modules/merchandising/MerchandisingView.tsx)
Planogram design game where students drag OTC products onto warm/cold/reach level shelves to maximize store metrics.

#### [NEW] [src/modules/health/HealthView.tsx](file:///Users/josep/FARMA_SIM/src/modules/health/HealthView.tsx)
First aid emergency trainer. Prompts a scenario ("patient collapses at counter") with a 30s countdown. Students must select the SVB (Basic Life Support) steps in exact sequence.

#### [NEW] [src/modules/gamification/MissionsView.tsx](file:///Users/josep/FARMA_SIM/src/modules/gamification/MissionsView.tsx)
Mission control showing achievements (badges: Expiration Lynx, English Pharmacy, Surgeon Precision, First Responder) and active simulations.

#### [NEW] [src/modules/teacher/TeacherDashboard.tsx](file:///Users/josep/FARMA_SIM/src/modules/teacher/TeacherDashboard.tsx)
Teacher's control center, showing graphs of students' error classifications, average dispensing times, and student logs for assessment (M1713).

---

### 5. Layout and Navigation

#### [NEW] [src/components/shared/Sidebar.tsx](file:///Users/josep/FARMA_SIM/src/components/shared/Sidebar.tsx)
Office style navigation bar containing links, simulation time, active patient alerts, and current role.

#### [NEW] [src/app/App.tsx](file:///Users/josep/FARMA_SIM/src/app/App.tsx)
Core entry routing and Zustand configuration. Runs seed script on load.

---

## Verification Plan

### Automated Tests
- Run `tsc` and `npm run build` to verify there are no syntax or type errors.

### Manual Verification
- **TPV Scenario**: Select patient "Carles" (allergic to Amoxicillin), attempt to prescribe/dispense a drug with ATC code `J01CR02`, verify warning modal displays.
- **English-Speaking Patient**: Choose "John Smith", verify dialog options shift to English.
- **SIGRE Sort**: Drag a broken syrup glass into yellow bin, drag empty cardboard box into white bin. Verify score changes.
- **Lab Formulation**: Measure ingredients for "Solució Iode 2%" within ±5% error margins.
- **Emergency Case**: Run SVB sequence out of order, check for error, run in order, check for success badge.
- **Teacher Dashboard**: Check Recharts logs showing performance metrics.

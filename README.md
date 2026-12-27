# 🏥 FARMA-SIM · Simulador Integral d'Oficina de Farmàcia i Laboratori

Simulador educatiu **100 % al navegador** (sense servidor) per a l'alumnat del cicle formatiu de grau mitjà de **Farmàcia i Parafarmàcia (SA20)**. Reprodueix el taulell, el back-office, el laboratori de formulació magistral, el marxandatge, la sala de primers auxilis i un sistema de missions i casos trampa amb avaluació real.

> **Dades de referència: juny 2026 · Ús exclusivament docent.** Els pacients, receptes i casos són sintètics: no corresponen a persones reals.

---

## 📋 Què hi ha realment

| Àmbit | Contingut verificat |
|---|---|
| **Fàrmacs (seed)** | 142 fàrmacs amb CN únic, 30 amb interaccions definides (ATC), 3 estupefaents, 7 psicòtrops, 10 que requereixen fred |
| **Pacients** | 30 pacients sintètics amb CIP fictici, 8 amb al·lèrgies ATC i 20 amb patologies cròniques |
| **Receptes** | 50 receptes electròniques (PENDING / DISPENSED / EXPIRED) |
| **Nomenclátor** | 20.532 registres del *Nomenclátor de Facturación* (CSV enriquit amb AEMPS, juny 2026): 17.274 en estat ALTA, 372 estupefaents, 378 psicòtrops, 5.990 afecten la conducció |
| **Missions** | 4 missions implementades (Guàrdia de Matí, Recepció Sostenible, Formulació d'Emergència, English Emergency) |
| **Trap Cases** | 20 casos trampa (TC01–TC20) amb 3–4 opcions, feedback explicatiu i gravetat (aprenent / intermedi / expert / letal) |
| **Insígnies** | 6 insígnies reals connectades a evidències de l'alumne (logs, missions, trap cases, PNT) |
| **Idiomes** | Català (principal), castellà i anglès — 574 claus i18n idèntiques als tres fitxers i test de paritat |
| **Rutes** | 22 rutes filles (més l'arrel i el comodí) amb guardes per rol |
| **Mòduls** | TPV, back-office (caducitats, comandes, cadena de fred, estupefaents, SIGRE), laboratori (PNT, utillatge, reaccions, etiquetes), marxandatge, salut (SVB, somatometria), gamificació, projecte intermodular, tauler |

---

## ✨ Característiques principals

### 🏪 Taulell (TPV) amb motor clínic propi
- Cerca per inventari local o **Nomenclátor oficial** (20.532 registres) i lectura de codi de barres simulat.
- **Al·lèrgies per prefix ATC** (`J01CA` salta amb `J01CA04`, però no amb `J01CR02`).
- **Interaccions** contra els medicaments del tiquet **i** de les receptes actives/pendents del pacient.
- **Honestedat clínica**: si un medicament ve del Nomenclátor sense codi ATC o sense dades d'interaccions, el TPV ho diu («no s'han pogut verificar…») en lloc de fingir seguretat.
- **Receptes caducades** bloquejades en intentar dispensar-les (i registrades).
- Pagament en efectiu i amb targeta, tiquet, historial del taulell (`/pos/history`).

### 📦 Back-office
- Control de caducitats amb dades reals d'IndexedDB.
- Recepció de comandes amb discrepàncies (quantitat, caducitat, envàs trencat) i registre d'avaluació.
- Cadena de fred (2–8 °C), **Llibre d'Estupefaents** i joc **SIGRE** de classificació de residus (drag & drop).

### 🧪 Laboratori i formulació magistral
- Registre **PNT** amb toleràncies de pes, utillatge requerit, passos crítics i signatura; puntuació 30 + 25 + 25 + 20.
- Simulador de reaccions químiques i generador d'etiquetes.

### 🚑 Salut
- Seqüència **SVB** cronometrada (5 passos) amb registre de durada.
- **Somatometria**: IMC, classificació i tensió arterial.

### 🎮 Gamificació i avaluació real
- 4 missions amb diàlegs ramificats, puntuació i feedback (la missió *English Emergency* manté els diàlegs de la pacient **en anglès** en tots els idiomes perquè avalua M0156).
- 20 casos trampa amb mòdul real associat (TPV, laboratori, salut, back-office) i `durationMs`.
- **Registre d'activitat** (`db.actionLogs`): cada acció rellevant dels 8 mòduls, amb errors i durades.
- **Resum de l'alumne** (missions X/4, trap cases Y/20, encert, errors per mòdul, insígnies) i **exportació JSON/CSV**.
- **Contracte versionat** (`schemaVersion: 1`) amb zod; l'importador accepta també el JSON antic i el CSV.
- **Panell Docent** (`TeacherDashboard`): logs locals + **importació múltiple** de fitxers JSON/CSV (en memòria de sessió, amb botó per netejar-los), KPIs reals, gràfica per mòdul, taula per alumne, filtres i exportació agregada. Cap dada simulada al panell.

### 👤 Sessió i rols
- **Selector de perfil** en entrar: Alumne 1r, Alumne 2n o Docent.
- Alumne: codi/àlies + nom (amb avís de no posar DNI ni dades personals reals).
- Docent: **codi d'aula / PIN** (`VITE_TEACHER_PIN`, per defecte `1234`). És un **bloqueig pedagògic i d'UX al client, no una mesura de seguretat**: el valor viatja dins del bundle. Serveix perquè l'alumnat no entri al panell docent per accident.
- Progrés **per alumne** (missions i trap cases indexats per `studentId`); «Canviar d'alumne / rol» neteja la simulació en curs sense esborrar el registre d'activitat.
- Guardes de ruta: `/laboratory*` només 2n curs o docent; `/gamification/teacher` només docent.

### 📶 PWA offline real
- **Service Worker propi** generat al build (`dist/sw.js`) per un petit plugin de `vite.config.ts`: precacheja la llista real de fitxers del bundle (15 fitxers, ~7,1 MB, **inclòs `nomenclator_enriched.csv`**) amb una versió de caché derivada del contingut.
- Estratègies: navegació SPA *network-first* amb fallback a `index.html`; `/assets/*` *cache-first*; CSV del Nomenclátor *cache-first*.
- Registre del SW **només en producció** (`import.meta.env.PROD`), amb avís discret de «nova versió disponible» i d'estat «sense connexió».
- No es fa servir `vite-plugin-pwa` (incompatible amb Vite 8 en el moment d'escriure això).

### ♿ Accessibilitat
- Estil global `:focus-visible` coherent amb la paleta, `aria-label` en botons només-icona, `role="alert"` a les alertes crítiques del TPV (amb icona i text, mai només color), tancament amb `Escape` i retorn de focus als diàlegs.
- **Dissenys amb criteris WCAG 2.1 AA**; l'auditoria formal amb axe/Lighthouse queda pendent.

---

## 🏗️ Stack tecnològic (versions reals)

| Capa | Tecnologia |
|---|---|
| Frontend | React 19.2 · TypeScript 6.0 · Vite 8.0 |
| Estils | Tailwind CSS 3.4 |
| Estat | Zustand 5.0 (amb `persist`) |
| Persistència | Dexie 4.4 sobre IndexedDB |
| Routing | react-router-dom 6.30 |
| i18n | react-i18next 17.0 (ca / es / en) |
| Validació | zod 4.4 (contracte d'importació/exportació) |
| Gràfiques | Recharts 3.8 (panell docent) |
| Drag & drop | @dnd-kit |
| Icones | lucide-react |
| Tests | Vitest 5.1 |

---

## 🚀 Instal·lació i ús

### Requisits

- **Node.js >= 20.19** (recomanat **>= 22.12 LTS**; Vite 8 no funciona amb Node 18)
- npm (es distribueix amb Node.js)

```bash
# Clonar el repositori
git clone https://github.com/jmonta23-okf/farma-sim.git
cd farma-sim

# Instal·lar dependències
npm install

# Desenvolupament (http://localhost:5173)
npm run dev
```

### Comandes disponibles

```bash
npm run dev          # servidor de desenvolupament
npm run build        # tsc -b && vite build (genera dist/ i dist/sw.js)
npm run preview      # previsualitza el build (recomanat amb --port 8087)
npm run lint         # ESLint (0 errors)
npm run lint:fix     # ESLint amb --fix
npm test             # Vitest (suite completa)
npm run test:watch   # Vitest en mode watch
```

### Desplegament
El resultat és un directori `dist/` estàtic (≈7,5 MB, amb `sw.js` i el CSV del Nomenclátor). Es pot publicar a qualsevol hosting estàtic (GitHub Pages, Cloudflare Pages, servidor del centre…) o obrir-se amb un servidor HTTP local:

```bash
npx serve dist          # o python3 -m http.server dins dist/
```

---

## 📚 Mòduls i rutes

| Ruta | Mòdul | Nota |
|---|---|---|
| `/` | Tauler | KPIs reals de l'alumne |
| `/pos`, `/pos/history` | TPV i historial | Motor clínic (al·lèrgies, interaccions, caducitat) |
| `/backoffice`, `/backoffice/narcotics`, `/backoffice/sigre` | Back-office | Caducitats, llibre d'estupefaents, SIGRE |
| `/laboratory`*, `/laboratory/pnt`* | Laboratori | 2n curs o docent |
| `/merchandising` | Marxandatge | Planograma |
| `/health`, `/health/vitals` | Salut | SVB i somatometria (`/health/emergency` redirigeix a `/health`) |
| `/gamification`, `/gamification/achievements`, `/gamification/trap-cases`, `/gamification/trap-cases/:id` | Gamificació | Missions, insígnies, 20 trap cases |
| `/gamification/mission/{guardia-de-mati,recepcio-sostenible,formulacio-emergencia,english-emergency}` | Missions | 4 implementades |
| `/gamification/teacher`† | Panell Docent | † Només docent |
| `/project` | Projecte intermodular | Progrés i exportació |

\* `RequireRole` 2n curs/docents.

---

## 🗂️ Estructura del projecte

```
src/
├── app/            router, store (Zustand), i18n, App
├── components/shared/   Sidebar, RoleSelectorModal, RequireRole, ExportDialog, LicenseFooter, PwaNotice…
├── database/       db.ts (Dexie), seed.ts (142 fàrmacs, 30 pacients, 50 receptes) + tests
├── hooks/          useNomenclator, useDialogA11y
├── lib/            actionLogger, analytics, clinicalChecks, pntScoring, badges, exportSchema,
│                   trapModule, nomenclatorParser, routeHelpers + tests
├── locales/        ca.json, es.json, en.json
├── modules/        pos, backoffice, laboratory, merchandising, health, gamification,
│                   project, dashboard
└── types/          models (DrugProduct, Patient, EPrescription, PNTRecord, ActionLog…)
docs/               SESSION_LOG.md, GUIA_DOCENT_FARMA_SIM.md, NOMENCLATOR_INTEGRATION.md
public/             manifest.json, favicon.svg, icons.svg, nomenclator_enriched.csv
```

---

## 🔒 Privadesa i seguretat

- **100 % local**: totes les dades (IndexedDB, `localStorage`) viuen al navegador; no hi ha cap servidor ni telemetria.
- No es demana cap dada personal: es recomana explícitament fer servir un **codi o àlies**, mai DNI ni dades reals.
- El PIN docent **no és seguretat**: és un bloqueig d'UX client-side documentat.
- Els fitxers importats al panell docent es mantenen només en memòria de la sessió.
- L'exportació JSON és **anonimitzada per defecte** (només codi d'alumne; el nom/àlies s'omet tret que es desmarqui l'opció).
- La **reflexió de procés** de l'alumne és opcional, es desa només al navegador i no s'ha d'omplir amb dades personals.

### 🤖 Ús d'IA, privadesa i sostenibilitat

- **Sense IA en temps d'execució**: FARMA-SIM no executa cap model ni envia dades fora del dispositiu (compleix l'art. 50 RIA, aplicable des del 2 d'agost de 2026). No hi ha usos prohibits ni d'alt risc en *runtime*.
- **Co-creació declarada**: el codi, les traduccions i part dels esborranys de contingut i referències s'han desenvolupat amb suport d'IA (Qwen 3.7 Plus, Hermes Agent/Kai i revisió externa assistida) sota supervisió humana. Detall complet i límits a [`NOTICE.md`](NOTICE.md).
- **Privadesa per disseny**: exportació anonimitzada per defecte, reflexió opcional local i cap pujada de CSV/JSON identificables a eines d'IA externes (el Panell Docent ho recorda a la UI i processa els fitxers localment).
- **Baix impacte energètic i hídric** `[OIA-09]`: el simulador és *offline-first*, funciona sense servidor ni crides al núvol i tot el bundle pesa ~7,5 MB (`dist/`, inclòs el CSV del Nomenclátor) — un consum molt baix per sessió, també en equips modestos.

---

## 🧪 Qualitat

| Comprovació | Estat |
|---|---|
| `tsc -b` | 0 errors |
| `npm run lint` | 0 errors (sense `eslint-disable` ni `as any`) |
| `npm test` | 100 % en verd (seed, nomenclàtor, clinical checks, PNT, export/analytics, insígnies, i18n) |
| `npm run build` | OK, sense avisos de chunks > 500 kB |

---

## ⚠️ Limitacions conegudes

- Les dades d'interaccions només existeixen per als **142 fàrmacs del seed** (30 amb interaccions); el Nomenclátor s'hi afegeix sense ATC ni interaccions i el TPV ho indica.
- El Nomenclátor oficial no porta imatges, estoc ni caducitats (es simulen o s'ometen).
- 20.532 registres a IndexedDB poden superar la quota de Firefox; es recomana Chromium.
- Els 20 trap cases i les 4 missions ja tenen **referències oficials revisades**; resta pendent un vist-i-plau docent final i la revisió humana abans d'utilitzar-los amb valor de referència (vegeu `NOTICE.md`).
- Quota de memòria del navegador i una sola sessió de navegador per ordinador.

---

## 📄 Llicència dual

- **Codi i programari — GNU GPL v3.0** (text íntegre a [`LICENSE`](LICENSE)).
- **Continguts pedagògics — CC BY-NC-SA 4.0** (vegeu [`LICENSE-CONTENTS.md`](LICENSE-CONTENTS.md)).
- Declaració de co-creació amb IA i limitacions a [`NOTICE.md`](NOTICE.md).

---

## 🤖 Declaració d'ús de la IA

Aquest projecte s'ha desenvolupat amb suport d'IA sota supervisió humana: **Josep Montañà Piqué** (director pedagògic i supervisor tècnic) defineix escenaris, criteris i validació; les eines d'IA (Qwen 3.7 Plus per a la bastida inicial; Hermes Agent/Kai per a desenvolupament, refactors, tests i i18n; i revisió externa assistida per a auditoria i contrast de referències) han actuat com a suport d'enginyeria. **El simulador no executa cap IA en temps d'execució** (art. 50 RIA). Els detalls, els rols i les limitacions són a `NOTICE.md`.

---

## 📖 Com citar aquest projecte

```
Montañà Piqué, J. (2026). FARMA-SIM: Simulador Integral d'Oficina de Farmàcia i Laboratori
[Programari educatiu]. Codi sota GNU GPL v3.0; continguts sota CC BY-NC-SA 4.0.
```

---

## 🤝 Contribucions

S'accepten contribucions per *issues* i *pull requests*: correcció de dades clíniques amb font citada, noves missions i trap cases, traduccions i millores d'accessibilitat. Abans d'obrir una PR: `npm run lint`, `npm test` i `npm run build` en verd (la CI de GitHub Actions ho comprova a cada `push` i `pull_request`).

- **Issues:** https://github.com/jmonta23-okf/farma-sim/issues
- **Discussions:** https://github.com/jmonta23-okf/farma-sim/discussions

El projecte viu a [https://github.com/jmonta23-okf/farma-sim](https://github.com/jmonta23-okf/farma-sim).

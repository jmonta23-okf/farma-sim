# FARMA-SIM · Agent Handoff

> Relleu per a agents AI alternants. Versió curta i verificada (29/12/2026, v1.0.4).
> El registre de sessions viu a [`docs/SESSION_LOG.md`](docs/SESSION_LOG.md).
> Regla d'or: si no està escrit aquí o al registre, no existeix.

---

## 📋 Visió general

**FARMA-SIM** — Simulador educatiu d'oficina de farmàcia i laboratori per a alumnat de **CFGM Farmàcia i Parafarmàcia** (SA20).

- **Idioma principal:** català normatiu; UI també en castellà i anglès (i18n 100 % simètric)
- **Llicència:** GNU GPL-3.0 (codi, text oficial a `LICENSE`) + CC BY-SA 4.0 (continguts). Vegeu `LICENSE-CONTENTS.md` i `NOTICE.md`
- **Entorn:** 100 % client-side (IndexedDB amb Dexie), sense backend
- **Port de preview:** `8087`

## 🏗️ Stack (versions reals de `package.json`)

React 19.2.7 · Vite 8.0.16 · TypeScript 6.0.2 · Tailwind CSS 3.4.19 · Dexie 4.4.3 · Zustand 5.0.14 · react-router-dom 6.30.4 · react-i18next 17.0.8 · @dnd-kit (core/sortable/utilities) · Recharts 3.8.1 · zod 4.4.3 · Vitest 5.1.2 (tests)

## 🗄️ Base de dades (Dexie `FarmaSimDB`, versió 2)

| Taula | Key | Contingut |
|---|---|---|
| `drugs` | `id` | **142** fàrmacs del seed (30 amb `interactionsWith`, 3 ESTUP, 7 PSICO, 10 amb símbol `fred`, **142 CN únics**; parafarmàcia 199100–199105; acenocumarol = **`B01AA07`**, mai `B01AA04`) |
| `patients` | `cip` | **30** pacients (8 amb `allergiesATC`, 20 amb `chronicConditions`, CIP sintètics) |
| `eprescriptions` | `id` | **50** receptes, totes amb CN existents |
| `pntRecords` | `id` | Formulació magistral signada (`PntFormModule`) |
| `actionLogs` | `id` | `{ id, studentId, timestamp, module, action, details, isError, durationMs? }` |
| `nomenclator` | `codigoNacional` | **20.532** registres de `public/nomenclator_enriched.csv` |
| `atcMappings` | `principioActivo` | 234 línies a `src/data/atcMappings.ts` |
| `nomenclatorMetadata` | `id` | Metadades de la càrrega |

`seedDatabase()` només s'executa si `db.drugs.count() === 0`. El seed exporta `SEED_DRUGS`, `SEED_PATIENTS` i `SEED_PRESCRIPTIONS` per als tests.

## 🧭 Routing (`src/app/router.tsx`)

Arrel `/` (RootLayout + Dashboard) + **22 rutes filles**: `pos`, `pos/history`, `backoffice`, `backoffice/narcotics`, `backoffice/sigre`, `laboratory`*, `laboratory/pnt`*, `merchandising`, `health`, `health/emergency` (redirigeix a `/health`), `health/vitals`, `gamification`, `gamification/achievements`, `gamification/teacher`†, `gamification/trap-cases`, `gamification/trap-cases/:id`, 4 rutes de missions, `project`, `*` → `/`.

\* `RequireRole` `['student_year2','teacher']` · † `RequireRole` `['teacher']`

## 🔐 Sessió, perfil i persistència

- `RoleSelectorModal` surt sol si `hasSelectedProfile === false`; botó «Canviar d'alumne / rol» al `Sidebar`. Docent amb PIN (`getTeacherPin()`: `VITE_TEACHER_PIN || '1234'`), que és un **bloqueig pedagògic d'UX, no seguretat**; si el PIN és l'exemple, es mostra un bàner d'avís (`teacherPinUsesFallback()`). La **sessió docent viu a `sessionStorage`** (`farma-sim-teacher-session`): s'autotanca en tancar la pestanya i no es persisteix a `localStorage`. Codi/àlies d'alumne validat amb `src/lib/studentCode.ts`.
- Stores Zustand amb `persist`: `farma-sim-auth` (mai el rol docent) i `farma-sim-missions` (progrés indexat per `studentId`). Les sessions importades del docent viuen a `sessionStorage` (`farma-sim-teacher-imports`, `src/lib/teacherSessions.ts`).
- `logout()` i `switchProfile()` tanquen la sessió i netegen la simulació en curs **sense tocar `db.actionLogs` ni `progressByStudent`**.
- Diàlegs amb `useDialogA11y` (Escape + focus inicial + focus trap real amb Tab/Shift+Tab des del contenidor + retorn de focus).

## 🩺 Motor de seguretat clínica (`src/lib/clinicalChecks.ts`)

- `checkAllergy(drugAtc, allergies)` → coincidència **exacta o per prefix de grup** (longitud ≥ 3): `J01CA` salta amb `J01CA04`, no amb `J01CR02`.
- `checkInteractions({ drugAtc, interactionsWith, ticket, activePrescriptions })` → conflictes amb `triggerAtc`, `withAtc`, `source: 'ticket' | 'activeRx'` i `withDrugName`; exacte o prefix; deduplicat.
- `clinicalCoverage(atc, interactionsWith)` → `'none'` (sense ATC), `'partial'` (ATC sense interaccions), `'full'`.
- `isPrescriptionExpired(validUntilDate, now)` → vàlida fins al final del dia; data invàlida = caducada.
- `PosModule`: alertes d'al·lèrgia (grup), interacció amb origen, avisos honestos de cobertura, bloqueig de receptes caducades **amb registre `prescription_expired_blocked`**, `role="alert"` i llegenda «Dades de referència: juny 2026 · Ús exclusivament docent».

## 🏅 Insígnies (`src/lib/badges.ts`)

6 insígnies pures avaluades sobre evidències de l'alumne actiu (`logs`, `completedMissions`, `completedTrapCases`, `pntRecords`): `expiry-lynx` (recepta caducada bloquejada o TC02), `surgeon-dust` (PNT 100 punts), `english-pharm` (missió `english-emergency` o TC19+TC20), `first-responder` (SVB o trap case < 60 s), `trap-master` (≥ 10 trap cases diferents), `survivor` (trap case `letal`). `AchievementsView` i `StudentDebrief` les mostren; claus i18n a `badges.*`.

## 📊 Avaluació, logs i exportació/importació

- **`logAction(studentId, module, action, details, isError?, durationMs?)`**. Registren accions: TPV, trap cases, les 4 missions, `pnt_sign`, `tool_check`, `order_reception`, `cold_chain_decision`, `narcotic_book_entry`, `sigre_game`, `svb_sequence`, `imc_assessment`, `planogram_check`, `prescription_expired_blocked` i projecte intermodular.
- **Contracte v1** (`src/lib/exportSchema.ts`, zod): `{ schemaVersion: 1, meta, summary, logs[] }`; accepta el JSON antic sense `schemaVersion` i el CSV; errors amb missatge clar.
- **`src/lib/analytics.ts`**: deduplicació (`studentId|timestamp|module|action`), KPIs, estadístiques per mòdul/alumne, sèrie Recharts i CSV agregat.
- **`StudentDebrief`**: resum de l'alumne (missions X/4, trap cases Y/20, accions, encert, errors per mòdul, insígnies X/6) + exportació JSON/CSV.
- **`TeacherDashboard`**: logs locals + importació múltiple de fitxers (memòria de sessió, botó de netejar), KPIs reals, gràfica, taula per alumne, filtres i exportació CSV agregada.
- **`src/lib/pntScoring.ts`**: `evaluateIngredientWeight`, `computePntScore` (30+25+25+20) i `canSignPnt`.

## 🗂️ Exportació pseudonimitzada i reflexió (Sprint 4.4 + v1.0.4)

- `exportStudentLogs(studentId, studentName?, course?, { anonymized, reflection })`: **pseudonimitzada per defecte** (`anonymized = true` → s'omet `meta.studentName`; es mantenen `studentId` i `course`). `course` surt de `courseLabelForRole(role)` (`src/lib/courseLabel.ts`: `1r curs` / `2n curs` / `Docent`) i s'usa igual a `StudentDebrief` i `ExportDialog`.
- `ExportPayloadV1Schema` admet `reflection?: string` (màx. 1.000 caràcters). Compatible amb el JSON v1 antic sense `reflection` i amb el llegat sense `schemaVersion`.
- Reflexió local per alumne a `localStorage`, clau `farma-sim:reflection:<studentId>` (helpers a `src/lib/reflection.ts`). `StudentDebrief` mostra el textarea i el commutador d'anonimització; `TeacherDashboard` mostra la reflexió desplegable a la fila de l'alumne quan ve dins un JSON importat.
- `LicenseFooter` inclou la «Declaració d'ús de la intel·ligència artificial» (claus `license.aiDeclarationTitle` / `license.aiDeclarationText`).

## 🤖 Política de treball amb agents d'IA ([OIA-08], [OIA-10])

- **Kai / Hermes Agent** només es fa servir per a **desenvolupament supervisat** (*human-in-the-loop*): l'agent proposa i l'autor humà revisa i valida cada canvi.
- **Mai amb dades reals d'alumnat**: el repositori només conté dades sintètiques; no s'hi pugen exports reals ni PII.
- **Mai integrat en temps d'execució**: l'aplicació no fa cap crida a models de llenguatge ni a serveis externs (art. 50 RIA; sense usos prohibits ni d'alt risc en *runtime*).
- **Contrast obligatori amb fonts oficials** (`[OIA-29]`): qualsevol referència clínica o normativa es verifica contra BOE, AEMPS/CIMA, AESAN, EFSA, ERC, NICE, SIGRE, CGCOF… abans de donar-la per bona.
- Les eines d'IA emprades i llur paper consten a `NOTICE.md` (declaració) i a `docs/SESSION_LOG.md` (registre).

## 📶 PWA (service worker propi, Cloudflare-safe)

- `src/lib/swSource.ts` (pur, testable) genera el codi del SW; `farmaSimServiceWorker()` a `vite.config.ts` l'usa en acabar el build amb `VERSION` = sha256 truncat (12 hex) i `PRECACHE_URLS` amb la llista real del bundle (**19 fitxers**, inclòs `/nomenclator_enriched.csv` i `/`, mai `/index.html`).
- **Cloudflare-safe:** el precache usa `'/'` i exclou `sw.js`, `.map`, fitxers ocults, `wrangler.json`, `.assetsignore`, `_headers` i `_redirects` (un 404 a `/_headers` trencaria `cache.addAll()`). El fallback de navegació SPA fa `caches.match('/')` i, si `hit.redirected === true`, reconstrueix la resposta amb `new Response(hit.body, { status, statusText, headers })`.
- Estratègies: navegació SPA *network-first* + fallback `'/'`; `/assets/*` i `.csv` *cache-first*; resta *cache-first* amb xarxa de reserva. `activate` esborra cachés `farma-sim-*` antigues; missatge `SKIP_WAITING`.
- `public/_headers`: `Cache-Control: no-cache, no-store, must-revalidate` per a `/sw.js` i `/index.html`.
- `PwaNotice` (a `App.tsx`): **la primera visita no recarrega** (`hadController` + `reloadRequested` ref: només recarrega amb controlador previ substituït o amb clic a «Actualitza»). Registre a `src/main.tsx` només en `PROD`. Sense `vite-plugin-pwa`.
- Icones PNG generades amb Pillow a partir del disseny de `favicon.svg`: `public/icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`; `manifest.json` i `apple-touch-icon` actualitzats.

## 🛡️ Seguretat i privadesa (v1.0.4)

- **Pànic RGPD** (`src/lib/panicRgpd.ts` + `PanicRgpdButton.tsx`): `executeStudentPanic(studentId)` (Sidebar/StudentDebrief) esborra només les dades de l'alumne actiu (`actionLogs`, `pntRecords`, reflexió, entrada a `useMissionStore`, `farma-sim-auth`, cerca insensible a majúscules); `executePanicRgpd()` (només TeacherDashboard) esborra tot el navegador. `clearCachesSafe()` esborra **només** cachés `farma-sim-user-data*`: **mai** l'app-shell `farma-sim-*` (offline preservat). `defaultPanicEnv` propaga `errors[]` de `deleteIndexedDbSafe`/`clearCachesSafe` i llança si `!ok || errors.length > 0`.
- **CSV segur:** `csvCell()` a `exportSchema.ts` (neutralitza `= + - @`, tabulador i retorn, també amb espais/salts inicials) aplicat a `exportStudentLogsCSV` i `buildAggregateCsv`; parser CSV RFC-4180 (`parseCsvRecords`: cometes, salts de línia dins cometes i delimitador `,` o `;`); `exportDate` determinista (màxim timestamp dels logs); `parseJsonExport` rebutja `studentId` que no sigui codi vàlid (excepte `ANONIM`).
- **`gradableLogs`** (`analytics.ts`, exclou `SYSTEM_ACTIONS`): el % d'encert per alumne és `null` (UI/CSV mostren «—», mai 0 %) quan no hi ha intents avaluables; `meanDurationMs()` (exportSchema) es calcula sobre `gradableLogs` al `TeacherDashboard`.
- **`isSafeHttpUrl()`** (`src/lib/urlSafety.ts`): només `http:`/`https:`; aplicat a `TrapCaseRunner` i `MissionReferences`.
- **`reflectionKey()`** normalitza `.trim().toUpperCase()`.

## ♿ Accessibilitat

- `:focus-visible` global (`src/index.css`), `aria-label` en botons només-icona, `role="alert"` a les alertes crítiques del TPV, diàlegs amb Escape i retorn de focus (`src/hooks/useDialogA11y.ts`).
- **Criteris WCAG 2.1 AA aplicats; auditoria formal amb axe/Lighthouse pendent** (no hi ha certificació).

## 📚 Referències dels trap cases

`TrapCase.references?: TrapCaseReference[]` (`label`, `organism`, `citation`, `url?`) es pinta a `TrapCaseRunner` dins el bloc «Fonts i normativa de referència» (clau `trapCases.references`), tant si l'opció és correcta com si no. **Els 20/20 trap cases** (Sprint 4.1: 8 letals + TC11; Sprint 4.2: TC02–TC05, TC07, TC09, TC12, TC16, TC17, TC19, TC20) i les **4/4 missions** (Sprint 4.3, component `MissionReferences`) tenen referències oficials revisades i bloc «Fonts i normativa de referència» (clau `gamification.references`). Pendent únicament un vist-i-plau docent opcional de CFGM Farmàcia per a ús sumatiu oficial. Cap cas no ha de citar el `RD 1194/2011` (la norma correcta és el `RD 1675/2012`).

## 🧩 Mòduls (8)

| Mòdul | Estat real |
|---|---|
| `pos` | TPV amb motor clínic pur + `/pos/history` amb `db.actionLogs` |
| `backoffice` | Caducitats amb `useLiveQuery`; comandes/cadena de fred/estupefaents amb dades mock que registren logs d'avaluació; `SigreGame` amb D&D i log final |
| `laboratory` | `PntFormModule` (4 fórmules, toleràncies via `pntScoring`, signatura, `pntRecords` + `pnt_sign`); D&D d'utillatge + «Comprovar utillatge»; simuladors visuals |
| `merchandising` | Planograma D&D amb puntuació + «Comprovar puntuació» |
| `health` | SVB de 5 passos amb temporitzador i log; somatometria amb IMC i «Registrar valoració» |
| `gamification` | 4 missions + 20 trap cases + 6 insígnies reals + `StudentDebrief` + `TeacherDashboard` real |
| `project` | Projecte intermodular (`ExportDialog`); progrés **derivat d'evidències reals** amb `src/lib/intermodularEvidence.ts` (`evaluateIntermodularSteps`: logs, PNT, missions, trap cases — sense botó manual ni localStorage de passos; la clau antiga `intermodular-progress` s'esborra) |
| `dashboard` | KPIs reals amb `useLiveQuery` + enllaços |

## 🌍 i18n

`ca.json`, `es.json`, `en.json`: **624 claus idèntiques** i cap valor buit (test `src/lib/__tests__/i18n.test.ts`: paritat de claus, seccions, buits i interpolacions).

## 🧪 Tests (`vitest`)

**15 fitxers, 179 tests en verd**: `seed.test.ts`, `nomenclatorParser.test.ts`, `clinicalChecks.test.ts`, `exportAndAnalytics.test.ts`, `exportSecurity.test.ts`, `pntScoring.test.ts`, `badges.test.ts`, `i18n.test.ts`, `studentCode.test.ts`, `panicRgpd.test.ts`, `serviceWorker.test.ts`, `intermodularEvidence.test.ts`, `src/modules/gamification/__tests__/trapCases.test.ts`, `src/modules/gamification/__tests__/missions.test.ts` i `src/modules/project/__tests__/intermodularProject.test.tsx`.

## ⚠️ Limitacions conegudes (verificades)

1. **Interaccions limitades:** només els 142 fàrmacs del seed tenen `interactionsWith` (30 amb dades); el Nomenclátor del Ministeri **no porta ATC** i entra amb `interactionsWith: []` → el TPV avisa (`partial`/`none`).
2. **Referències clíniques:** els 20/20 trap cases i les 4/4 missions ja tenen referències oficials revisades (Sprints 4.1–4.3); pendent un vist-i-plau final opcional d'un/a docent de CFGM Farmàcia per a ús sumatiu oficial (vegeu `NOTICE.md`).
3. **Quota d'IndexedDB:** 20.532 registres del Nomenclátor; Firefox pot fallar, provar Chromium.
4. **Insígnies:** es calculen a partir de les evidències (no es desen com a estat separat).
5. **Sense PDF:** l'informe de l'alumne s'exporta en JSON i CSV (el catàleg antic de la guia parlava de PDF).
6. **Documentació:** sense correus ni rastres laborals; el contacte públic són les Issues i Discussions de https://github.com/jmonta23-okf/farma-sim.
7. **Referències clíniques:** els 20/20 trap cases i les 4/4 missions en tenen; cap contingut clínic queda ja sense referències revisades.
8. **Documents de referència:** `README`, `NOTICE`, `LICENSE-CONTENTS` i `docs/` ja estan alineats amb les xifres reals (Sprint 4).

## 🧪 Comandes

```bash
export PATH=/opt/hermes/tools/node-26.12.1-linux-arm64/bin:$PATH   # node Linux dins el contenidor

npm run dev                                  # Vite dev (5173)
node node_modules/typescript/bin/tsc -b      # tipus (0 errors)
npm run lint                                 # ESLint (0 errors)
npm test                                     # Vitest (179 tests)
node node_modules/vite/bin/vite.js build     # build → dist/ (~7,5 MB) + dist/sw.js
./node_modules/.bin/vite preview --port 8087 --host
```

## 🔀 Flux de Git i branques (regla permanent)

- **Repositori propi**: `/opt/data/vault/FARMA_SIM` és un repositori Git independent (branca `main`, darrera etiqueta `v1.0.3`; versió actual **1.0.4**), desacoblat del repo pare `/opt/data`. Remota única: `origin` = `git@github-farma:jmonta23-okf/farma-sim.git` (àlies SSH `github-farma` → clau de desplegament `~/.ssh/id_ed25519_farma_sim`).
- **Mai** no s'ha de fer servir `kai-knowledge.git` (ni cap branca del repo pare `/opt/data`) per a FARMA_SIM.
- **Treballar sempre en branca**: `feat/<tema>` per a funcionalitats o `fix/<tema>` per a correccions; no es treballa directament sobre `main`.
- **Abans d'integrar**: `npx tsc -b` (0 errors), `npm run lint` (0 errors), `npm test` (100 % en verd) i `npm run build` (0 avisos). La CI de `.github/workflows/ci.yml` ho torna a comprovar a cada `push` i `pull_request`.
- **Mai `git push` directe a `main`** sense ordre explícita de l'autor; les integracions a `main` es fan via pull request (remote `origin`).
- Identitat local exclusiva del repo: `Josep Montañà Piqué <jmonta23-okf@users.noreply.github.com>` (configurada amb `git config --local`, no `--global`).

## 📋 Protocol de relleu

1. Llegeix aquest fitxer i l'última entrada de `docs/SESSION_LOG.md`.
2. Verifica l'estat real abans de donar res per suposat (build, lint, tests, `git status`).
3. En acabar: afegeix una entrada a `docs/SESSION_LOG.md` (de més nou a més antic), actualitza aquest fitxer si canvien stack, DB, rutes o mòduls.
4. No facis `git push` ni canviïs remotes sense ordre expressa.

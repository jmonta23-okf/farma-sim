# FARMA-SIM · Registre de sessions

> Registre cronològic del desenvolupament de FARMA-SIM (de més nou a més antic).
> Prové del `Session Log` que abans vivia dins `AGENTS.md` i es va traslladar aquí
> durant el Sprint 0 (26/12/2026).

---

## 📜 Template de sessió

```markdown
### Session N — <Agent name> (<Data>)
- <Què s'ha fet, línia per línia>
- <Fitxers modificats/creats>
- **Bug fix:** <si n'hi ha>

#### 🟢 Com ho deixo
- <Estat dels servidors>
- <Què funciona>
- <Què NO funciona>

#### 🎯 Per al proper agent
1. <Primera tasca prioritària>
2. <Segona tasca>
```

---

### Session 18 — Sprint v1.0.4: fixos universals de `sanitat-sim-template v1.3.2` (referència `7fa5d93`) — 2026-12-29

- **Service Worker Cloudflare-safe:** nou `src/lib/swSource.ts` (generador pur) usat per `farmaSimServiceWorker()` a `vite.config.ts`. Precache amb **`'/'`** (mai `/index.html`), exclusió explícita de `sw.js`, `.map`, fitxers ocults, `wrangler.json`, `.assetsignore`, `_headers` i `_redirects`; **conserva `/nomenclator_enriched.csv`** (cache-first per `/assets/*` i `.csv`). Fallback de navegació SPA a `caches.match('/')` amb reconstrucció quan `hit.redirected === true`. Nou **`public/_headers`** (`Cache-Control: no-cache, no-store, must-revalidate` per a `/sw.js` i `/index.html`).
- **Icones PNG:** generades amb Pillow des del disseny de `favicon.svg` → `public/icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`; `manifest.json` i `apple-touch-icon` actualitzats.
- **`PwaNotice.tsx`:** la primera visita ja no recarrega (`hadController` + `reloadRequested` ref; només recarrega amb controlador previ substituït o clic a «Actualitza»).
- **Pànic RGPD:** nou `src/lib/panicRgpd.ts` (`clearCachesSafe` esborra només cachés `farma-sim-user-data*`, **mai** l'app-shell `farma-sim-*`; `defaultPanicEnv` propaga `errors[]` i llança si `!ok || errors.length > 0`; `executeStudentPanic(studentId)` esborra només `actionLogs`, `pntRecords`, reflexió, entrada de `useMissionStore` i `farma-sim-auth` de l'alumne actiu; `executePanicRgpd()` global només al `TeacherDashboard`) i nou `src/components/shared/PanicRgpdButton.tsx` (2 passos escrivint `ESBORRAR`, `useDialogA11y`, autofocus a `#panic-confirm`). `useDialogA11y` amb focus trap real (Tab/Shift+Tab des del contenidor). Sessió docent a `sessionStorage` (`src/lib/teacherSession.ts`, `farma-sim-teacher-session`, mai a `localStorage`); sessions importades del docent a `sessionStorage` (`src/lib/teacherSessions.ts`, sobreviuen a F5).
- **CSV segur i importació:** `csvCell()` a `exportSchema.ts` aplicat a `exportStudentLogsCSV` i `buildAggregateCsv`; parser RFC-4180 (`parseCsvRecords`/`detectCsvDelimiter`: cometes, salts de línia dins cometes, delimitador `,` o `;`); `exportDate` determinista (màxim timestamp dels logs); deduplicació només avisa si `added > 0`; `gradableLogs()` (exclou `SYSTEM_ACTIONS`) i `meanDurationMs()` al `TeacherDashboard`; «—» (mai 0 %) quan l'alumne no té cap intent avaluable; nous `src/lib/studentCode.ts` (rebutja DNI/NIE amb `-`/`_`, dígits solts, punts/espais/accents) i `src/lib/urlSafety.ts` (`isSafeHttpUrl`, aplicat a `TrapCaseRunner` i `MissionReferences`); `reflectionKey` normalitzat `.trim().toUpperCase()`; `parseJsonExport` rebutja `studentId` no vàlid (excepte `ANONIM`); avisos de PIN d'exemple (bàner) i avís d'IA a `StudentDebrief`; «anonimitzat» → **«pseudonimitzat»** a les claus `debrief`/`export`.
- **Documentació legal:** `NOTICE.md` amb calendari RIA + **Reglament (UE) 2026/1744** (art. 4/5: 2/02/2025 i redacció art. 4: 27/07/2026 · art. 50: 2/08/2026 · art. 5(1)(ba)–(bb) i fi pròrroga art. 111(4) marcatge art. 50.2: 2/12/2026 · Annex III: 2/12/2027 · Annex I: 2/08/2028), separació **art. 13 TRLPI** / **art. 32 TRLPI**, cita completa de les *Orientacions per a l'ús de la intel·ligència artificial als centres educatius* (setembre 2026, CC BY 4.0), i secció RGPD/pseudonimització/Pànic.
- **Llicència dels continguts → CC BY-SA 4.0:** `LICENSE-CONTENTS.md` regenerat, `README.md`, `NOTICE.md`, `docs/GUIA_DOCENT_FARMA_SIM.md`, `AGENTS.md`, `Sidebar`, `LicenseFooter` (enllaç `by-sa/4.0`) i claus `license.cc*`.
- **Versió 1.0.4:** `package.json`, `package-lock.json` i `buildExportPayload`. i18n **624 claus** simètriques (`ca`/`es`/`en`), amb la secció nova `panic.*`.
- **Tests nous:** `studentCode.test.ts`, `panicRgpd.test.ts`, `serviceWorker.test.ts`, `exportSecurity.test.ts` → **15 fitxers, 179 tests en verd**.
- **Verificació:** `tsc -b` 0 · `npm run lint` 0 errors/0 warnings · `npm test` 179/179 · `npm run build` OK (`dist/` 7,1 MB, 0 avisos, `dist/sw.js` versió `40a864173a70` amb 19 fitxers precachejats).

---

### Session 17 — Repositori Git propi i Deploy Key SSH (FARMA_SIM desacoblat de /opt/data) — 2026-12-27

- **Desacoblament del repo pare**: afegit `/vault/FARMA_SIM/` a `/opt/data/.gitignore` i `git -C /opt/data rm -r --cached vault/FARMA_SIM` (cap fitxer del disc esborrat: 144 fitxers abans i després). `git ls-files -- vault/FARMA_SIM` → 0; el commit local del pare queda pendent (no s'ha tocat la remota `kai-knowledge.git`).
- **Repo propi**: `git init -b main` a `/opt/data/vault/FARMA_SIM`, identitat local (`Josep Montañà Piqué <jmonta23-okf@users.noreply.github.com>`), 107 fitxers / 6,78 MB / cap fitxer > 6 MB (exclosos `node_modules`, `dist`, `prescripcion`, `Medicamentos.xls`, `.DS_Store`), commit inicial `84bf463` i etiqueta `v1.0.3`.
- **Deploy Key SSH**: `~/.ssh/id_ed25519_farma_sim` (ed25519, comentari `kai-farma-sim-deploy`; `~/.ssh` 700, privada 600, pública 644), bloc `Host github-farma` a `~/.ssh/config` (`IdentitiesOnly yes`) i remota `origin` = `git@github-farma:jmonta23-okf/farma-sim.git`. `~/.ssh` és a `/opt/data/home/.ssh` (mateix dispositiu que `/opt/data`, virtiofs → persistent). Cap `push`.
- **AGENTS.md**: nova secció «Flux de Git i branques (regla permanent)» (branques `feat/*`/`fix/*`, `tsc`/`lint`/`test`/`build`, mai push directe a `main` sense ordre explícita, mai `kai-knowledge.git` per a FARMA_SIM).

---

### Session 16 — Preparació GitHub (`jmonta23-okf/farma-sim`) — 2026-12-26

- **Contacte públic**: eliminat el correu laboral del centre de tots els documents (fitxa i Annex D de `docs/GUIA_DOCENT_FARMA_SIM.md`, `NOTICE.md` i esment històric de `SESSION_LOG.md`) i substituït pels canals públics del repositori: Issues (`https://github.com/jmonta23-okf/farma-sim/issues`) i Discussions (`https://github.com/jmonta23-okf/farma-sim/discussions`). `AGENTS.md` actualitzat.
- **URLs del repositori**: `README.md` amb `git clone https://github.com/jmonta23-okf/farma-sim.git`, enllaços a Issues/Discussions i cap marcador `<usuari>` (0 coincidències).
- **Requisit de Node.js**: `README.md` amb l'apartat «Requisits» (**Node.js >= 20.19**, recomanat **>= 22.12 LTS**; Vite 8 no funciona amb Node 18) i `engines` a `package.json` (`^20.19.0 || >=22.12.0`).
- **CI bàsic** (`.github/workflows/ci.yml`): `push` i `pull_request` a `main`, `actions/checkout@v4`, `actions/setup-node@v4` (Node 22, `cache: npm`), `npm ci`, `npx tsc -b`, `npm run lint`, `npm test`, `npm run build`.
- **Auditoria** de rastres laborals o interns (domini del correu del centre, usuari antic del repositori, IPs de xarxa local i correu personal) amb cerca recursiva, excloent `node_modules`, `dist` i `prescripcion` → **0 coincidències**.
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` **131/131 en verd** (11 fitxers) · `npm run build` OK (`dist/` 7,5 MB, `dist/sw.js` regenerat, 0 avisos).
- **Foto final del `git init` net simulat** (respectant `.gitignore`): **107 fitxers**, **~6,8 MB** en total, cap fitxer > 6 MB; el més gran és `public/nomenclator_enriched.csv` (5,6 MB).

---

### Session 15 — Sprint 4.5 (v1.0.3): Projecte Intermodular basat en evidències reals — 2026-12-26

- **Problema**: `/project` permetia clicar «Completat» als 5 passos i obtenir el 100 % sense fer cap activitat; a més generava logs `"Intermodular Step Completed"` que inflaven el `TeacherDashboard`, i l'exportació des d'`ExportDialog` no incloïa `meta.course` ni la `reflection` desada a `StudentDebrief`.
- **Avaluador pur nou** (`src/lib/intermodularEvidence.ts`): `evaluateIntermodularSteps({ studentId, actionLogs, pntRecords, completedMissions, completedTrapCases })` → per a cada pas `{ stepId, status: 'completed' | 'retry_needed' | 'pending', route, secondaryRoute?, evidenceSummary?, evidenceTimestamp?, hadErrorAttempt, missing[] }`.
  - **step-1** (`/backoffice`): `order_reception` sense error **i** `cold_chain_decision` sense error.
  - **step-2** (`/laboratory/pnt`): PNT signat amb `validationScore >= 60` i nom amb «Iode» (o `pnt_sign` sense error que citi Iode); un PNT d'una altra fórmula no compta.
  - **step-3** (`/gamification/mission/english-emergency`, secundària `/gamification/trap-cases/TC20`): `tc19` o `tc20` superats, o missió `english-emergency`.
  - **step-4** (`/health`): `svb_sequence` sense error o missió `english-emergency`.
  - **step-5** (`/backoffice/sigre`): `sigre_game` sense error.
  - Aïllament per `studentId` (logs i PNT); els casos trampa i missions viuen a `useMissionStore` indexats per alumne actiu.
- **`IntermodularProject.tsx` reescrit**: eliminat el botó manual «Completar pas» i el log `"Intermodular Step Completed"`; `useLiveQuery` sobre `db.actionLogs` i `db.pntRecords` filtrats per `studentId` + `useMissionStore`; per pas: estat verd «Completat amb evidència real» amb resum i data, o requisit pendent + avís «Últim intent amb errors — torna-ho a intentar» + botó «Realitzar activitat →» (navega a la ruta real) + enllaç secundari al cas trampa TC20; nota per a 1r curs al pas 2 en lloc d'enviar-lo a una pantalla bloquejada; llegenda que el progrés es calcula automàticament; corregit «Solució de Iode 2 %». La clau antiga `localStorage['intermodular-progress']` s'esborra i ja no es llegeix mai; eliminats `src/lib/intermodularProgress.ts` i el seu test.
- **`ExportDialog.tsx` i `StudentDebrief.tsx`**: passen `course` amb `courseLabelForRole(role)` (`1r curs` / `2n curs` / `Docent`, `src/lib/courseLabel.ts`) i la `reflection` de l'alumne actiu (`readReflection(studentId)`).
- **Versió**: `package.json` i `buildExportPayload` → **1.0.3**.
- **i18n**: claus noves `intermodular.*` (estats, requisits `intermodular.req.*`, botons, nota de progrés automàtic) simètriques a `ca`/`es`/`en`.
- **Tests**: nou `src/lib/__tests__/intermodularEvidence.test.ts` (11 tests: 0/5, step-1 parcial/complet/error, PNT Iode 40 → retry / 85 → completed, altra fórmula no compta, `pnt_sign`, tc19/tc20/missió, svb, sigre, aïllament B99, 5/5); `src/modules/project/__tests__/intermodularProject.test.tsx` actualitzat (sense botó manual, localStorage antic 5/5 → 0/5, corrupte {type,key,ref,props} no peta, nota de 2n curs per a 1r curs). Total **131 tests en 11 fitxers**.
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` 131/131 · `npm run build` OK.

---

### Session 14 — Hotfix v1.0.2: crash React #31 a /project (IntermodularProject) — 2026-12-26

- **Causa arrel**: `IntermodularProject` desava `steps` sencers a `localStorage['intermodular-progress']` amb `JSON.stringify(steps)`. Cada pas portava `icon: <Package size={20} />` (un element React); al serialitzar-lo es perdia el símbol `$$typeof` i quedava `{ type, key, ref, props }`. En la següent visita, `readSavedProgress()` retornava aquell objecte com a `step.icon` dins l'estat i el render feia `{step.icon}` → **«Minified React error #31 (object with keys {type, key, ref, props})»**.
- **Estat de React només amb dades pures**: `completedIds: IntermodularStepId[]` (`step-1`…`step-5`); els passos són una definició estàtica (`CASE_STUDY_STEPS` amb `icon: 'package' | 'flask' | 'cart' | 'heart'`) i les icones es resolen al render amb `STEP_ICONS[step.icon]` (`<StepIcon size={20} />`). Eliminat el `useEffect` que desava; ara s'escriu en completar un pas i s'esborra en reiniciar.
- **Parser segur** (`src/lib/intermodularProgress.ts`, amb zod): `parseProgress`/`sanitizeProgress`/`serializeProgress`/`readSavedProgress`/`writeSavedProgress`/`clearSavedProgress`. Format v1 `{ version: 1, completedStepIds }`; migra el format llegat (matriu) quedant-se només `id` + `completed` i descartant les icones; filtra ids desconeguts/duplicats/tipus; qualsevol JSON corrupte o `{type,key,ref,props}` a l'arrel → progrés buit. Segur en SSR (sense `localStorage` retorna estat buit).
- **Tests**: `src/lib/__tests__/intermodularProgress.test.ts` (6 tests: v1 vàlid, corrupte/buit, objectes d'element React, migració llegat, filtres, Storage simulat) i `src/modules/project/__tests__/intermodularProject.test.tsx` (3 tests SSR amb `renderToString`: 5 passos, localStorage llegat amb icones → 1/5, valor corrupte a l'arrel → 0/5). Smoke addicional `ssr_project_test.mjs`.
- **Versió**: `package.json` i `buildExportPayload` → **1.0.2**.
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` 123/123 (11 fitxers) · `npm run build` OK · `curl http://localhost:8087/project` 200 amb el nou `dist/`.

---

### Session 13 — Sprint 4.4 (v1.0.1): alineació amb «Orientacions IA 2026» i art. 50 RIA — 2026-12-26

- **Pseudonimització reforçada ([OIA-03], [OIA-37])**: `profile.nameLabel` → «Àlies o inicials (opcional — no escriguis nom i cognoms)», avís de privadesa reforçat (codis `A01`, `A02`…) i placeholder de codi actualitzat (ca/es/en).
- **Exportació anonimitzada per defecte**: `exportStudentLogs(studentId, studentName?, course?, { anonymized, reflection })` amb `anonymized = true` per defecte (omet `meta.studentName`). Commutador «Exportar anonimitzat (només codi d'alumne)» a `StudentDebrief` i `ExportDialog`; `TeacherDashboard` recorda que no s'han de pujar CSV/JSON identificables a eines d'IA externes.
- **Reflexió metacognitiva opcional ([OIA-32], [OIA-36])**: `reflection?: string` (màx. 1.000 caràcters) a `ExportPayloadV1Schema` (i al llegat), a `ParsedImport` i a `buildExportPayload`; `src/lib/reflection.ts` (localStorage `farma-sim:reflection:<studentId>`); textarea i nota de privadesa a `StudentDebrief`; detall desplegable «Reflexió de l'alumne — per a revisió docent humana» a la taula de `TeacherDashboard`.
- **Transparència d'IA a la UI ([OIA-07], [OIA-31])**: nova secció «Declaració d'ús de la intel·ligència artificial» al modal `LicenseFooter` (`license.aiDeclarationTitle`, `license.aiDeclarationText`).
- **Documentació**: `NOTICE.md` amb la declaració d'ús de la IA (Qwen 3.7 Plus, Hermes Agent/Kai, revisió externa assistida), art. 50 RIA (aplicable des del 02/08/2026, sense usos prohibits/d'alt risc en *runtime*) i art. 32 TRLPI; `README.md` amb «Ús d'IA, privadesa i sostenibilitat» (`[OIA-09]`); `docs/GUIA_DOCENT_FARMA_SIM.md` amb la secció 12 «Marc d'ús responsable de la IA (Orientacions setembre 2026)» (Annex 5, escala de nivell, avaluació i protecció de dades, detectors, activitat M1664, cita bibliogràfica); `AGENTS.md` amb la política de treball amb agents (`[OIA-08]`, `[OIA-10]`).
- **Versió**: `package.json` i `buildExportPayload` → **1.0.1**.
- **Tests**: `exportAndAnalytics.test.ts` +3 (reflection acceptada/rebutjada > 1.000, exportació anonimitzada vàlida, compatibilitat enrere v1 sense `reflection`). Total: **114 tests en 9 fitxers**.
- **i18n**: 16 claus noves simètriques (total 574 claus a ca/es/en).
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` 114/114 · `npm run build` OK.

---

### Session 12 — Sprint 4.3: correccions clíniques, de codi i referències a les 4 missions — 2026-12-26

- **Seed (forats d'interacció de la Missió 1)**: `712008` (Ibuprofèn 20 mg/ml susp. oral) i `712005` (Nolotil 2 g/5 ml ampolles) passen a `interactionsWith: ['B01AA07']`; asserció nova a `seed.test.ts`.
- **`MissionGuardiaDeMati.tsx`**:
  - `completeMission('guardia-de-mati')` → **`completeMission('morning-shift')`** (coincideix amb el catàleg de `GamificationModule`).
  - El +20 de «dispensar medicament correcte» només s'atorga si el fàrmac triat és **paracetamol oral (`atcCode === 'N02BE01'`)**.
  - `adv-err`: **2 comp. de 1 g cada 6 h = 8 g/dia** (4 preses/dia), més del doble del límit de 3 g/dia en gent gran.
  - Matís CIMA: el límit de **3 g/dia** és el recomanat **en gent gran** (reducció del 25 % sobre el màxim general de 4 g/dia en adults sans) i el paracetamol és l'analgèsic d'elecció amb acenocumarol però l'**ús prolongat o a dosis altes pot potenciar l'INR** (coherent amb TC01).
  - `Prenc l'${sintromPrinciple} de sempre` (article correcte), espais a les unitats (`1 g`, `3 g`, `8 g`, `> 3 dies`), eliminat el pas mort `'checkout'` del tipus `Step`.
  - Bloc de referències: FT Sintrom 4 mg (CIMA, reg. 25670, sec. 4.5) i FT Paracetamol 1 g EFG (reducció del 25 % en gent gran).
- **`MissionRecepcioSostenible.tsx`**: «El registre» (no «registro»); «paperera normal» unificat; `10 mg` / `1 g`; custòdia d'estupefaents en **armari de seguretat o caixa forta tancats amb clau, sota responsabilitat del farmacèutic** (CGCOF); nota pedagògica `missionRecepcio.sigreNote` (SIGRE Blanc/Groc = simplificació didàctica; a la farmàcia real hi ha un únic Punt SIGRE); Q2 reformulada a «xeringa o agulla solta usada» amb l'excepció de les plomes precarregades d'insulina; Q3 amb la instrucció oficial de CIMA (doblegar el pegat, sobre original, fora de l'abast d'infants, Punt SIGRE). Referències: SIGRE, FT Fentanilo Matrix (CIMA), RD 1675/2012, CGCOF.
- **`MissionFormulacioEmergencia.tsx`**: `crema base LHP` → **crema base de Beeler (FN/2003/EX/002)** amb explicació de `csp` = «quantitat suficient per a»; `greeting` opció 2 alineada amb l'**art. 42.2 del RDL 1/2015** (mitjans necessaris o encàrrec excepcional a farmàcia elaboradora autoritzada); PNT: pas 1 amb verificació de recepta, higiene de mans i EPI; pas 2 amb doble verificació de la pesada; pas 5 amb signatura del farmacèutic responsable i conservació documental ≥ 1 any post-caducitat (RD 175/2001); espais a les unitats. Referències: RD 175/2001, RDL 1/2015 art. 42, Formulario Nacional (AEMPS).
- **`MissionEnglishEmergency.tsx`**: feedback de l'aspirina reescrit (AAS + lisinopril = menor efecte antihipertensiu i risc renal; palpitacions en hipertens → valoració mèdica, sense automedicació); «RCP or recovery position» → **«CPR or recovery position»**; feedback de la seqüència **ERC 2025** (Safety → Check responsiveness → Call 112 speakerphone + AED → Open airway → Check breathing 10 s → CPR 30:2 o PLS); pas 2 de `SVB_STEPS` amb mans lliures i DEA; `successMessage` de `ca.json` traduït al català; migrats a `useTranslation` els 5 literals (`continueReanimation`, `patientName`, `subtitleComplaint`, `subtitleHistory`, `subtitleCollapse`). Referències: ERC Guidelines 2025 Adult BLS (doi 10.1016/j.resuscitation.2025.110771) i FT Lisinopril (CIMA).
- **Component nou** `src/modules/gamification/MissionReferences.tsx` (reutilitza `TrapCaseReference`; clau `gamification.references`); unió d'organismes ampliada amb `SIGRE` i `CGCOF` (i `trapCases.test.ts` actualitzat).
- **Tests**: `src/database/__tests__/seed.test.ts` (712008/712005); nou `src/modules/gamification/__tests__/missions.test.ts` (IDs de `completeMission` = catàleg, absència de les regressions textuals i presència del bloc de referències a les 4 missions).
- **Documentació**: `NOTICE.md` i `AGENTS.md` — **20/20 trap cases + 4/4 missions** amb revisió clínica/normativa i referències oficials; pendent només el vist-i-plau docent opcional.
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` 100 % verd · `npm run build` OK (0 avisos).

---

### Session 11 — Sprint 4.2: revisió clínica/normativa dels 11 trap cases pendents, referències 20/20 i fix espòiler TC01 — 2026-12-26

- **TC01 (espòiler)**: el `label` de `tc01-a` ja no diu `(error: 600 mg requereix recepta)`; l'explicació (*«A més, l'ibuprofèn 600 mg requereix recepta mèdica.»*) passa al `feedback` de `tc01-a`.
- **TC02**: «10 dies naturals» des de la prescripció o la data prevista de dispensació/visat, amb l'excepció de fins a 90 dies naturals en vacunes individualitzades antial·lèrgiques o bacterianes. Referència: RD 1718/2010 (BOE-A-2011-1013).
- **TC03**: esomeprazol = principi actiu diferent, no substituïble automàticament; en substituir un EFG cal informar el pacient; codis ficticis `123456`/`789012` substituïts per **CN 712046** (Omeprazol 20 mg EFG del seed) i «CN fictici» per a l'esomeprazol. Referències: RDL 1/2015 art. 89 (BOE-A-2015-8343) i Orden SCO/2874/2007 (BOE-A-2007-17420).
- **TC04**: decimals amb coma (`0,125 mg`, `0,25 mg`) i «Sra. Carme» unificat; digoxina com a principi actiu de marge terapèutic estret. Referències: Orden SCO/2874/2007, Annex I (BOE-A-2007-17420) i llista de medicaments d'alt risc (ISMP-España/SNS).
- **TC05**: paracetamol 500 mg = EFP a Espanya (revisar dosi màxima diària, duplicitats i contraindicacions); si calgués un medicament amb recepta d'un país de la UE, s'aplica la recepta transfronterera. Referències: RD 81/2014 (BOE-A-2014-1331), Directiva 2011/24/UE i Directiva d'Execució 2012/52/UE.
- **TC07 (error legal corregit)**: eliminades les 3 mencions a «ús hospitalari»; la hidroquinona al 4 % (40 mg/g) és un medicament **subjecte a prescripció mèdica («amb recepta»)**, dispensable en oficina de farmàcia, i **prohibida en cosmètics a la UE** (llevat d'ús professional en ungles artificials ≤ 0,02 %). Referències: fitxa tècnica HQUIN 40 mg/g (CIMA, reg. 81390) i Reglament (CE) 1223/2009 (Annex II, entrada 1339; Annex III, entrada 14).
- **TC09**: redacció neta (FPS 50+, reaplicació cada 2 h, fototipus II, categories SPF UE i UVA-PF ≥ 1/3 de l'SPF). Referència: Recomanació 2006/647/CE.
- **TC12**: alineat amb TC10 — quarantena i marcatge «NO UTILITZAR»; no administrar ni descartar a cegues fins a la valoració del laboratori/Salut Pública (tot i que les vacunes solen ser les més sensibles). Referències: Manual de vacunacions de Catalunya (ASPCAT, 2022) i Manual de inmunizaciones en línea (CAV-AEP).
- **TC16**: totes les ocurrències de «tossiu» → **«tosseix»** (5 llocs: trap, 3 feedbacks i correctAction). Referència: ERC Guidelines 2025: Adult Basic Life Support (Smyth MA et al., Resuscitation 2025;215(Suppl 1):110771).
- **TC17**: «glucola» (marca) substituïda per «glucosa/dextrosa oral (sucre, suc, gel o comprimits de glucosa)»; **15–20 g** si està conscient i pot empassar. Referència: ERC Guidelines 2025: First Aid (Djärv T et al., Resuscitation 2025;215(Suppl 1):110752).
- **TC19**: a `tc19-b` i `correctAction`, signes d'alarma (sang a les femtes, pèrdua de pes, anèmia, dolor intens) i mesures higienicodietètiques (fibra, hidratació, exercici) abans de recomanar un laxant. Referència: NICE/CKS — Constipation (nou organisme `NICE/CKS` a la unió `TrapCaseReference['organism']`).
- **TC20**: matís de la reactivitat creuada — en la hipersensibilitat no immunològica per inhibició de la COX-1 (EREA/NERD, urticària/angioedema) és molt freqüent/gairebé sistemàtica entre AINEs potents; paracetamol a dosis baixes (500-650 mg) sol ser segur, però a dosis ≥ 1.000 mg pot donar reacció creuada en ~20-25 % dels pacients amb intolerància greu a la COX-1. Referència: Kowalski ML et al. Allergy 2013;68(10):1219-1232 (EAACI Position Paper).
- **Tests** (`trapCases.test.ts` reescrit): 20/20 amb `references.length >= 1`; `tc01-a.label` sense `(error:`; TC07 sense «hospitalari»; TC16 sense «tossiu»; TC17 sense «glucola»; TC02 «10 dies naturals»/«90 dies naturals»; TC12 amb «NO UTILITZAR»; TC20 amb COX-1 i 20-25 %; unió d'organismes amb `NICE/CKS`.
- **Documentació**: `NOTICE.md` i `AGENTS.md` reflecteixen els **20/20 trap cases** amb referències oficials revisades; pendent únicament un vist-i-plau final opcional d'un/a docent de CFGM Farmàcia per a ús sumatiu oficial.
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` en verd · `npm run build` OK (0 avisos).

---

### Session 10 — Sprint 4.1: auditoria clínica/normativa dels 8 trap cases letals + TC11 i fix ATC B01AA07 — 2026-12-26

- **Fix crític d'ATC**: l'acenocumarol (Sintrom 4 mg, `712020`) tenia `B01AA04` (fenprocumona); corregit a **`B01AA07`** a tot el seed (16 substitucions) i a les fixtures de `clinicalChecks.test.ts` i `MissionGuardiaDeMati.tsx` (3 llocs). `atcMappings.ts` ja tenia `B01AA07` i ara documenta també `FENPROCUMONA → B01AA04`.
- **Contradicció TC01 ↔ Paracetamol 1 g resolta**: `712001` ja no porta `B01AA07` a `interactionsWith` (coherent amb `712002` i `712003`), amb comentari al seed i nota al feedback correcte de TC01: l'ús continuat o a dosis altes de paracetamol pot potenciar l'INR (fitxa tècnica de Sintrom, sec. 4.5) i cal dosi baixa i curta durada amb control d'INR.
- **Suport de referències a `TrapCase`**: `TrapCaseReference { label, organism, citation, url? }` amb unió d'organismes (`BOE`, `EUR-Lex/UE`, `AEMPS/CIMA`, `AESAN`, `EFSA`, `ISMP-España/SNS`, `Ministerio de Sanidad/NHS`, `ASPCAT/CAV-AEP`, `ERC`, `WHO`, `Estudi científic`) i camp opcional `references?: TrapCaseReference[]`. `TrapCaseRunner` pinta el bloc «Fonts i normativa de referència» (clau `trapCases.references`, simètrica als 3 idiomes) dins la targeta de resultat **tant si l'opció és correcta com si no**, amb enllaços `target="_blank" rel="noopener noreferrer"`.
- **9 casos auditats amb correccions i referències**:
  - **TC01**: «SEMPRE», «en lloc d'Ibuprofèn», Ibuprofèn 600 mg = recepta, paracetamol a dosi baixa/curta durada; referències CIMA Sintrom, WHO ATC `B01AA07` i Shorr et al. (Arch Intern Med. 1993;153:1665-1670).
  - **TC06**: *Illicium verum* vs contaminació per *Illicium anisatum* (anisatina/neoanisatina) + veranisatines, alerta Sanitat 2001 / AESAN 2009; referències AESAN-2009-015 i Decisió 2002/75/CE.
  - **TC08**: «obligatori» → «recomanat» (400 µg/dia preconcepcional fins a setmana 12), text de `tc08-c` matisat (àcid fòlic + iode valorat amb llevadora/ginecòleg), UL de retinol EFSA; referències EFSA Journal 2015;13(3):4028 i GuiaSalud GPC embarazo y puerperio (2014).
  - **TC10**: pèrdua d'estabilitat tèrmica acumulativa, aïllar i marcar «NO UTILITZAR» davant trencament de cadena de fred; referències Manual de vacunacions de Catalunya (ASPCAT, 2022) i CAV-AEP.
  - **TC11**: **`RD 1194/2011` → `RD 1675/2012`** (BOE-A-2012-15711, Ordre PRE/2436/2013), matís de recepta electrònica/retirada per tercer, «Delegació del Govern» → Departament de Salut de la Generalitat, sanció genèrica substituïda pel règim sancionador del RDL 1/2015 (arts. 111 i 114).
  - **TC13**: enunciat a «10 càpsules de Diazepam 10 mg (total: 0,1 g = 100 mg)», decimals amb coma; referències RD 175/2001 i llista MARC.
  - **TC14**: «immunodeprimits», context de farmàcia hospitalària/laboratori autoritzat i purga «validada (habitualment 15-30 minuts segons fabricant i PNT)»; referències Guía de buenas prácticas (Ministerio de Sanidad, 2014) i RD 175/2001.
  - **TC15**: solubilitat del KCl (~34 g/100 mL a 20 °C), decimals amb coma i record que el KCl concentrat mai no s'administra en bolus IV directe; referències llista MAR i OMS (Medication Without Harm).
  - **TC18**: criteris d'avís al 112 ampliats (primera crisi, lesió, embaràs o no recuperació de consciència); referència ERC Guidelines 2025: First Aid.
- **També s'ha corregit** el subtítol del Llibre d'Estupefaents (`narcotic.subtitle` a `ca`/`es`/`en`), que citava el mateix `RD 1194/2011` equivocat → `RD 1675/2012`.
- **Tests**: `seed.test.ts` amb assercions de `B01AA07` (i 0 fàrmacs amb `B01AA04`, paracetamol 1 g sense l'ATC); nou `src/modules/gamification/__tests__/trapCases.test.ts` (referències dels 9 auditats, els 11 pendents sense referències, cap menció a `1194/2011`, forma i organismes vàlids, URL https).
- **Pendent**: els 11 casos restants (`TC02–TC05, TC07, TC09, TC12, TC16, TC17, TC19, TC20`) encara no tenen referències oficials revisades.
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` en verd · `npm run build` OK.

---

### Session 9 — Sprint 4: i18n 100%, insígnies vives, PWA offline, WCAG bàsic i docs honestos — 2026-12-26

- **i18n 100 % simètric**: `ca.json`, `es.json` i `en.json` tenen **554 claus idèntiques** i cap valor buit; test `src/lib/__tests__/i18n.test.ts` (paritat de claus, seccions, buits i coincidència d'interpolacions `{{...}}`). S'han completat les 63 claus antigues que faltaven a `es`/`en` i s'han afegit els espais nous (`narcotic`, `license`, `eprescription`, `productBox`, `nomenclatorStatus`, `nomenclatorSearch`, `coldChain`, `orderReception`, `missionEnglish`, `missionGuardia`, `missionFormulacio`, `missionRecepcio`, `gamificationExtra`, `badges`, `pwa`, `common.changeLanguage`, `sidebar.licenseInfo`, `export.*`).
- **12 components migrats a `useTranslation`**: NarcoticBookModule, LicenseFooter, MissionEnglishEmergency, ColdChainModule, MissionGuardiaDeMati, OrderReceptionModule, NomenclatorStatus, NomenclatorSearch, MissionFormulacioEmergencia, MissionRecepcioSostenible, EprescriptionReader i ProductBox. Excepció pedagògica respectada: els diàlegs de la pacient de *MissionEnglishEmergency* continuen **en anglès** als tres idiomes (avaluen M0156); només s'han traduït UI, botons, fases, rúbrica i feedback.
- **Insígnies reals** (`src/lib/badges.ts`): 6 insígnies connectades a evidències de l'alumne actiu (`actionLogs`, `completedMissions`, `completedTrapCases`, `pntRecords`):
  - `expiry-lynx` → bloquejar una recepta caducada al TPV (`prescription_expired_blocked`) o superar TC02.
  - `surgeon-dust` → PNT signat amb 100 punts (0 ingredients fora de tolerància).
  - `english-pharm` → missió `english-emergency` o TC19 + TC20.
  - `first-responder` → `svb_sequence` o trap case superat amb `durationMs < 60.000`.
  - `trap-master` → ≥ 10 trap cases diferents superats.
  - `survivor` → un trap case de gravetat `letal` superat.
  `AchievementsView` les mostra desbloquejades/bloquejades amb i18n i `StudentDebrief` en fa un resum (X/6 + icones). `PosModule` registra ara `prescription_expired_blocked`. Test `badges.test.ts` (totes sis, bloquejades i desbloquejades).
- **PWA real amb SW propi**: plugin `farmaSimServiceWorker()` dins `vite.config.ts` que, després del build, llegeix `dist/`, calcula una versió sha256 truncada del contingut i escriu `dist/sw.js` amb la llista real de fitxers precachejats (**15 fitxers, ~7,1 MB, inclòs `/nomenclator_enriched.csv`**). Estratègies: navegació SPA *network-first* + fallback `/index.html`; `/assets/*` i `.csv` *cache-first*; resta *network-first*; neteja de cachés `farma-sim-*` antigues a `activate`; `SKIP_WAITING` per missatge. Registre a `src/main.tsx` només en `import.meta.env.PROD`. `PwaNotice` (muntat a `App.tsx`) mostra avís de «nova versió disponible» (botó Actualitza) i «sense connexió».
- **Retocs d'accessibilitat (WCAG 2.1 AA bàsic)**: `:focus-visible` global a `src/index.css`; `aria-label` traduïts als botons només-icona (Sidebar idioma/llicència, TPV alerta/eliminar article/tancar modal de pacient, reiniciar reacció, verificació de línia a recepció de comandes); `role="alert"`/`aria-live` a les alertes del TPV (allergy, interaction, expired; `status` per a les informatives); hook nou `src/hooks/useDialogA11y.ts` amb tancament per `Escape`, focus inicial i retorn de focus, aplicat a `ExportDialog`, `RoleSelectorModal` i `LicenseFooter`. `ExportDialog` també migrat a i18n (`export.projectTitle`, `projectNote`, `nameLabel`, `idLabel`, `jsonFormat`, `csvFormat`).
- **`LICENSE` net per a GitHub**: text oficial íntegre de la GPL-3.0 **des de la primera línia** (verificat byte a byte contra `/usr/share/common-licenses/GPL-3`) amb `Copyright (C) 2026 Josep Montañà Piqué` al bloc *How to Apply These Terms*.
- **Documentació honesta**: `README.md` reescrit amb les xifres reals (142 fàrmacs, 30 pacients, 50 receptes, 20.532 registres, 4 missions, 20 trap cases, 6 insígnies, 554 claus i18n, PWA amb SW propi, Vitest) i la URL `jmonta23-okf/farma-sim` com a adreça del repositori; `NOTICE.md` (2026, revisió clínica pendent dels 20 trap cases excepte TC11, sense suport institucional, criteris WCAG en lloc de «certificat»); `LICENSE-CONTENTS.md` (30 pacients, 20 trap cases, 4 missions, sense «glossari bilingüe»); `docs/NOMENCLATOR_INTEGRATION.md` (estadístiques reals del CSV, 234 correspondències ATC, cobertura clínica honesta, caché offline); `docs/GUIA_DOCENT_FARMA_SIM.md` (rol/PIN com a bloqueig UX, importador JSON/CSV, 4 missions implementades vs. full de ruta, insígnies reals, criteris WCAG).
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` **90/90 en 7 fitxers** · build OK amb `dist/sw.js` (15 fitxers precachejats) i **cap avís de chunk > 500 kB** (grup `locales` afegit a `vite.config.ts`) · `dist/` 7,5 MB · cap fitxer > 6 MB en un `git init` net simulat.
- **Pendent**: revisió humana de les fonts normatives/clíniques dels trap cases (excepte TC11); insígnies no persistides (es calculen de les evidències); el correu laboral es va retirar dels docs abans de publicar el repositori (Session 16).

---

### Session 8 — Sprint 3: rigor clínic, CN únics, Vitest i 0 errors ESLint — 2026-12-26

- **CN duplicats resolts a `seed.ts`**: els 6 productes `PARA` (Protector solar, Crema antiaging, Crema de mans, Loció corporal, Bàlsam labial, Gel d'àloe) passen de `712100`–`712105` al bloc lliure `199100`–`199105`; `712100`–`712105` queden per als medicaments EFG/RX. Resultat: **142 fàrmacs, 0 CN duplicats**; `712105` = Colchicina (RX) i la recepta `drugCn: 712105` (pacient `BBBP18189012CA`) resol inequívocament Colchicina. Verificat: les 50 receptes referencien CN existents i la pauta és coherent amb la forma farmacèutica (2 falsos positius revisats: Sintrom i Valproat).
- **Motor clínic pur (`src/lib/clinicalChecks.ts`)**: `normalizeAtc`, `atcMatchesGroup`, `checkAllergy` (exacte o prefix de grup ≥ 3; `J01CA` salta amb `J01CA04`, no amb `J01CR02`), `checkInteractions` (tiquet actual + receptes actives/pendents del pacient; exacte o prefix; deduplicació; `source: 'ticket' | 'activeRx'`), `clinicalCoverage` (`full`/`partial`/`none`) i `isPrescriptionExpired` (vàlida fins al final del dia; data invàlida = caducada).
- **`PosModule`** usa el motor: alerta d'al·lèrgia amb grup, alerta d'interacció amb origen i medicament, avisos honestos de cobertura del Nomenclàtor («sense codi ATC» / «sense dades d'interacció carregades»), bloqueig de receptes caducades en clicar-les, i llegenda permanent «Dades de referència: juny 2026 · Ús exclusivament docent». Fora `(s: any)` i `as any`.
- **`src/lib/pntScoring.ts`**: `evaluateIngredientWeight`, `computePntScore` (30+25+25+20) i `canSignPnt`; `PntFormModule` els utilitza en lloc de la lògica inline.
- **`NomenclatorParser.selectImportableDrugs`** (estat ALTA i no hospitalari) com a funció pura reutilitzada per `loadToDatabase`.
- **Vitest 5.1.2** a `devDependencies` (xarxa OK) amb scripts `test` i `test:watch`; 5 fitxers i **61 tests**: `seed.test.ts`, `nomenclatorParser.test.ts`, `clinicalChecks.test.ts`, `exportAndAnalytics.test.ts` (porta dels 11 checks del Sprint 2), `pntScoring.test.ts`.
- **ESLint 30 → 0 errors**, sense cap `eslint-disable` ni `as any`:
  - `no-explicit-any` (14): tipus reals als hooks d'auth, `EPrescription` a `PosModule`, tipus de pestanya `LabTab` al laboratori i `DialogueOption` a les missions; eliminat el hack `(window as any).__nextStep`; `isFailed` afegit a l'estat de `MissionRecepcioSostenible`.
  - `react-hooks/purity`: llindar de 90 dies calculat a nivell de mòdul (`OrderReceptionModule`) i partícules deterministes en lloc de `Math.random()` (`ReactionSimulator`).
  - `react-hooks/refs`: `useDroppable` desestructurat a `SigreGame` i `MerchandisingModule`.
  - `set-state-in-effect`: càrrega diferida del Nomenclàtor amb `useCallback` + `setTimeout` (`useNomenclator`) i càrrega inicial de localStorage com a inicialitzador de `useState` (`IntermodularProject`).
  - Resta: `catch` amb comentari (`utils.ts`), `const` a `LabLabelGenerator`, paràmetre `_nextStep` inútil eliminat.
- **Verificació**: `tsc -b` 0 · `npm run lint` 0 · `npm test` 61/61 en verd · build OK, `dist/` 7,4 MB, sense avisos de chunks > 500 kB · `package.json` sense cap `@rolldown/binding-*`.
- **Pendent**: 63 claus antigues d'i18n encara només existeixen a `ca`; insígnies sense lògica; PWA sense service worker; documentació antiga (`README`, `NOTICE`, `GUIA`) pendent de sincronitzar.

---

### Session 7 — Sprint 2: avaluació real, logs transversals i Panell Docent amb importació per lots — 2026-12-26

- **TrapCaseRunner**: el mòdul del registre es resol amb `resolveTrapModule()` (`src/lib/trapModule.ts`): M0103/M0104 → `laboratory`; M0020/M0105 → `health`; M0100/M1708 → `backoffice`; resta → `pos`. Ja no es crida `completeMission` sinó `completeTrapCase({ trapCaseId, passed, score, timestamp })` (missions i trap cases separats). Es mesura `durationMs` (obertura del cas → resposta) i s'inclou al registre; `handleRetry` reinicia el cronòmetre.
- **`logAction` actiu a tots els mòduls** (amb `studentId` actiu i sense `any` nous):
  - `PntFormModule`: `pnt_sign` en signar (fórmula, `validationScore`, ingredients fora de tolerància; `isError` si < 60).
  - `LaboratoryModule`: `tool_check` amb el botó nou «Comprovar utillatge».
  - `OrderReceptionModule`: `order_reception` en confirmar.
  - `ColdChainModule`: `cold_chain_decision` en retornar un medicament a la nevera.
  - `NarcoticBookModule`: `narcotic_book_entry` en desar un assentament.
  - `SigreGame`: `sigre_game` en acabar la classificació (encerts i %).
  - `HealthModule`: `svb_sequence` en acabar (completada / pas incorrecte / temps esgotat) amb `durationMs`.
  - `SomatometryModule`: `imc_assessment` amb el botó nou «Registrar valoració».
  - `MerchandisingModule`: `planogram_check` amb el botó nou «Comprovar puntuació».
- **Contracte versionat**: `src/lib/exportSchema.ts` (zod) amb `schemaVersion: 1`, `meta`, `summary` i `logs` (amb `durationMs?`); accepta el JSON antic sense `schemaVersion` i el CSV `timestamp,module,action,details,isError`; errors amb missatge clar; dedueix el codi d'alumne del nom de fitxer CSV. `ActionLog.durationMs` opcional a `src/types/models.ts` (sense migració). `exportStudentLogs` genera el payload v1 via `buildExportPayload`.
- **Resum de l'alumne** (`StudentDebrief`, dins `GamificationModule`): missions X/4, trap cases superats Y/20, accions, taxa d'encert, errors per mòdul i botons Exportar JSON/CSV.
- **`TeacherDashboard` reescrit** (`src/modules/gamification/TeacherDashboard.tsx`): fora `teacherData` i els KPIs falsos; combina `db.actionLogs` locals + fitxers importats (en memòria de sessió) amb deduplicació `studentId|timestamp|module|action`; importador múltiple `.json/.csv` amb informe per fitxer i botó «Netejar dades importades»; KPIs reals (alumnes, accions, encert, temps mitjà només amb `durationMs` o `—`, errors); gràfica Recharts d'encert/error per mòdul; taula per alumne + exportació CSV agregada amb BOM; filtres per mòdul i alumne; estat buit clar.
- **`src/lib/analytics.ts`**: funcions pures (`dedupeLogs`, `computeKpis`, `computeModuleStats`, `computeStudentStats`, `buildModuleChartData`, `buildAggregateCsv`) per poder-les provar sense navegador.
- **Rendiment**: nou grup `vendor-zod` a `vite.config.ts` (el chunk principal passa de 529 kB a 463 kB).
- **i18n**: 48 claus noves simètriques (`modules`, `debrief`, `teacher`) i text del distintiu `common.localSimulation` actualitzat als tres idiomes (ca 278 / es 215 / en 215).
- **Verificació**: `tsc -b` 0 errors · ESLint **30** errors (baixa d'1) · build OK, `dist/` 7,4 MB · tests de scratch: mapeig dels 20 trap cases, zod (v1, llegat, CSV, corrupte, duplicats), KPIs i sèrie Recharts amb 3 alumnes + estat buit, i smoke SSR del panell i del resum.
- **Pendent Sprint 3**: segueixen els 6 CN duplicats del seed (712100–712105) i la recepta ambigua de 712105.

---

### Session 6 — Sprint 1: sessió real, persistència, guardes de ruta i rutes honestes — 2026-12-26

- **Store (`src/app/store.ts`)**: `persist` de Zustand a `localStorage`.
  - `useAuthStore` → clau `farma-sim-auth` (`role`, `studentId`, `studentName`, `hasSelectedProfile`). El modal no es persisteix obert.
  - `useMissionStore` → clau `farma-sim-missions`: progrés **indexat per `studentId`** (`progressByStudent`) amb vista sincronitzada de l'alumne actiu; `onRehydrateStorage` restaura la vista en recarregar.
  - `logout()` i `switchProfile()` netegen tiquet, pacient actiu i runner **sense esborrar `db.actionLogs` ni `progressByStudent`**. `switchProfile()` tanca la sessió (`hasSelectedProfile` a `false`) pero conserva `progressByStudent` i `actionLogs` fins que l'alumne torna a entrar.
- **Perfil i rol**: nou `RoleSelectorModal` (surt sol si `hasSelectedProfile === false`; botó «Canviar d'alumne / rol» al Sidebar amb el perfil actiu). Alumne 1r/2n amb codi/àlies + nom/inicials i avís de privadesa; docent amb PIN (`VITE_TEACHER_PIN || '1234'`), documentat com a bloqueig pedagògic d'UX i no seguretat criptogràfica.
- **Guardes reals**: nou `RequireRole` amb targeta «Accés restringit», motiu i botons *Tornar a l'inici* / *Canviar de rol*. Aplicat a `/laboratory`, `/laboratory/pnt` (`student_year2`, `teacher`) i `/gamification/teacher` (`teacher`).
- **Rutes honestes**:
  - `/gamification/trap-cases/:id` llegeix `useParams` i obre el cas (accepta `TC01`, `tc01`, `tc1`); id inexistent → avís + llista. `TrapCaseRunner` resol el cas de forma síncrona (fora `useEffect`).
  - `/backoffice/narcotics` obre el Llibre d'Estupefaents (`backofficeTabFromPath`).
  - `/pos/history` és una vista real que llegeix `db.actionLogs` (`module === 'pos'`, `studentId` actiu).
  - `/health/emergency` → `<Navigate to="/health" replace />`; el Sidebar ara enllaça `/health` (Emergències) i `/health/vitals` (Constants).
  - Distintiu «Simulació local — encara no desa registres» a `OrderReceptionModule`, `ColdChainModule` i `NarcoticBookModule`.
- **Sidebar**: corregit `no-useless-assignment` (filtratge amb `flatMap`), botó de perfil, enllaç de `/merchandising` verificat.
- **Ajudants nous**: `src/lib/routeHelpers.ts` (`resolveTrapCaseId`, `backofficeTabFromPath`, `isPosHistoryPath`).
- **i18n**: 48 claus noves simètriques a `ca`/`es`/`en` (`guards`, `profile`, `roles`, `common.localSimulation`, `pos.history*`, `gamification.trapNotFound`).
- **Verificació**: `tsc -b` 0 errors · ESLint **31** errors (baixa de 33) · build OK, `dist/` 7,3 MB · tests propis de rutes i store amb node (guardes SSR, aïllament per alumne, recàrrega simulada).
- **Pendent Sprint 3 (inspecció)**: 6 CN duplicats al seed (`712100`–`712105`): farmàcia i parafarmàcia comparteixen codi; la recepta `drugCn: '712105'` (pacient `BBBP18189012CA`) és ambigua (Gel d'àloe vs Colchicina); cap missió ni trap case cita aquests CN.

---

### Session 5 — Sprint 0: neteja, seguretat i preparació de repo propi — 2026-12-26

- Fitxers grans/de referència fora del web: `public/aemps_enrichment.json`, `public/aemps_hospital.json` i `public/20260610_Nomenclator_de_Facturacion.csv` moguts a `../FARMA_SIM_RAW_DATA/` (no esborrats).
- `.gitignore` ampliat: `prescripcion/`, `Medicamentos.xls`, `public/aemps_*.json`, `public/20260610_Nomenclator_de_Facturacion.csv`, `.DS_Store`, `**/.DS_Store`, `.env*`, `*.bak`.
- Codi mort eliminat: `src/App.tsx`, `src/App.css`, `src/assets/` (hero.png, react.svg, vite.svg), `src/types/pharmacy.ts` (0 imports verificats) i els 3 `.DS_Store` de `src/`.
- `package.json`: fora `react-hook-form`, `@hookform/resolvers` i `@rolldown/binding-linux-arm64-gnu`; nou script `lint:fix`. `tsconfig.app.json`: `paths` equivalents als alias de Vite.
- Higiene: IP interna fora d'AGENTS.md; capçalera de copyright a `LICENSE`; Session Log traslladat a `docs/SESSION_LOG.md`.
- **Pendent de documentar:** el 17/06/2026 es va modificar `src/database/seed.ts` (el catàleg va passar de 105 a 142 fàrmacs) sense cap entrada al registre; el commit únic del repo pare és del 26/06/2026.

---

### Session 4 — Hermes Agent (Riku/Kai) — 2026-06-12
- **3 noves missions gamificades** implementades seguint el patró de la Missió 1 (useReducer, Tailwind directe, logAction, completeMission)
- **Mission 2: Recepció Sostenible** (`MissionRecepcioSostenible.tsx`)
  - 4 fases: greeting → receiving → damage → sigre
  - Story: Recepció de comanda, detectar envàs trencat, registrar estupefaent al llibre, classificar residus SIGRE
  - Puntuació: 4 ítems x 25 pts (revisar albarà, rebutjar trencat, registrar narcòtic, classificar SIGRE)
- **Mission 3: Formulació d'Emergència** (`MissionFormulacioEmergencia.tsx`)
  - 4 fases: greeting → formula-prep → calculate → validate
  - Story: Recepta urgent de pomada magistral (àcid azelaic 15% + salicílic 5%), càlcul de pesos, validació PNT
  - Puntuació: ingredients (25) + càlculs (25) + PNT (50)
- **Mission 4: Interacció en Anglès i Emergència** (`MissionEnglishEmergency.tsx`)
  - 4 fases: greeting (EN) → interview (EN) → SVB → recovery
  - Story: Turista anglès amb mal de cap → síncope → protocol SVB → PLS
  - Puntuació: atenció EN (20) + interrogatori (20) + SVB correcte (30) + recuperació (30)
  - SVB steps reutilitzats del HealthModule: 1 avaluar consciència, 2 demanar ajuda/112, 3 obrir via aèria, 4 comprovar respiració, 5 RCP/PLS
- **Router ampliat**: 3 noves rutes `/gamification/mission/{recepcio-sostenible,formulacio-emergencia,english-emergency}`
- **GamificationModule**: Botons de les 3 missions canvien de `locked` a `available` i naveguen a les noves rutes
- **Files creats/modificats:** 3 missions .tsx, router.tsx, GamificationModule.tsx, AGENTS.md
- **Build:** ✅ 0 errors
- **Servidor:** ✅ actiu a `http://localhost:8087` (abans s'anotava la IP interna de la xarxa local)

---

### Session 3 — Hermes Agent (Kai) — 2026-06-11
- AGENTS.md actualitzat amb template de sessió i instruccions per al relleu
- Backup complet creat: `~/.hermes/hermes-kai-backup-20260611_223030.tar.gz` (222 MB)

#### 🟢 Com ho deixo
- Backup: tot config, skills (180), sessions (271), projectes empaquetats
- Servidors: SIS-DAS (8085) + FARMA-SIM (8087) actius

#### 🎯 Per al proper agent
1. Llegir AGENTS.md sencer abans de fer res
2. Si hi ha servidors caiguts: `./node_modules/.bin/vite preview --port 8087 --host`
3. En acabar, actualitzar el registre de sessions amb el template

---

### Session 2 — Hermes Agent (Kai) — 2026-06-11
- **Nomenclátor enriquit:** Canvi de font CSV → `nomenclator_enriched.csv` (oficial + AEMPS)
- **Tipus estès:** `NomenclatorDrug` ampliat amb campos AEMPS (usoHospitalario, estupefaent, psicotrop, afectaConduccio, viasAdministracio, principisActiusAEMPS, nomComercial)
- **Parser ampliat:** `nomenclatorParser.ts` ara captura les 13 columnes AEMPS
- **Filtre hospitalari:** `loadToDatabase()` exclou automàticament `usoHospitalario === true` (67 medicaments filtrats)
- **`parseBoolean` fix:** ara accepta `'1'` (les columnes AEMPS usen 0/1, no SI/NO)
- **NomenclatorStatus:** Nova secció "Dades enriquides AEMPS" amb comptes (estupefaents 117, psicòtrops 563, conducció, hospitalaris filtrats)
- **NomenclatorSearch:** Etiquetes noves al cercador: ⚠️ Estupefaent, 🧠 Psicòtrop, 🚗 Conducció
- **Detall del medicament:** Mostra ATC, vies d'administració, nom comercial
- **Font actualitzada:** "AEMPS + Ministeri de Sanitat — Nomenclátor enriquit"
- **Bug fix:** `estado` variable unused al parser
- **Bug fix:** `parseBoolean` ara accepta `'1'` (columnes AEMPS)

#### 🟢 Com ho deixo
- Servidor FARMA-SIM actiu a `./node_modules/.bin/vite preview --port 8087 --host` ✅
- Nomenclátor: apunta a `nomenclator_enriched.csv` amb camps AEMPS
- Build: 0 errors ✅
- `AGENTS.md` creat com a document de relleu

#### 🎯 Per al proper agent
1. Implementar alertes d'interaccions al TPV
2. Test d'integració Nomenclátor enriquit ↔ TPV
3. Completar mòdul Health (SVB)

---

### Session 1 — Qwen 3.7 Plus (via MCP) — 2026-06-09
- Projecte inicialitzat amb Vite + React + TS + Tailwind
- Routing complert amb 8 mòduls
- Dexie DB version 1 (més tard v2): drugs, patients, eprescriptions, pntRecords, actionLogs
- Seed: 105 drugs, 30 patients, 50 e-prescriptions
- **TPV (PosModule):** Cercador, cistella, validació recepta, dispensació amb alertes d'stock i caducitat
- **Laboratory:** Formulació PNT amb drag-and-drop (@dnd-kit), simulació líquids, generador etiquetes, simulador reaccions
- **Backoffice:** Recepció comandes, cadena fred, llibre estupefaents, joc SIGRE
- **Health:** SVB (emergències), somatometria
- **Merchandising:** Planogrames
- **Gamification:** Missions, badges, casos trampa, dashboard teacher
- **Project:** Projecte intermodular
- **Nomenclátor:** Sistema d'importació CSV oficial Ministeri de Sanitat (20.532 reg.)
- **i18n:** Català, castellà, anglès
- **Dashboard:** Pàgina d'inici amb enllaços
- **Llicència:** GPL-3.0 + CC BY-NC-SA 4.0
- **Documentació:** README, NOTICE, LICENSE-CONTENTS, implementation_plan.md
- **AEMPS enrichment:** `aemps_hospital.json` (5.410 reg.), `nomenclator_enriched.csv` (20.532 reg. + 13 columnes AEMPS)

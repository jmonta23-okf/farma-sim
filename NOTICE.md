# Avís de Co-creació amb Intel·ligència Artificial i Limitacions

## Declaració formal de desenvolupament co-creatiu

**Projecte:** FARMA-SIM · Simulador Integral d'Oficina de Farmàcia i Laboratori
**Autor principal:** Josep Montañà Piqué
**Any:** 2026
**Repositori:** <https://github.com/jmonta23-okf/farma-sim>
**Llicència dual:** codi sota GNU GPL v3.0 (`LICENSE`) · continguts i documentació sota **CC BY-SA 4.0** (`LICENSE-CONTENTS.md`)

---

## Declaració d'ús de la intel·ligència artificial

Aquesta declaració s'inspira en el model de declaració d'ús de la IA que proposa el Departament d'Educació i Formació Professional (*Orientacions per a l'ús de la intel·ligència artificial als centres educatius*, setembre 2026, p. 50). El principi és simple: **declarar què s'ha fet amb cada eina, què ha verificat una persona i què no fa el programari**.

### Què ha fet cada grup d'eines

| Eina | Ús concret | Supervisió |
|---|---|---|
| **Qwen 3.7 Plus** (via MCP) | Bastida inicial del projecte (primera versió dels mòduls i de les dades sintètiques) | Supervisió humana des del primer moment |
| **Hermes Agent / Kai** | Desenvolupament, refactors, tests, traduccions (i18n) i documentació tècnica dels sprints successius | *Human-in-the-loop*: cada canvi es revisa, es comprova amb `tsc`, ESLint i Vitest, i l'autor valida el resultat |
| **Revisió/auditoria assistida amb IA externa** | Auditoria de codi independent i contrast de les referències normatives i clíniques (BOE, AEMPS/CIMA, AESAN, EFSA, ERC, NICE, SIGRE, CGCOF…) | Contrast amb fonts oficials primàries; l'autor decideix què s'accepta |

- Les eines d'IA **no s'han fet servir amb dades reals d'alumnat** (el projecte no en recull; tots els pacients i registres són sintètics).
- No es documenten versions de models que no constin al registre de sessions (`docs/SESSION_LOG.md`).

### Què assumeix l'autor humà

**Josep Montañà Piqué** assumeix la responsabilitat final de la qualitat pedagògica i clínica:

- Disseny del currículum, dels objectius d'aprenentatge i de les competències professionals (CFGM de Farmàcia i Parafarmàcia, Generalitat de Catalunya).
- Definició dels escenaris clínics, dels 20 casos trampa, de les 4 missions i del sistema d'avaluació.
- Revisió i validació de la precisió farmacològica, de la terminologia i de la conformitat amb la normativa sanitària.
- Decisió final sobre qualsevol canvi proposat per una eina d'IA.

### Sense IA en temps d'execució — RIA i calendari del Reglament (UE) 2026/1744

> **Reglament (UE) 2024/1689 d'Intel·ligència Artificial (RIA / AI Act)** — obligacions de transparència per a sistemes d'IA (art. 50) i calendari d'aplicació establert amb el **Reglament (UE) 2026/1744** (*Digital Omnibus on AI*, en vigor el 27 de juliol de 2026):
>
> - **Art. 5 (pràctiques prohibides) i art. 4 (alfabetització en IA), redacció inicial: 2 de febrer de 2025.** El **Reglament (UE) 2026/1744** en fixa la redacció aplicable des del **27 de juliol de 2026** (art. 4, alfabetització en IA).
> - **Art. 50 (obligacions de transparència): 2 d'agost de 2026.**
> - **2 de desembre de 2026:** entren en vigor les noves pràctiques prohibides de l'**art. 5(1)(ba)–(bb)** i finalitza la pròrroga de l'**art. 111(4)** pel que fa al marcatge de l'art. 50.2.
> - **Annex III (sistemes d'IA d'alt risc, inclosa l'educació): 2 de desembre de 2027.**
> - **Annex I (sistemes d'IA d'alt risc integrats en productes): 2 d'agost de 2028.**
>
> Aquesta aplicació no incorpora cap sistema d'IA en temps d'execució; per tant no hi concorre cap d'aquestes obligacions i es documenta per transparència.

- **FARMA-SIM no executa cap sistema d'intel·ligència artificial en temps d'execució**: no hi ha models, no hi ha crides al núvol, no hi ha telemetria. Tot el càlcul (motor clínic, correcció de missions, exportació) és codi determinista que corre al navegador.
- Per tant, el programari **no incorre en cap ús prohibit ni cap ús d'alt risc** del Reglament (UE) 2024/1689 d'intel·ligència artificial (RIA): és una eina educativa sense perfilat, sense biomatria i sense decisions automatitzades.
- Aquesta situació compleix el **requisit de transparència de l'art. 50 RIA**, aplicable des del **2 d'agost de 2026**, perquè les persones que interactuen amb el sistema saben que no parlen amb una IA.

### Propietat intel·lectual i dret de cita (art. 13 i art. 32 TRLPI)

- **Art. 13 TRLPI (exclusió de protecció):** les **disposicions legals o reglamentàries** i els seus actes, acords, deliberacions i resolucions oficials **no són objecte de propietat intel·lectual**. El text de la normativa que se cita (RGPD, LOPDGDD, RIA, RD 1675/2012, RD 1718/2010, RDL 1/2015, etc.) es fa servir per aquesta via, com a dret vigent.
- **Art. 32 TRLPI (cita i il·lustració docent):** per a la resta d'obres divulgades (manuals, guies, articles científics, fitxes tècniques), les cites literals breus es fan a títol de **cita docent** amb finalitat il·lustrativa o docent, indicant-ne la font i l'autoria i, quan escau, amb enllaç a la publicació original, d'acord amb l'**art. 32 del Reial Decret Legislatiu 1/1996, de 12 d'abril (Text Refós de la Llei de Propietat Intel·lectual, TRLPI)**.
- La resta de continguts didàctics, escenaris, textos i dades d'exemple són originals de l'autor, publicats sota **CC BY-SA 4.0** (`LICENSE-CONTENTS.md`). El codi font continua sota **GNU GPL v3.0** (`LICENSE`).
- Les referències dels 20 casos trampa i de les 4 missions s'han contrastat amb fonts oficials, i **totes requereixen una revisió humana final** abans de fer-ne un ús sumatiu o de publicar-ne el contingut com a material de referència.

---

## Protecció de dades personals (RGPD / LOPDGDD), pseudonimització i *Pànic RGPD*

- **Pseudonimització per disseny:** l'aplicació només demana un **codi o àlies d'alumne** (p. ex. `A01`, `HBD01`); `src/lib/studentCode.ts` rebutja DNI/NIE (amb `-` o `_`), noms amb punts, espais o accents i seqüències pures de 8–9 dígits. Cap dada surt del navegador.
- **Exportació pseudonimitzada per defecte:** els informes JSON ometen el nom o àlies (`anonymized = true`); totes les cel·les CSV passen per `csvCell()` (neutralitza fórmules `=`, `+`, `-`, `@`, tabulador i retorn de carro) i el percentatge d'encert surt com a «—» (mai 0 %) quan no hi ha intents avaluables.
- **Pànic RGPD en 2 passos** (diàleg accessible amb confirmació escrivint `ESBORRAR`):
  - **Alumne actiu** (`Sidebar` i `StudentDebrief`): esborra NOMÉS les dades de l'alumne actiu — `actionLogs` i `pntRecords` de `FarmaSimDB`, la seva reflexió (`farma-sim:reflection:<ID>`), la seva entrada a `useMissionStore` i la sessió `farma-sim-auth`. Preserva els altres alumnes.
  - **Global** (només des del `TeacherDashboard`, protegit pel rol docent/PIN): esborra IndexedDB, `localStorage`, `sessionStorage` i les possibles cachés de dades d'usuari.
  - **En els dos casos es preserva la caché app-shell del Service Worker** (`farma-sim-<hash>`) perquè el simulador (i el Nomenclàtor de 5,6 MB) continuï funcionant offline després del pànic.
- **Sessió docent de pestanya:** `sessionStorage` (s'autotanca en tancar la pestanya, útil en ordinadors compartits). Les sessions importades pel docent també viuen a `sessionStorage`: sobreviuen a F5 i s'esborren en tancar la pestanya o amb «Netejar dades importades».
- **PIN d'exemple:** si `VITE_TEACHER_PIN` no està definit, el PIN és `'1234'` i la UI ho avisa amb un bàner; el PIN és un bloqueig pedagògic d'UX, no seguretat criptogràfica.

**Referència oficial:** *Generalitat de Catalunya. Departament d'Educació i Formació Professional (2026, setembre). Orientacions per a l'ús de la intel·ligència artificial als centres educatius. Barcelona: Generalitat de Catalunya. CC BY 4.0.*

Aquesta aplicació s'alinea amb aquestes orientacions: cap decisió avaluativa automatitzada, revisió humana obligatòria i transparència sobre l'ús d'IA en el desenvolupament.

---

## Filosofia del projecte

### Per què suport d'IA en el desenvolupament?

1. **Eficiència en el desenvolupament:** concentra l'expertesa humana en els aspectes pedagògics i clínics mentre la IA gestiona tasques tècniques repetitives.
2. **Dades sintètiques d'alta qualitat:** permet generar perfils clínics realistes sense cap dada personal real.
3. **Accés a educació de qualitat:** fa viable un simulador complex sense un equip de desenvolupament gran.
4. **Innovació pedagògica:** permet experimentar amb simulació avançada i avaluació competencial.

### Transparència i responsabilitat

- **Transparència total:** declaració oberta de l'ús d'IA en el desenvolupament.
- **Responsabilitat humana:** l'autor assumeix la responsabilitat final de la qualitat pedagògica.
- **Validació contínua:** els continguts han de ser revisats per experts humans (vegeu «Limitacions»).
- **Millora contínua:** els materials s'actualitzen amb el *feedback* d'alumnat i professorat.

---

## Limitacions i consideracions

### Dades sintètiques
Totes les dades clíniques (30 pacients, 50 receptes, historials) són **completament fictícies**. No corresponen a persones reals ni a dades clíniques reals.

### Revisió del contingut clínic
Els **20/20 casos trampa** (`TC01`–`TC20`) tenen **referències oficials revisades** (BOE, EUR-Lex/UE, AEMPS/CIMA, AESAN, EFSA, ISMP-España/SNS, Ministerio de Sanidad/SNS, ASPCAT/CAV-AEP, NICE/CKS, ERC, WHO i estudis científics) i s'han corregit els textos afectats (entre d'altres, el `RD 1194/2011` → `RD 1675/2012` de TC11, la hidroquinona de TC07 com a medicament amb recepta —no «d'ús hospitalari»— i la reactivitat creuada COX-1 de TC20).

Les **4 missions** (`morning-shift`, `sustainable-reception`, `emergency-formula`, `english-emergency`) també han estat revisades (Sprint 4.3) i mostren un bloc de **referències oficials** al resultat (AEMPS/CIMA, BOE, ERC, SIGRE, CGCOF).

**Pendent únicament**: un vist-i-plau final opcional per part d'un/a docent de CFGM Farmàcia per a ús sumatiu oficial (20/20 trap cases + 4/4 missions revisats). Les dades d'interaccions només existeixen per als 142 fàrmacs del seed (30 amb interaccions) i el Nomenclátor del Ministeri s'hi afegeix sense codi ATC ni dades d'interacció; el TPV ho indica explícitament a l'usuari.

### Ús responsable
Aquest simulador està dissenyat per a:
- Formació acadèmica en el CFGM de Farmàcia i Parafarmàcia
- Pràctica de protocols i procediments en entorn segur
- Avaluació de competències professionals

**No està dissenyat per a:**
- Substituir la formació pràctica supervisada
- Prendre decisions clíniques reals
- Ús professional sense la formació adequada

### Accessibilitat
Els dissenys segueixen **criteris WCAG 2.1 AA** (focus visible, `aria-label`, `role="alert"`, tancament amb Escape i retorn de focus). **No hi ha cap certificació**: l'auditoria formal amb eines com axe o Lighthouse queda pendent.

### Estat del projecte
- 4 missions implementades; la resta de missions del full de ruta docent **no** existeixen encara al codi.
- 6 insígnies connectades a evidències reals de l'alumne.
- PWA offline amb service worker propi generat al build (precache de `'/'` — mai `index.html` — compatible amb Cloudflare Pages, `_headers` per a `/sw.js` i `/index.html`, i icones PNG 192/512).

---

## Reconeixements

### Tecnologies utilitzades (codi obert)
- React 19, TypeScript 6 i Vite 8
- Tailwind CSS 3.4
- Dexie.js (IndexedDB) i Zustand
- react-router-dom, react-i18next, zod, Recharts, @dnd-kit, lucide-react
- Vitest per als tests

### Agraïments
- El currículum oficial del CFGM de Farmàcia i Parafarmàcia (Generalitat de Catalunya), com a referent de continguts
- La comunitat de codi obert que manté les tecnologies utilitzades
- L'alumnat i el professorat que han provat i millorat el simulador

*Aquest projecte no té cap suport, aprovació ni acreditació institucional oficial.*

---

## Contacte

Per a preguntes sobre el model de co-creació, correccions clíniques o col·laboracions, feu servir els canals públics del repositori (no hi ha cap correu personal publicat):

- **Issues:** https://github.com/jmonta23-okf/farma-sim/issues
- **Discussions:** https://github.com/jmonta23-okf/farma-sim/discussions

**Josep Montañà Piqué**
Director pedagògic i autor principal · Projecte FARMA-SIM

---

**Nota:** Aquest projecte vol ser un exemple de com la IA pot accelerar el desenvolupament d'eines educatives d'alta qualitat mantenint la supervisió i validació humana com a garantia de qualitat pedagògica.

# Avís de Co-creació amb Intel·ligència Artificial i Limitacions

## Declaració formal de desenvolupament co-creatiu

**Projecte:** FARMA-SIM · Simulador Integral d'Oficina de Farmàcia i Laboratori
**Autor principal:** Josep Montañà Piqué
**Any:** 2026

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

### Sense IA en temps d'execució (art. 50 RIA)

- **FARMA-SIM no executa cap sistema d'intel·ligència artificial en temps d'execució**: no hi ha models, no hi ha crides al núvol, no hi ha telemetria. Tot el càlcul (motor clínic, correcció de missions, exportació) és codi determinista que corre al navegador.
- Per tant, el programari **no incorre en cap ús prohibit ni cap ús d'alt risc** del Reglament (UE) 2024/1689 d'intel·ligència artificial (RIA): és una eina educativa sense perfilat, sense biomatria i sense decisions automatitzades.
- Aquesta situació compleix el **requisit de transparència de l'art. 50 RIA**, aplicable a partir del **2 d'agost de 2026**, perquè les persones que interactuen amb el sistema saben que no parlen amb una IA.

### Cita i il·lustració educativa (art. 32 TRLPI) i revisió humana

Els continguts que citen fonts oficials (normativa, fitxes tècniques, guies) es fan servir amb finalitat educativa, amb cita de la font i, quan escau, enllaç a la publicació original, d'acord amb l'**art. 32 del Reial Decret Legislatiu 1/1996, de 12 d'abril (Text Refós de la Llei de Propietat Intel·lectual, TRLPI)**. Les referències dels 20 casos trampa i de les 4 missions s'han contrastat amb fonts oficials, i **totes requereixen una revisió humana final** abans de fer-ne un ús sumatiu o de publicar-ne el contingut com a material de referència.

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
- PWA offline amb service worker propi generat al build.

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

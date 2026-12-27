# GUIA DOCENT
# FARMA-SIM · Simulador Integral de Farmàcia i Laboratori
## Aplicació didàctica per al CFGM de Farmàcia i Parafarmàcia

---

## 📋 FITXA IDENTIFICATIVA

| Element | Dada |
|---------|------|
| **Títol del recurs** | FARMA-SIM · Simulador Farmacèutic Educatiu |
| **Cicle formatiu** | CFGM Farmàcia i Parafarmàcia (codi SA20) |
| **Família professional** | Sanitat |
| **Curs d'aplicació** | 1r i 2n curs |
| **Autoria** | Josep Montañà Piqué |
| **Canals de contacte** | Issues i Discussions del repositori: https://github.com/jmonta23-okf/farma-sim/issues · https://github.com/jmonta23-okf/farma-sim/discussions |
| **Promoció** | 2026-2027 |
| **Versió del document** | 1.1 |
| **Data d'actualització** | Desembre de 2026 |
| **Llicència del programari** | GNU GPL v3.0 |
| **Llicència dels continguts pedagògics** | CC BY-NC-SA 4.0 |
| **Modalitat de desenvolupament** | Co-creació humana + assistència d'IA |

---

## 📑 ÍNDEX

1. [Presentació del recurs](#1-presentació-del-recurs)
2. [Fonamentació pedagògica i curricular](#2-fonamentació-pedagògica-i-curricular)
3. [Requisits tècnics i desplegament](#3-requisits-tècnics-i-desplegament)
4. [Arquitectura del simulador](#4-arquitectura-del-simulador)
5. [Mapa de cobertura curricular](#5-mapa-de-cobertura-curricular)
6. [Seqüència didàctica per mòduls](#6-seqüència-didàctica-per-mòduls)
7. [Missions i gamificació](#7-missions-i-gamificació)
8. [Avaluació i rúbriques](#8-avaluació-i-rúbriques)
9. [Projecte Intermodular (M1713)](#9-projecte-intermodular-m1713)
10. [Atenció a la diversitat i accessibilitat](#10-atenció-a-la-diversitat-i-accessibilitat)
11. [Annexos](#11-annexos)
12. [Marc d'ús responsable de la IA (Orientacions setembre 2026)](#12-marc-dús-responsable-de-la-ia-orientacions-setembre-2026)

---

## 1. PRESENTACIÓ DEL RECURS

**FARMA-SIM** és una aplicació web educativa que reprodueix, en un entorn virtual segur i gamificat, els entorns reals de treball del tècnic/a en Farmàcia i Parafarmàcia: l'oficina de farmàcia comunitària, el magatzem, el laboratori de formulació magistral i els escenaris d'atenció sanitària i primers auxilis.

El simulador permet a l'alumnat exercitar, de manera autònoma i repetitiva, les competències professionals, personals i socials (CPPeS) del títol sense els riscos, costos ni limitacions logístiques del treball amb material real.

### 1.1. Objectius generals del recurs

- **Competencial**: exercitar les CPPeS del títol en entorns simulats realistes.
- **Procedimental**: automatitzar l'entrenament de protocols crítics (dispensació, formulació, triatge).
- **Transversal**: integrar la digitalització (M1664), la sostenibilitat (M1708) i l'anglès professional (M0156).
- **Avaluatiu**: proporcionar al professorat mètriques objectives de progrés i d'errors crítics.
- **Inclusiu**: aplicar criteris d'accessibilitat WCAG 2.1 AA (auditoria formal pendent) i suport multiidioma (català, castellà i anglès).

### 1.2. Declaració de co-creació

El recurs ha estat desenvolupat en un model de **co-creació humano-IA**:

- **Rol humà (Josep Montañà Piqué)**: direcció pedagògica, selecció curricular, validació científica i alineació amb el currículum oficial.
- **Rol de la IA**: enginyeria de programari, generació de codi, optimització de validacions i generació de dades clíniques sintètiques.

Tota decisió pedagògica ha estat validada per la direcció humana del projecte.

---

## 2. FONAMENTACIÓ PEDAGÒGICA I CURRICULAR

### 2.1. Marc curricular

El simulador s'alinea amb:

- **Reial Decret 1689/2007** (títol de Tècnic/a en Farmàcia i Parafarmàcia), actualitzat pel **Reial Decret 287/2023**.
- **Decret 124/2012** de la Generalitat de Catalunya.
- **LOMLOE** i els nous mòduls transversals: Digitalització (M1664), Sostenibilitat (M1708), Itinerari per a l'ocupabilitat (M1709 i M1710) i Projecte Intermodular (M1713).

### 2.2. Metodologia: Aprenentatge Basat en Simulacions (SBL)

El document d'orientacions del Departament d'Educació (*o_SA20_farmacia_i_parafarmacia_240507*, pàg. 7) estableix explícitament:

> *"Es recomana utilitzar metodologies competencials, prioritàriament col·laboratives, basades en reptes, projectes o simulacions."*

El simulador implementa els principis del SBL:

| Principi SBL | Implementació a FARMA-SIM |
|---|---|
| Fidelitat contextual | Reproducció d'interfícies de programari professional (Farmatic, Nixfarma, Unycop) |
| Seguretat psicològica | Entorn lliure d'errors amb conseqüències reals sobre pacients |
| Retroalimentació immediata | Missatges correctius en temps real amb justificació normativa |
| Pràctica deliberada | Repetició il·limitada de protocols amb mètriques de progrés |
| Reflexió guiada | Informes d'avaluació exportables amb anàlisi d'errors |

### 2.3. Vinculació amb els ODS

El simulador integra de manera transversal els Objectius de Desenvolupament Sostenible, especialment:

- **ODS 3** (Salut i benestar): protocols de dispensació segura.
- **ODS 4** (Educació de qualitat): aprenentatge competencial.
- **ODS 12** (Producció i consum responsables): mòdul SIGRE i economia circular.
- **ODS 13** (Acció climàtica): mòdul de sostenibilitat (M1708).

---

## 3. REQUISITS TÈCNICS I DESPLEGAMENT

### 3.1. Requisits del maquinari i programari

| Component | Mínim | Recomanat |
|---|---|---|
| Navegador | Chrome 90+, Firefox 88+, Safari 14+ | Darrera versió estable |
| RAM | 4 GB | 8 GB |
| Emmagatzematge lliure | 500 MB | 1 GB |
| Connexió a internet | No necessària (PWA offline-first) | Opcional per a actualitzacions |
| Dispositiu | Ordinador, tauleta o Chromebook | Tauleta amb teclat per al TPV tàctil |

### 3.2. Opcions de desplegament

#### Opció A: PWA (Progressive Web App) — recomanada

1. Accedir a l'URL del simulador des del navegador.
2. Clic a la icona d'instal·lació (`⋮` → *Instal·lar aplicació*).
3. El simulador queda instal·lat com a app nativa i funciona 100% offline.

#### Opció B: Desplegament local (centres sense connectivitat)

```bash
# Descarregar el paquet de distribució
wget [URL_DEL_CENTRE]/farma-sim-v1.0.zip

# Descomprimir
unzip farma-sim-v1.0.zip

# Servir amb qualsevol servidor HTTP estàtic
npx serve dist/
```

#### Opció C: Servidor intern del centre

Desplegar la carpeta `dist/` al servidor web intern del centre (Apache, Nginx, IIS). Totes les dades resideixen al navegador de l'alumne (IndexedDB); **no hi ha servidors externs ni tractament de dades personals**, per la qual cosa no calen mesures addicionals de compliment del RGPD.

### 3.3. Gestió de comptes i privacitat

- **Sense registre**: l'alumnat accedeix amb un codi d'aula proporcionat pel professorat.
- **Dades locals**: tot l'historial d'aprenentatge queda al dispositiu de l'alumne.
- **Exportació controlada**: l'alumnat pot exportar el seu informe d'aprenentatge en format **JSON** o **CSV** (contracte versionat `schemaVersion: 1`) per adjuntar-lo a la memòria del Projecte Intermodular.
- **Selector de perfil i rol**: en obrir el simulador es tria *Alumne 1r*, *Alumne 2n* o *Docent*. L'alumnat s'identifica amb un **codi o àlies** (es demana explícitament no posar DNI ni dades personals reals). El professorat entra amb un **codi d'aula / PIN** configurable per entorn (`VITE_TEACHER_PIN`, per defecte `1234`): és un **bloqueig pedagògic i d'UX al client, no una mesura de seguretat** (el valor viatja dins del bundle).
- **Importador per lots al panell docent**: el professorat pot importar un o més fitxers **JSON o CSV** exportats per l'alumnat. Els fitxers es mantenen només en memòria de la sessió, amb un botó per netejar-los, i les dades es dedupliquen per `studentId + timestamp + module + action`.

---

## 4. ARQUITECTURA DEL SIMULADOR

### 4.1. Estructura de navegació

```
🏥 Farmàcia Escola
├── 📊 Escriptori (Dashboards, missió activa)
├── 🛒 Taulell (TPV)
│   ├── Dispensació Recepta
│   ├── Venda Lliure / Parafarmàcia
│   └── Historial Pacient
├── 📦 Back-office
│   ├── Recepció Comandes
│   ├── Gestió Caducitats
│   ├── Llibre d'Estupefaents
│   └── Sostenibilitat (Punt SIGRE)
├── 🧪 Laboratori
│   ├── Escriptori de Treball (Drag & Drop)
│   ├── Calibratge i Manteniment
│   └── Registre PNTs
├── 🛍️ Disposició i Màrqueting
│   └── Gestió de Lineals (Planogrames)
├── 🩺 Atenció i Salut
│   ├── Constants i Somatometria
│   └── Primers Auxilis (Simulacions)
└── 🎓 Acadèmia
    ├── Missions
    ├── Assoliments
    └── Informe d'Avaluació
```

### 4.2. Paleta de colors institucional

| Ús | Color | Codi |
|---|---|---|
| Verd Creu Farmàcia | Accions principals, validacions | `#00994C` |
| Blau Clínic | Informació, consells | `#0284C7` |
| Groc Precaució | Interaccions lleus, caducitats properes | `#F59E0B` |
| Vermell Alerta | Errors greus, estupefaents, al·lèrgies | `#DC2626` |

### 4.3. Components UI específics del domini

| Component | Funció |
|---|---|
| `<EprescriptionReader />` | Visor de recepta electrònica de CatSalut |
| `<ProductBox />` | Capsa 2D amb CN, símbols i alertes |
| `<VirtualShelf />` | Contenidor `dnd-kit` per a lineals |
| `<LabInstrument />` | SVGs interactius de material de laboratori |
| `<BarcodeScannerMock />` | Entrada simulada de lector de codis |
| `<VirtualPatient />` | Avatar generat amb perfils clínics |
| `<VitalsMonitor />` | Monitor de constants vitals interactiu |
| `<SigreBin />` | Contenidor SIGRE amb classificació per arrossegament |

---

## 5. MAPA DE COBERTURA CURRICULAR

El simulador cobreix **12 dels 17 mòduls professionals** del cicle, amb èmfasi especial en els mòduls procedimentals.

| Mòdul professional | Hores totals | Hores amb FARMA-SIM | % de cobertura |
|---|---|---|---|
| 0020. Primers auxilis | 66 | 30 | 45 % |
| 0061. Anatomofisiologia i patologia bàsiques | 99 | 20 | 20 % |
| 0099. Disposició i venda de productes | 66 | 40 | 61 % |
| 0100. Oficina de farmàcia | 198 | 90 | 45 % |
| 0101. Dispensació de productes farmacèutics | 251 | 120 | 48 % |
| 0102. Dispensació de productes parafarmacèutics | 231 | 100 | 43 % |
| 0103. Operacions bàsiques de laboratori | 132 | 70 | 53 % |
| 0104. Formulació magistral | 198 | 90 | 45 % |
| 0105. Promoció de la salut | 132 | 50 | 38 % |
| C056. Català Professional | 66 | — | — |
| 0156. Anglès professional | 66 | 15 | 23 % |
| 1664. Digitalització aplicada | 33 | 15 | 45 % |
| 1708. Sostenibilitat aplicada | 33 | 15 | 45 % |
| 1709. IPO I | 99 | — | — |
| 1710. IPO II | 66 | — | — |
| 1713. Projecte intermodular | 198 | 100 | 51 % |
| Mòdul optatiu | 66 | — | — |

---

## 6. SEQÜÈNCIA DIDÀCTICA PER MÒDULS

A continuació es detalla, per a cada mòdul cobert pel simulador, els Resultats d'Aprenentatge (RA) treballats, els Criteris d'Avaluació (CA) principals i les activitats simulades proposades.

---

### 6.1. Mòdul 0020 — Primers auxilis (66 h)

**RA treballats**: RA1, RA2, RA3, RA4

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Valoració inicial de l'assistència | 1.4 Prioritats, 1.9 Constants vitals, 1.10 Seqüència ILCOR | Triatge de múltiples víctimes amb etiquetatge per colors; presa de constants vitals amb monitor virtual |
| RA2. Suport vital bàsic | 2.1 Fonaments RCP, 2.2 Obertura via aèria, 2.4 DEA | Minijoc rítmic de compressions toràciques; simulador de DEA amb seqüència PAS |
| RA3. Immobilització i mobilització | 3.2 Mitjans materials, 3.3 Mesures posturals | Arrossegament d'extremitats per a Posició Lateral de Seguretat (PLS) |
| RA4. Suport psicològic | 4.1 Estratègies comunicatives, 4.4 Confiança | Diàlegs amb acompanyants en escenaris d'emergència |

**Activitats recomanades**:

- **Missió "Síncope a la farmàcia"**: un pacient col·lapsa al taulell. L'alumne ha de seguir l'algoritme PAS i l'algoritme de SVB en un temps màxim de 120 segons.
- **Missió "Accident múltiple"**: etiquetatge de 4 víctimes amb el sistema START (vermell, groc, verd, negre).

---

### 6.2. Mòdul 0099 — Disposició i venda de productes (66 h)

**RA treballats**: RA1, RA2, RA3, RA4

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Atenció a l'usuari | 1.2 Tècniques comunicatives, 1.6 Simulació d'entrevistes | Entrevista farmacèutica amb avatars generats proceduralment |
| RA2. Activitats de venda | 2.5 Fases de venda, 2.7 Factors facilitadors | Simulació completa de venda consultiva amb selecció de preguntes |
| RA3. Organització de productes (marxandatge) | 3.3 Punts calents/lineals, 3.5 Reposició | Arrossegament de productes a zones freda/teva/calenta segons KPIs |
| RA4. Atenció de reclamacions | 4.2 Tècniques de resolució, 4.4 Alternatives | Escenaris de reclamació amb resolució assertiva |

---

### 6.3. Mòdul 0100 — Oficina de farmàcia (198 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Documentació farmacèutica | 1.6 Emplenament, 1.7 Estupefaents i psicòtrops | Registre al llibre d'estupefaents amb signatura digital |
| RA2. Control de magatzem | 2.3 Inventaris, 2.7 Condicions de conservació, 2.10 Devolucions | Detecció de caducitats (< 3 mesos); gestió de devolucions |
| RA3. Comandes | 3.2 Modalitats, 3.3 Albarans, 3.5 Condicions especials | Recepció de comandes amb discrepàncies; cadena de fred |
| RA4. Facturació de receptes | 4.4 Aportacions, 4.8 Aplicacions informàtiques | Classificació de receptes per mutualitat; generació de lots |
| RA5. Aplicacions informàtiques | 5.2 Paràmetres inicials, 5.4 Entrades/sortides | Alta de productes al catàleg; gestió d'estocs |

---

### 6.4. Mòdul 0101 — Dispensació de productes farmacèutics (251 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5, RA6

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Protocols de dispensació | 1.4 Validesa/interaccions, 1.5 Correspondència | Validació de recepta electrònica; detecció d'interaccions ATC |
| RA2. Aplicacions terapèutiques | 2.2 ATC, 2.4 Efectes adversos, 2.8 Informació | Consell farmacèutic amb selecció multi-resposta |
| RA3. Productes d'ús hospitalari | 3.1 SDMDU, 3.2 Protocols hospitalaris | Preparació de carro de medicació hospitalari |
| RA4. Productes homeopàtics | 4.2 Accions, 4.6 Aplicacions informàtiques | Dispensació de medicaments homeopàtics |
| RA5. Productes fitoterapèutics | 5.4 Plantes medicinals, 5.10 Informació | Recomanació de plantes amb alertes d'interaccions |
| RA6. Productes d'ús animal | 6.2 Medicaments veterinaris, 6.7 Informació | Dispensació de medicaments veterinaris |

**Activitat estrella — "El pacient polimedicat"**:

Pacient amb 7 medicaments crònics. L'alumne ha de dispensar un nou medicament prescrit i detectar:
- 1 interacció greu (ex: Acenocumarol + AINE).
- 1 duplicitat terapèutica.
- 1 medicament amb precaució per edat.

---

### 6.5. Mòdul 0102 — Dispensació de productes parafarmacèutics (231 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5, RA6

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Protocols de dispensació | 1.3 Tipus de productes, 1.6 Informació tècnica | Entrevista per a recomanació de producte |
| RA2. Productes sanitaris i biocides | 2.1 Classificació, 2.5 Biocides | Selecció de material de cura i sutura |
| RA3. Productes dermofarmacèutics | 3.4 Prestacions, 3.6 Fotoprotecció | Recomanació de protector solar segons fototipus |
| RA4. Higiene bucodental | 4.3 Classificació, 4.4 Condicions d'ús | Recomanació de productes dentals |
| RA5. Productes dietètics | 5.2 Grups d'edat, 5.5 Preparats | Recomanació de llet de fórmula |
| RA6. Ortopèdia, pròtesi, audiopròtesi, òptica | 6.2 Relació necessitats-prestacions | Recomanació de productes ortopèdics |

---

### 6.6. Mòdul 0103 — Operacions bàsiques de laboratori (132 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Manteniment de material | 1.1 Identificació, 1.5 Classificació, 1.6 Neteja | Selecció i preparació de material de laboratori |
| RA2. Preparació de dissolucions | 2.4 Càlculs de concentració, 2.7 Preparació | Càlcul i preparació de dissolucions amb verificació de pH |
| RA3. Separació de mescles | 3.2 Tècniques, 3.3 Muntatge d'equips | Muntatge d'equip de destil·lació per arrossegament |
| RA4. Identificació de substàncies | 4.5 Mesura de paràmetres | Mesura de densitat, pH, temperatura de fusió |
| RA5. Presa de mostres | 5.1 Homogeneïtat, 5.7 Procediments | Presa de mostres amb identificació i traçabilitat |

**Activitat estrella — "Muntatge d'equip de destil·lació"**:

L'alumne arrossega les peces (matràs, refrigerant, gomes, vas col·lector) i les connecta en l'ordre correcte. El simulador verifica la connexió de l'aigua de refrigeració i la posició del termòmetre.

---

### 6.7. Mòdul 0104 — Formulació magistral (198 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Equips d'elaboració | 1.1 Neteja/asèpsia, 1.4 Selecció utillatge | Arrossegament d'utillatge adequat per a la fórmula |
| RA2. Qualitat de matèries primeres | 2.1 Etiquetatge, 2.5 Documentació | Verificació d'etiquetatge de principis actius |
| RA3. Material de condicionament | 3.1 Requisits legals, 3.6 Revisió de textos | Selecció d'envasos segons forma farmacèutica |
| RA4. Elaboració de productes | 4.3 Elaboració, 4.4 Cabina flux laminar, 4.9 Anotacions | Emplenament del full d'elaboració amb signatura |
| RA5. Envasament | 5.4 Dosificació, 5.5 Etiquetatge | Etiquetatge conforme a la legislació vigent |

**Activitat estrella — "Pomada d'òxid de zinc al 10 %"**:

Seqüència completa:
1. Vestimenta d'EPIs (checklist).
2. Selecció d'utillatge: morter, espàtula, balança de precisió (error: seleccionar matràs aforat).
3. Càlcul de quantitats per a 50 g de pomada (resposta correcta: 5 g).
4. Emplenament del PNT amb totes les dades obligatòries.
5. Etiquetatge final amb nom, lot, data de caducitat i conservació.

---

### 6.8. Mòdul 0105 — Promoció de la salut (132 h)

**RA treballats**: RA1, RA2, RA3, RA4

| RA | CA principals | Activitats simulades |
|---|---|---|
| RA1. Hàbits saludables | 1.7 Paràmetres somatomètrics/IMC, 1.8 Tècniques de mesura | Presa de mesures antropomètriques i càlcul d'IMC |
| RA2. Programes d'educació per a la salut | 2.2 Higiene alimentària, 2.3 Higiene sexual | Escenaris d'educació sanitària |
| RA3. Controls analítics senzills | 3.6 Reflectòmetre i tires reactives | Mesura de glucèmia capil·lar |
| RA4. Suport psicològic | 4.1 Mecanismes, 4.7 Priorització de conductes | Atenció a pacients crònics |

---

### 6.9. Mòdul 0061 — Anatomofisiologia i patologia bàsiques (99 h)

**RA treballats**: RA4, RA5, RA6, RA7 (parcialment, com a suport als mòduls clínics)

| RA | Activitats simulades |
|---|---|
| RA4. Sistemes nerviós, sentits i locomotor | Atlas interactiu integrat al mòdul de Primers auxilis |
| RA5. Aparells cardiocirculatori i respiratori | Simulador de constants vitals vinculat al mòdul de Promoció de la salut |
| RA6. Aparells digestiu i renal | Escenaris d'educació sanitària vinculats al mòdul 0105 |
| RA7. Sistema endocrí, aparell genital, immunitari | Escenaris d'educació sanitària (diabetis, al·lèrgies) |

---

### 6.10. Mòdul 0156 — Anglès professional (66 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5

| RA | Activitats simulades |
|---|---|
| RA1. Comprensió oral | Missió "Pacient turista": pacient angloparlant sol·licita analgèsics |
| RA2. Comprensió escrita | Lectura de prospectes en anglès amb identificació d'informació clau |
| RA3. Producció oral | Selecció de respostes en anglès a preguntes de pacients |
| RA4. Producció escrita | Redacció de notes clíniques en anglès |
| RA5. Actituds i comportaments | Selecció de fórmules de cortesia en anglès adequades al context |

---

### 6.11. Mòdul 1664 — Digitalització aplicada als sectors productius (33 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5

| RA | Activitats simulades |
|---|---|
| RA1. Economia lineal vs. circular | Mòdul SIGRE: classificació de residus segons principi d'economia circular |
| RA2. Quarta Revolució Industrial | Ús del simulador com a exemple d'aplicació IoT i IA en farmàcia |
| RA3. Sistemes al núvol | Exportació de dades i comprensió del model offline-first |
| RA4. Sistemes digitalitzats vs. clàssics | Comparativa entre dispensació manual i dispensació assistida per simulador |
| RA5. Pla de transformació digital | Elaboració, a partir del simulador, d'un pla de digitalització d'una farmàcia tradicional |

---

### 6.12. Mòdul 1708 — Sostenibilitat aplicada al sistema productiu (33 h)

**RA treballats**: RA1, RA2, RA3, RA4, RA5, RA6

| RA | Activitats simulades |
|---|---|
| RA1. Aspectes ambientals, socials i de governança (ASG) | Mòdul SIGRE amb classificació per categories ASG |
| RA2. Reptes ambientals i socials | Escenaris de gestió de residus amb impacte ambiental quantificat |
| RA3. Criteris de sostenibilitat | Indicadors d'acompliment ambiental de la farmàcia simulada |
| RA4. Productes i serveis responsables | Selecció de productes amb certificació ambiental |
| RA5. Activitats sostenibles | Classificació SIGRE amb quantificació d'impacte |
| RA6. Pla de sostenibilitat | Elaboració d'informe de sostenibilitat a partir de dades del simulador |

---

## 7. MISSIONS I GAMIFICACIÓ

### 7.1. Sistema de nivells

| Nivell | Insígnia | Requisit |
|---|---|---|
| 🥉 Aprenent | Insígnia de bronze | Completar 5 missions bàsiques |
| 🥈 Tècnic | Insígnia de plata | Completar 10 missions intermedi |
| 🥇 Expert | Insígnia d'or | Completar 5 missions expertes amb > 90 % d'encert |
| 🏆 Farmacèutic de guàrdia | Insígnia final | Superar el repte del Projecte Intermodular |

### 7.2. Catàleg de missions

> **Estat real (desembre 2026):** només **4 missions** estan implementades al simulador. La resta d'aquest catàleg és **full de ruta docent** i encara no existeix al codi.

| Missió implementada | Ruta | Mòduls | Què avalua |
|---|---|---|---|
| Guàrdia de Matí | `/gamification/mission/guardia-de-mati` | M0101 | Entrevista, detecció d'interacció, dispensació segura i consell |
| Recepció Sostenible | `/gamification/mission/recepcio-sostenible` | M0100, M1708 | Albarà, envàs trencat, llibre d'estupefaents i classificació SIGRE |
| Formulació d'Emergència | `/gamification/mission/formulacio-emergencia` | M0103, M0104 | Ingredients, càlcul de pesos i validació del PNT |
| English Emergency | `/gamification/mission/english-emergency` | M0156, M0101 | Atenció en anglès (diàlegs en anglès) i protocol SVB |

#### Catàleg previst — Nivell Principiant

| Missió | Mòduls | Objectiu |
|---|---|---|
| "Primer dia" | 0099 | Vendre un producte de parafarmàcia sense recepta |
| "Paracetamol en efectiu" | 0101 | Dispensar un EFP amb cobrament en efectiu |
| "Reposició bàsica" | 0100 | Detectar 5 productes amb caducitat < 3 mesos |

#### Nivell Intermedi

| Missió | Mòduls | Objectiu |
|---|---|---|
| "Recepta caducada" | 0101 | Detectar recepta amb > 10 dies i informar el pacient amb tacte |
| "Pomada al laboratori" | 0104 | Preparar pomada al 10 % seguint el PNT |
| "Comanda amb discrepàncies" | 0100 | Detectar 3 discrepàncies en una comanda de 15 productes |
| "SIGRE complet" | 1708 | Classificar 10 residus farmacèutics sense errors |

#### Nivell Expert

| Missió | Mòduls | Objectiu |
|---|---|---|
| "Dia de guàrdia" | 0100, 0101, 0104 | Sistema caigut: dispensació manual amb estupefaents |
| "Pacient polimedicat" | 0101 | Detectar interacció greu en pacient amb 7 medicaments |
| "Síncope a la farmàcia" | 0020 | SVB complet en < 120 segons |
| "Pacient turista" | 0156, 0101 | Atenció en anglès amb síncope posterior |

### 7.3. Insígnies especials

Totes sis estan connectades a evidències reals de l'alumne (`actionLogs`, missions, trap cases i registres PNT):

| Insígnia | Criteri real |
|---|---|
| 🐱 Linx de les Caducitats | Bloquejar una recepta caducada al TPV o superar el cas trampa TC02 |
| 🧪 Pols de Cirurgià | Signar un PNT amb 100 punts i cap ingredient fora de tolerància |
| 🇬🇧 English Pharmacy | Completar la missió *English Emergency* o superar TC19 i TC20 |
| 🩺 Primera Intervenció | Completar el SVB o un cas trampa de salut en menys de 60 segons |
| 🎯 Caçador de Trampes | Superar 10 casos trampa diferents |
| 💀 Supervivent | Superar un cas trampa de gravetat letal |

---

## 8. AVALUACIÓ I RÚBRIQUES

### 8.1. Tipus d'avaluació

| Tipus | Moment | Pes | Eina |
|---|---|---|---|
| Diagnòstica | Inici de curs | 0 % | Missió inicial sense puntuar |
| Formativa | Contínua | 40 % | Missions setmanals + autoavaluació |
| Sumativa | Final de trimestre | 60 % | Repte integrador + informe |

### 8.2. Rúbrica de dispensació (M0101)

| Criteri | Excel·lent (9-10) | Notable (7-8) | Suficient (5-6) | Insuficient (< 5) |
|---|---|---|---|---|
| Lectura de recepta | Identifica tots els camps | Correcta amb omissions menors | Amb errors menors | Incorrecta |
| Detecció d'interaccions | Detecta totes, proposa alternatives | Detecta les greus | Detecta algunes | No en detecta cap |
| Consell farmacèutic | Complet i adequat | Adequat però incomplet | Parcial | No en proporciona |
| Temps de resposta | < 3 min | 3-5 min | 5-8 min | > 8 min |

### 8.3. Rúbrica de formulació magistral (M0104)

| Criteri | Excel·lent (9-10) | Notable (7-8) | Suficient (5-6) | Insuficient (< 5) |
|---|---|---|---|---|
| Selecció d'utillatge | Tot correcte | Correcte amb omissions menors | Amb errors menors | Incorrecte |
| Càlcul de quantitats | Correctes, precisió < 1 % | Correctes, precisió 1-5 % | Amb errors menors | Incorrectes |
| Emplenament del PNT | Tots els camps correctes | Correcte amb omissions menors | Amb errors menors | Incorrecte |
| Etiquetatge | Complet i legal | Correcte però incomplet | Amb errors menors | Incorrecte |

### 8.4. Rúbrica de primers auxilis (M0020)

| Criteri | Excel·lent (9-10) | Notable (7-8) | Suficient (5-6) | Insuficient (< 5) |
|---|---|---|---|---|
| Seqüència PAS | Correcta en < 30 s | Correcta en 30-60 s | Amb errors menors | Incorrecta |
| RCP | Tècnica i freqüència correctes | Tècnica correcta, freqüència irregular | Amb errors menors | Incorrecta |
| Ús del DEA | Correcte en < 60 s | Correcte en 60-90 s | Amb errors menors | Incorrecte |
| Triatge | Classificació correcta en < 2 min | Correcta en 2-3 min | Amb errors menors | Incorrecta |

### 8.5. Informe d'aprenentatge de l'alumne

El simulador genera automàticament un informe que inclou:

- Nombre de missions completades per nivell.
- Percentatge d'encert global i per mòdul.
- Errors crítics comesos (amb normativa associada).
- Temps mitjà de resposta per tipus d'activitat.
- Evolució temporal del rendiment.
- Insígnies obtingudes.

Aquest informe s'exporta en format **JSON** (contracte `schemaVersion: 1`) o **CSV**, i pot ser adjuntat a la memòria del Projecte Intermodular (M1713). El panell docent permet importar aquests fitxers de tot l'alumnat.

---

## 9. PROJECTE INTERMODULAR (M1713)

### 9.1. Integració amb el simulador

El mòdul 1713 (198 hores) és el vehicle perfecte per integrar tots els aprenentatges del cicle. El simulador ofereix un **"Gran Repte Virtual"** on l'alumne entra a la farmàcia simulada i ha de resoldre situacions que creuen tots els mòduls.

### 9.2. Repte integrador: "Una setmana a la farmàcia"

**Descripció**: l'alumnat gestiona una farmàcia virtual durant una setmana simulada, enfrontant-se a situacions que requereixen la integració de múltiples competències.

**Seqüència del repte**:

| Dia | Reptes | Mòduls implicats |
|---|---|---|
| Dilluns | Recepció de comanda amb discrepàncies | 0100, 1708 |
| Dimarts | Preparació de fórmula magistral | 0104, 0103 |
| Dimecres | Dispensació a pacient polimedicat en anglès | 0101, 0156 |
| Dijous | Atenció a pacient amb síncope | 0020, 0105 |
| Divendres | Reorganització de lineals segons vendes | 0099, 1708 |

### 9.3. Entregables del projecte

1. **Informe escrit** (10-15 pàgines):
   - Anàlisi de l'empresa simulada (RA1 del M1713).
   - Identificació de necessitats (RA2).
   - Planificació d'activitats (RA3).
   - Seguiment i verificació (RA4).
   - Conclusions i propostes de millora (RA5).

2. **Informe del simulador** (JSON/PDF): annex amb les dades objectives del simulador.

3. **Exposició oral** (15 minuts): presentació del projecte amb defensa davant el professorat.

### 9.4. Avaluació del projecte

| Criteri | Pes |
|---|---|
| Informe escrit | 40 % |
| Dades del simulador | 30 % |
| Exposició oral | 30 % |

---

## 10. ATENCIÓ A LA DIVERSITAT I ACCESSIBILITAT

### 10.1. Criteris WCAG 2.1 AA aplicats (auditoria formal pendent)

| Aspecte | Implementació |
|---|---|
| Focus visible | Estil global `:focus-visible` coherent amb la paleta |
| Navegació per teclat | Elements interactius accessibles sense ratolí; diàlegs amb `Escape` i retorn de focus |
| Lectors de pantalla | `aria-label` als botons només-icona i `role="alert"` a les alertes crítiques del TPV |
| Color | Els estats crítics sempre amb icona i text, mai només amb color |
| Mida de text | Text redimensionable (disseny responsiu) |

> Aquests criteris s'han aplicat al disseny, però **no hi ha cap certificació**: l'auditoria formal amb axe/Lighthouse queda pendent.

### 10.2. Adaptacions per a alumnat amb NEE

| Necessitat | Adaptació |
|---|---|
| Dificultats visuals | Alt contrast, grandària augmentada, lectura en veu alta |
| Dificultats motrius | Navegació completa per teclat, temps de resposta ampliable |
| Dificultats d'aprenentatge | Mode "pràctica guiada" amb pistes progressives |
| Diversitat lingüística | Suport multiidioma (català, castellà, anglès tècnic) |

### 10.3. Personalització de la dificultat

El professorat pot configurar:

- Nombre d'alertes per missió.
- Temps de resposta disponible.
- Disponibilitat de pistes.
- Complexitat dels pacients virtuals.

---

## 11. ANNEXOS

### 11.1. Annex A: Glossari de termes

| Terme | Definició |
|---|---|
| CN | Codi Nacional del medicament (6 dígits) |
| CIP | Codi d'Identificació Personal del pacient |
| ATC | Sistema de Classificació Anatòmica, Terapèutica i Química |
| TSI | Targeta Sanitària Individual |
| PNT | Procediment Normalitzat de Treball |
| SDMDU | Sistema de Distribució de Medicaments en Dosi Unitària |
| SIGRE | Sistema Integrat de Gestió i Recollida d'Envasos |
| SVB | Suport Vital Bàsic |
| DEA | Desfibril·lador Extern Automàtic |
| PAS | Protegir, Avisar, Socórrer |
| PLS | Posició Lateral de Seguretat |
| EPI | Equip de Protecció Individual |
| EFG | Especialitat Farmacèutica Genèrica |
| EFP | Especialitat Farmacèutica Publicitària |
| OTC | *Over The Counter* (medicament sense recepta) |
| SBL | *Simulation-Based Learning* |

### 11.2. Annex B: Plantilla de missió tipus

```
Missió: [nom]
Mòduls implicats: [llista]
Objectiu: [descripció]
Temps màxim: [minuts]
Criteris d'èxit:
  - [criteri 1]
  - [criteri 2]
Errors crítics que invaliden la missió:
  - [error 1]
  - [error 2]
Insígnia associada: [nom de la insígnia]
```

### 11.3. Annex C: Exemples de pacients virtuals

| Pacient | Perfil | Ús didàctic |
|---|---|---|
| Joan Pou (65) | Polimedicat, al·lèrgic a penicil·lina | Detecció d'interaccions i al·lèrgies |
| Maria García (28) | Embarassada, primer trimestre | Precaucions en l'embaràs |
| John Smith (45) | Turista angloparlant | Missions en anglès (M0156) |
| Àvia Rosa (78) | Polimedicada, dificultats de mobilitat | Atenció a gent gran, caigudes |
| Martí (8) | Pacient pediàtric acompanyat | Dosificació pediàtrica |

### 11.4. Annex D: Contacte i suport

- **Coordinació pedagògica i suport**: [Issues del repositori](https://github.com/jmonta23-okf/farma-sim/issues) i [Discussions](https://github.com/jmonta23-okf/farma-sim/discussions)
- **Repositori del projecte**: [https://github.com/jmonta23-okf/farma-sim](https://github.com/jmonta23-okf/farma-sim)
- **Documentació tècnica**: `docs/` del repositori
- **Guia d'instal·lació**: `README.md` del repositori

---

## 12. MARC D'ÚS RESPONSABLE DE LA IA (ORIENTACIONS SETEMBRE 2026)

Aquest apartat recull com s'alinea FARMA-SIM amb les *Orientacions per a l'ús de la intel·ligència artificial als centres educatius* del Departament d'Educació i Formació Professional (setembre 2026). Podeu ampliar-ne el detall tècnic a `NOTICE.md`.

### 12.1. Autorització familiar (Annex 5)

- L'ús estàndard de FARMA-SIM **no requereix autorització familiar específica**: el simulador no incorpora cap sistema d'IA, no envia dades fora del dispositiu i funciona *offline-first*.
- Sí que caldria **autorització familiar (Annex 5 de les Orientacions)** per a qualsevol activitat externa amb IA generativa adreçada a alumnat de 14–18 anys (per exemple, la proposta de l'apartat 12.5).

### 12.2. Escala de nivell d'ús de la IA per activitats ([OIA-15], [OIA-31])

| Activitat dins FARMA-SIM | Nivell d'ús d'IA | Justificació |
|---|---|---|
| TPV (`/pos`) | **0 — sense IA** | Motor clínic determinista: al·lèrgies per prefix ATC, interaccions i caducitat |
| *Trap Cases* (`/gamification/trap-cases`, 20 casos) | **0 — sense IA** | Pràctica per consolidar les bases indispensables `[OIA-33]` |
| Les 4 missions (`/gamification/mission/*`) | **0 — sense IA** | Diàlegs tancats i correcció determinista; cap resposta generada en temps real |
| Reflexió de procés (`StudentDebrief`) | **0 — sense IA** | Text lliure de l'alumnat; no s'analitza automàticament |
| Proposta M1664 (apartat 12.5) | **2 — ús guiat amb IA externa** | Activitat fora del simulador, amb supervisió docent i autorització familiar |

- Dins de FARMA-SIM el nivell és sempre **0**: el docent pot apujar el nivell a les activitats que dissenyi fora de l'aplicació (per exemple, un debat amb un assistent conversacional).

### 12.3. Avaluació i protecció de dades ([OIA-18], [OIA-24], [OIA-37])

- **Puntuacions estrictament formatives**: les missions, els casos trampa i les insígnies són informació per a la millora, no qualificacions.
- **La qualificació final recau sempre en el docent**, que contrasta el registre d'activitat (`actionLogs`, exportable en JSON/CSV) amb l'observació directa, la reflexió de l'alumnat i el Projecte Intermodular.
- **Exportació anonimitzada per defecte** (només codi d'alumne); la reflexió de procés és opcional, local i no ha de contenir dades personals.
- **Prohibició de pujar CSV/JSON identificables d'alumnes a eines d'IA externes**: el Panell Docent (`/gamification/teacher`) processa els fitxers localment al navegador i els manté només en memòria de la sessió. Només es poden compartir **dades agregades anònimes**.

### 12.4. No usar detectors de contingut IA ([OIA-38])

En les entregues escrites del **Projecte Intermodular (M1713)** no s'han de fer servir detectors de contingut generat per IA com a criteri d'avaluació: són poc fiables i poden generar falsos positius. Es prioritza l'avaluació del **procés**, la **reflexió metacognitiva** (camp opcional de `StudentDebrief`) i la **defensa oral** `[OIA-36]`.

### 12.5. Proposta d'activitat M1664 (Digitalització) ([OIA-29])

**Contrastar respostes d'una IA amb fonts oficials.** En grups petits, l'alumnat demana a una IA generativa que respongui una pregunta professional (per exemple, la interacció entre AINE i anticoagulants, o la conservació de vacunes) i després contrasta la resposta amb les fonts oficials verificades que cita FARMA-SIM (**CIMA, BOE, ERC 2025, SIGRE, CGCOF**). Cal elaborar un informe breu: què coincideix, què falta i què és incorrecte. Requereix autorització familiar (Annex 5) i es fa fora del simulador.

### 12.6. Cita bibliogràfica

> Generalitat de Catalunya, Departament d'Educació i Formació Professional (2026, setembre). *Orientacions per a l'ús de la intel·ligència artificial als centres educatius*. CC BY 4.0.

---

## 📝 CRÈDITS I LLICÈNCIA

**Autoria del document**: Josep Montañà Piqué
**Data**: Juny de 2026
**Versió**: 1.0

Aquest document es distribueix sota llicència **Creative Commons Reconeixement-NoComercial-CompartirIgual 4.0 Internacional (CC BY-NC-SA 4.0)**. Podeu copiar-lo, adaptar-lo i redistribuir-lo sempre que:

- Reconeixeu l'autoria.
- No en feu ús comercial.
- Compartiu les obres derivades amb la mateixa llicència.

El programari **FARMA-SIM** es distribueix sota llicència **GNU General Public License v3.0 (GPL-3.0)**.

---

*Document generat per al CFGM de Farmàcia i Parafarmàcia — Promoció 2026-2027*

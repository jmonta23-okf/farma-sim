# Prompt per a Claude/Antigravity - Automatització de Fases FARMA-SIM

Aquest document conté prompts optimitzats per utilitzar amb Claude/Antigravity per automatitzar la implementació de cada fase del projecte FARMA-SIM.

## 🎯 Ús

1. Copia el prompt de la fase que vols implementar
2. Enganxa'l a Claude/Antigravity
3. Claude generarà el codi seguint les especificacions

## 📋 Prompts per Fase

### Fase 1: Setup i Dades Base

```
Implementa la Fase 1 del projecte FARMA-SIM seguint aquesta especificació:

## Context
Projecte React + TypeScript + Vite per a simulador de farmàcia educativa.
Utilitza IndexedDB (Dexie.js) per a persistència offline.

## Tasques a implementar

1. **Tipus TypeScript** (`src/types/pharmacy.ts`)
   - Tipus per a gestió SIGRE (classificació de residus)
   - Tipus per a comandes i albarans
   - Tipus per a equipament de laboratori
   - Tipus per a fórmules i ingredients
   - Tipus per a constants vitals i somatometria
   - Tipus per a emergències i primers auxilis
   - Tipus per a gamificació (assoliments)
   - Tipus per a exportació i avaluació
   - Tipus per a farmacovigilància
   - Tipus per a gestió de caducitats
   - Tipus per a control d'estupefaents

2. **Seed de dades** (`src/database/seed.ts`)
   - 100+ medicaments amb codis ATC, interaccions, símbols
   - 30 pacients amb al·lèrgies, condicions cròniques, idiomes
   - 50 receptes electròniques amb estats (PENDING, DISPENSED, EXPIRED)
   - Inclou medicaments propers a caducar per a pràctiques

3. **Configuració Vite** (`vite.config.ts`)
   - Code splitting avançat amb prioritats
   - Optimització de chunks per a entorns educatius
   - Alias per a imports (@components, @modules, etc.)

## Criteris d'èxit
- Tots els tipus TypeScript ben definits
- Seed de dades complet i realista
- Configuració Vite optimitzada
- Tot compila sense errors

Genera el codi complet seguint l'estructura del projecte.
```

### Fase 2: Mòdul TPV i Dispensació

```
Implementa la Fase 2 del projecte FARMA-SIM seguint aquesta especificació:

## Context
Mòdul TPV (Point of Sale) per a dispensació de medicaments en farmàcia.
Integra validació d'interaccions medicamentoses i consell farmacèutic.

## Tasques a implementar

1. **Component TPV** (`src/modules/pos/TPVModule.tsx`)
   - Interfície de punt de venda amb cerca de medicaments
   - Selecció de pacient actiu
   - Sistema de tiquets amb afegir/eliminar productes
   - Càlcul de totals amb IVA

2. **Lectura de Receptes** (`src/components/shared/EprescriptionReader.tsx`)
   - Lectura simulada de receptes electròniques
   - Validació de receptes caducades
   - Mostra de medicaments prescrits

3. **Validació d'Interaccions** (`src/lib/drugInteractions.ts`)
   - Motor de validació que creua ATC del medicament amb al·lèrgies del pacient
   - Alertes visuals per interaccions greus
   - Feedback immediat a l'usuari

4. **Consell Farmacèutic** (`src/components/shared/PharmaceuticalAdvice.tsx`)
   - Preguntes de selecció múltiple per al consell
   - Validació de respostes correctes
   - Feedback educatiu

## Criteris d'èxit
- TPV funcional amb cerca i tiquets
- Validació d'interaccions funciona correctament
- Consell farmacèutic interactiu
- Integració amb stores de Zustand

Genera el codi complet seguint l'estructura del projecte i utilitzant els tipus definits a `src/types/models.ts` i `src/types/pharmacy.ts`.
```

### Fase 3: Mòdul Magatzem i Back-office

```
Implementa la Fase 3 del projecte FARMA-SIM seguint aquesta especificació:

## Context
Mòdul de gestió de magatzem per a farmàcia.
Inclou control de caducitats, recepció de comandes i sistema FEFO.

## Tasques a implementar

1. **Gestió d'Inventari** (`src/modules/backoffice/BackofficeModule.tsx`)
   - Taula visual de medicaments amb filtres
   - Alertes visuals per a caducitats properes
   - Ordenació per data de caducitat

2. **Control de Caducitats** (`src/components/shared/ExpiryAlerts.tsx`)
   - Llista de medicaments propers a caducar
   - Alertes de colors (groc < 90 dies, vermell < 30 dies)
   - Generació d'albarans de devolució

3. **Recepció de Comandes** (`src/components/shared/OrderReception.tsx`)
   - Simulació de recepció de comandes
   - Validació d'albarans amb discrepàncies
   - Gestió de productes trencats

4. **Sistema FEFO** (`src/lib/stockManagement.ts`)
   - Lògica First Expired, First Out
   - Reordenació automàtica de prestatgeries
   - Validació de col·locació correcta

5. **Joc SIGRE** (`src/modules/backoffice/SigreGame.tsx`)
   - Joc de classificació de residus
   - Drag & Drop de residus als contenidors correctes
   - Feedback immediat i puntuació

## Criteris d'èxit
- Inventari visual funcional
- Control de caducitats amb alertes
- Sistema FEFO implementat
- Joc SIGRE funcional amb puntuació

Genera el codi complet utilitzant @dnd-kit per al Drag & Drop i els tipus definits a `src/types/pharmacy.ts`.
```

### Fase 4: Mòdul Laboratori i Formulació

```
Implementa la Fase 4 del projecte FARMA-SIM seguint aquesta especificació:

## Context
Mòdul de laboratori per a formulació magistral.
Utilitza Drag & Drop per a selecció d'equipament i validació de processos.

## Tasques a implementar

1. **Escriptori de Treball** (`src/modules/laboratory/LaboratoryModule.tsx`)
   - Interfície de laboratori amb zona d'equipament i taula de treball
   - Drag & Drop d'equipament (matrassos, balances, morters)
   - Validació d'equipament correcte per a cada fórmula

2. **Selecció d'Equipament** (`src/components/shared/LabEquipment.tsx`)
   - Llista d'equipament disponible amb icones
   - Drag & Drop amb @dnd-kit
   - Validació d'equipament adequat per a cada fórmula

3. **Càlculs de Formulació** (`src/lib/formulationCalculations.ts`)
   - Càlculs de pes amb tolerància (±5%)
   - Validació de concentracions
   - Conversió d'unitats

4. **Formularis PNT** (`src/modules/laboratory/PntFormModule.tsx`)
   - Formularis de Procediments Normalitzats de Treball
   - Validació de camps obligatoris
   - Signatura digital simulada
   - Generació d'etiquetes

## Criteris d'èxit
- Escriptori de treball funcional amb Drag & Drop
- Càlculs de formulació amb validació
- Formularis PNT amb validació
- Signatura digital implementada

Genera el codi complet utilitzant @dnd-kit/core i @dnd-kit/sortable per al Drag & Drop i react-hook-form per als formularis.
```

### Fase 5: Mòdul Salut i Primers Auxilis

```
Implementa la Fase 5 del projecte FARMA-SIM seguint aquesta especificació:

## Context
Mòdul de salut per a mesura de constants vitals i primers auxilis.
Inclou simulador d'emergències amb arbres de decisió.

## Tasques a implementar

1. **Constants Vitals** (`src/modules/health/HealthModule.tsx`)
   - Interfície per a mesura de TA, FC, Tª, SatO2
   - Validació de valors normals
   - Alertes per valors anormals

2. **Somatometria** (`src/modules/health/SomatometryModule.tsx`)
   - Càlcul d'IMC amb classificació automàtica
   - Mesura de perímetre abdominal
   - Interpretació de resultats

3. **Simulador d'Emergències** (`src/components/shared/EmergencySimulator.tsx`)
   - Arbres de decisió amb temporitzador
   - Opcions de selecció múltiple
   - Feedback immediat per a errors

4. **Suport Vital Bàsic** (`src/lib/emergencyProtocols.ts`)
   - Algoritme PAS (Proteger, Avisar, Socorrer)
   - Seqüència RCP amb validació
   - Ús de DEA simulat
   - Posició Lateral de Seguretat (PLS)

## Criteris d'èxit
- Constants vitals funcionals amb validació
- Somatometria amb càlcul d'IMC
- Simulador d'emergències amb arbres de decisió
- Suport Vital Bàsic implementat

Genera el codi complet utilitzant els tipus definits a `src/types/pharmacy.ts` per a VitalSigns i Somatometry.
```

### Fase 6: Gamificació i Avaluació

```
Implementa la Fase 6 del projecte FARMA-SIM seguint aquesta especificació:

## Context
Mòdul de gamificació i avaluació per al projecte.
Inclou sistema de missions, trap cases, assoliments i dashboard del professor.

## Tasques a implementar

1. **Sistema de Missions** (`src/modules/gamification/GamificationModule.tsx`)
   - Llista de missions progressives
   - Sistema d'estats (locked, available, active, completed, failed)
   - Integració amb stores de Zustand

2. **Trap Cases** (`src/modules/gamification/TrapCaseRunner.tsx`)
   - Casos trampa per a avaluar errors crítics
   - Arbres de decisió amb conseqüències
   - Puntuació i feedback

3. **Sistema d'Assoliments** (`src/components/shared/Achievements.tsx`)
   - Llista d'assoliments desbloquejables
   - Condicions de desbloqueig
   - Visualització d'assoliments obtinguts

4. **Dashboard del Professor** (`src/modules/teacher/TeacherDashboard.tsx`)
   - Gràfics amb Recharts
   - Mètriques d'errors per mòdul
   - Temps mitjà per tasca
   - Percentatge d'èxit

5. **Exportació d'Avaluacions** (`src/lib/evaluationExport.ts`)
   - Exportació a JSON i CSV
   - Inclou totes les mètriques de l'alumne
   - Integració amb Projecte Intermodular (M1713)

## Criteris d'èxit
- Sistema de missions funcional
- Trap cases implementats amb puntuació
- Assoliments desbloquejables
- Dashboard del professor amb gràfics
- Exportació a JSON/CSV funcional

Genera el codi complet utilitzant Recharts per als gràfics i els tipus definits a `src/types/pharmacy.ts` per a EvaluationExport.
```

## 🔄 Flux de Treball amb Claude/Antigravity

1. **Copia el prompt** de la fase que vols implementar
2. **Enganxa'l a Claude/Antigravity**
3. **Claude generarà el codi** seguint les especificacions
4. **Revisa el codi generat** i ajusta si cal
5. **Integra el codi** al projecte
6. **Valida** que tot funciona correctament
7. **Passa a la següent fase** i repeteix

## 📝 Notes

- Cada prompt està optimitzat per a Claude/Antigravity
- Els prompts inclouen el context necessari per a cada fase
- Utilitza els tipus definits a `src/types/models.ts` i `src/types/pharmacy.ts`
- Segueix l'estructura de carpetes establerta
- Utilitza Tailwind CSS per a estils
- Segueix les convencions de nomenclatura establertes

## 🐛 Resolució de Problemes

Si Claude/Antigravity no genera el codi correctament:
- Revisa que el prompt estigui complet
- Assegura't que els tipus TypeScript estiguin ben definits
- Revisa que l'estructura de carpetes sigui correcta
- Consulta la documentació del projecte a `docs/`

## 📞 Suport

Per a dubtes o problemes:
- Revisa la documentació del projecte a `docs/`
- Consulta els fitxers de configuració a `vite.config.ts`
- Revisa els tipus definits a `src/types/`

---

**Última actualització**: Juny 2026  
**Versió**: 1.0.0  
**Autor**: Equip FARMA-SIM

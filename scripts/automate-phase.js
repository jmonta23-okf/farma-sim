#!/usr/bin/env node
/**
 * Script d'automatització per a FARMA-SIM
 * Automatitza la implementació de fases del projecte
 * 
 * Ús: node scripts/automate-phase.js <phase_number>
 * Exemple: node scripts/automate-phase.js 2
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const PHASES = {
  1: {
    name: 'Setup i Dades Base',
    tasks: [
      'Configuració inicial (Vite, React, TypeScript)',
      'Base de dades IndexedDB (Dexie.js)',
      'Tipus TypeScript (models, pharmacy)',
      'Seed de dades (100+ medicaments, 30 pacients, 50 receptes)',
      'Estat global (Zustand stores)',
      'Internacionalització (i18next)',
    ],
  },
  2: {
    name: 'Mòdul TPV i Dispensació',
    tasks: [
      'Component TPV (Point of Sale)',
      'Lectura de receptes electròniques',
      'Validació d\'interaccions medicamentoses',
      'Sistema de tiquets i cobrament',
      'Consell farmacèutic interactiu',
      'Integració amb pacient actiu',
    ],
  },
  3: {
    name: 'Mòdul Magatzem i Back-office',
    tasks: [
      'Gestió d\'inventari visual',
      'Control de caducitats amb alertes',
      'Recepció de comandes amb albarans',
      'Sistema FEFO (First Expired, First Out)',
      'Joc SIGRE (classificació de residus)',
      'Gestió d\'estupefaents amb registre',
    ],
  },
  4: {
    name: 'Mòdul Laboratori i Formulació',
    tasks: [
      'Escriptori de treball interactiu (Drag & Drop)',
      'Selecció d\'equipament de laboratori',
      'Càlculs de formulació amb validació',
      'Formularis PNT (Procediments Normalitzats)',
      'Signatura digital simulada',
      'Validació de processos',
    ],
  },
  5: {
    name: 'Mòdul Salut i Primers Auxilis',
    tasks: [
      'Constants vitals (TA, FC, Tª, SatO2)',
      'Somatometria (IMC, perímetre abdominal)',
      'Simulador d\'emergències (arbres de decisió)',
      'Suport Vital Bàsic (RCP, DEA)',
      'Posició Lateral de Seguretat (PLS)',
      'Triatge de múltiples víctimes',
    ],
  },
  6: {
    name: 'Gamificació i Avaluació',
    tasks: [
      'Sistema de missions progressives',
      'Trap Cases (casos trampa)',
      'Sistema d\'assoliments (badges)',
      'Dashboard del professor amb gràfics',
      'Exportació d\'avaluacions (JSON/CSV)',
      'Projecte Intermodular (M1713)',
    ],
  },
};

function createPhaseTemplate(phaseNumber) {
  const phase = PHASES[phaseNumber];
  if (!phase) {
    console.error(`❌ Fase ${phaseNumber} no existeix. Fases disponibles: 1-${Object.keys(PHASES).length}`);
    process.exit(1);
  }

  const template = `# FARMA-SIM - Fase ${phaseNumber}: ${phase.name}

## 📋 Objectius de la Fase

${phase.tasks.map((task, i) => `${i + 1}. ${task}`).join('\n')}

## 🎯 Criteris d'Èxit

- [ ] Tots els components implementats segons especificacions
- [ ] Tests unitaris creats i passant
- [ ] Integració amb stores de Zustand
- [ ] Internacionalització (ca/es/en) completa
- [ ] Accessibilitat WCAG 2.1 AA validada
- [ ] Documentació actualitzada

## 🚀 Passos d'Implementació

### Pas 1: Estructura Base
- Crear estructura de carpetes per al mòdul
- Definir tipus TypeScript específics
- Configurar stores de Zustand si cal

### Pas 2: Components Base
- Implementar components UI reutilitzables
- Crear components específics del domini
- Integrar amb @dnd-kit si cal (laboratori, marxandatge)

### Pas 3: Lògica de Negoci
- Implementar validacions i regles de negoci
- Integrar amb base de dades IndexedDB
- Gestionar estats d'error i feedback

### Pas 4: Gamificació i Avaluació
- Integrar amb sistema de missions
- Implementar trap cases si cal
- Registrar mètriques per al dashboard

### Pas 5: Tests i Documentació
- Tests unitaris amb Vitest
- Tests d'integració si cal
- Documentació tècnica i d'ús

## 📝 Notes d'Implementació

- Utilitzar els tipus definits a \`src/types/models.ts\` i \`src/types/pharmacy.ts\`
- Seguir l'estructura de carpetes establerta
- Mantenir consistència amb components existents
- Utilitzar Tailwind CSS per a estils
- Seguir convencions de nomenclatura establertes

## ✅ Checklist de Validació

- [ ] El mòdul compila sense errors
- [ ] Tots els components renderitzen correctament
- [ ] La integració amb IndexedDB funciona
- [ ] Els stores de Zustand actualitzen correctament
- [ ] La internacionalització funciona en tots els idiomes
- [ ] L'accessibilitat està validada
- [ ] La documentació està actualitzada

---

**Estat**: 🔨 En implementació
**Data inici**: ${new Date().toLocaleDateString('ca-ES')}
**Responsable**: Equip de desenvolupament FARMA-SIM
`;

  return template;
}

function generatePhaseDocs(phaseNumber) {
  const phase = PHASES[phaseNumber];
  const docsDir = join(process.cwd(), 'docs', 'phases');

  if (!existsSync(docsDir)) {
    mkdirSync(docsDir, { recursive: true });
  }

  const template = createPhaseTemplate(phaseNumber);
  const filePath = join(docsDir, `phase-${phaseNumber}-${phase.name.toLowerCase().replace(/\s+/g, '-')}.md`);

  writeFileSync(filePath, template);
  console.log(`✅ Documentació creada: ${filePath}`);
}

function showStatus() {
  console.log('\n📊 ESTAT DEL PROJECTE FARMA-SIM\n');
  console.log('═'.repeat(60));

  Object.entries(PHASES).forEach(([num, phase]) => {
    console.log(`\n🎯 Fase ${num}: ${phase.name}`);
    console.log('─'.repeat(60));
    phase.tasks.forEach((task, i) => {
      console.log(`  ${i + 1}. ${task}`);
    });
  });

  console.log('\n' + '═'.repeat(60));
}

// Execució principal
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Ús: node scripts/automate-phase.js <phase_number>');
  console.log('Exemple: node scripts/automate-phase.js 2\n');
  showStatus();
} else {
  const phaseNumber = parseInt(args[0], 10);
  if (isNaN(phaseNumber)) {
    console.error('❌ El número de fase ha de ser un número');
    process.exit(1);
  }

  console.log(`\n🚀 Generant documentació per a la Fase ${phaseNumber}...\n`);
  generatePhaseDocs(phaseNumber);
  console.log('\n✨ Documentació generada correctament!');
  console.log('📝 Revisa la documentació a: docs/phases/');
}

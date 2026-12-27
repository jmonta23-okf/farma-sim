# Script d'Automatització de Fases - FARMA-SIM

Aquest script automatitza la generació de documentació i l'estructura base per a cada fase del projecte FARMA-SIM.

## 🎯 Ús

```bash
# Veure l'estat general del projecte
node scripts/automate-phase.js

# Generar documentació per a una fase específica
node scripts/automate-phase.js <número_fase>
```

### Exemples

```bash
# Veure totes les fases
node scripts/automate-phase.js

# Generar documentació per a la Fase 2 (Mòdul TPV)
node scripts/automate-phase.js 2

# Generar documentació per a la Fase 4 (Laboratori)
node scripts/automate-phase.js 4
```

## 📋 Fases Disponibles

| Fase | Nom | Descripció |
|------|------|------------|
| 1 | Setup i Dades Base | Configuració inicial, base de dades, tipus, seed |
| 2 | Mòdul TPV i Dispensació | TPV, receptes, validacions, cobrament |
| 3 | Mòdul Magatzem i Back-office | Inventari, caducitats, comandes, SIGRE |
| 4 | Mòdul Laboratori i Formulació | Drag & Drop, equipament, PNTs |
| 5 | Mòdul Salut i Primers Auxilis | Constants vitals, emergències, RCP |
| 6 | Gamificació i Avaluació | Missions, badges, dashboard professor |

## 📁 Estructura Generada

Quan executes el script per a una fase, es crea:

```
docs/phases/
└── phase-{número}-{nom-fase}.md
```

Cada fitxer conté:
- 📋 Objectius de la fase
- 🎯 Criteris d'èxit
- 🚀 Passos d'implementació detallats
- 📝 Notes d'implementació
- ✅ Checklist de validació

## 🔄 Flux de Treball Recomanat

1. **Genera la documentació** per a la fase que vols implementar:
   ```bash
   node scripts/automate-phase.js 2
   ```

2. **Revisa la documentació** generada a `docs/phases/`

3. **Implementa la fase** seguint els passos descrits

4. **Marca els criteris d'èxit** a mesura que els completes

5. **Valida** que tot funciona correctament

6. **Passa a la següent fase** i repeteix

## 🛠️ Integració amb Claude/Antigravity

Per automatitzar encara més el procés, pots utilitzar aquest script juntament amb Claude:

1. Genera la documentació de la fase
2. Copia el contingut del fitxer generat
3. Pregunta a Claude: "Implementa la fase segons aquesta documentació"
4. Claude generarà el codi seguint les especificacions

### Exemple de Prompt per a Claude

```
Implementa la Fase 2 del projecte FARMA-SIM seguint aquesta documentació:

[Enganxa aquí el contingut del fitxer phase-2-modul-tpv-i-dispensacio.md]

Genera els components necessaris seguint l'estructura del projecte i les especificacions tècniques establertes.
```

## 📊 Estat del Projecte

Per veure l'estat general del projecte en qualsevol moment:

```bash
node scripts/automate-phase.js
```

Això mostrarà totes les fases i les tasques pendents de cada una.

## 🐛 Resolució de Problemes

### Error: "node: command not found"
Assegura't que Node.js està instal·lat:
```bash
node --version
```

### Error: "Cannot find module"
Assegura't que estàs al directori arrel del projecte:
```bash
cd /Users/josep/FARMA_SIM
node scripts/automate-phase.js
```

### Error: "Permission denied"
Dona permisos d'execució al script:
```bash
chmod +x scripts/automate-phase.js
```

## 📝 Notes

- Aquest script **no modifica codi existent**, només genera documentació
- Els fitxers generats es creen a `docs/phases/`
- Pots editar els fitxers generats per personalitzar-los
- El script és idempotent: executar-lo múltiples vegades sobre escriurà els fitxers

## 🚀 Pròximes Millores Previstes

- [ ] Generació automàtica de codi boilerplate per a cada mòdul
- [ ] Integració amb Git per fer commits automàtics per fase
- [ ] Validació automàtica de dependències
- [ ] Generació de tests unitaris base
- [ ] Integració amb CI/CD

## 📞 Suport

Per a dubtes o problemes amb aquest script:
- Revisa la documentació del projecte a `docs/`
- Consulta els fitxers de configuració a `vite.config.ts`
- Revisa els tipus definits a `src/types/`

---

**Última actualització**: Juny 2026  
**Versió**: 1.0.0  
**Autor**: Equip FARMA-SIM

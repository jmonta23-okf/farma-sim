# 📋 Integració del Nomenclátor de Facturación

Aquest document descriu la integració del **Nomenclátor de Facturación del Ministeri de Sanitat** al simulador FARMA-SIM.

## 🎯 Visió General

El Nomenclátor de Facturación és la base de dades oficial de medicaments del Sistema Nacional de Salut espanyol. La seva integració aporta:

- ✅ **Catàleg real de medicaments** amb codis nacionals oficials
- ✅ **Preus actualitzats** (juny 2026) amb IVA inclòs
- ✅ **Classificació per tipus** (genèrics, ètics, etc.)
- ✅ **Agrupacions homogènies** per a substitució per genèrics
- ✅ **Informació de laboratori** fabricant
- ✅ **Marcatge de control especial** (psicòtrops, estupefaents)

## 📊 Estadístiques del Nomenclátor

| Categoria | Quantitat (CSV enriquit, juny 2026) |
|-----------|-----------|
| Total de registres | 20.532 |
| Medicaments actius (estat ALTA) | 17.274 |
| Genèrics (EFG) | 10.070 |
| Medicaments ètics | 5.653 |
| Ús hospitalari (flag AEMPS) | 1 |
| Estupefaents (flag AEMPS) | 372 |
| Psicòtrops (flag AEMPS) | 378 |
| Afecten la conducció (flag AEMPS) | 5.990 |
| Medicaments orfes (flag AEMPS) | 2 |
| Control especial | columna buida al CSV enriquit |

> Nota d'honestedat: el CSV oficial **no porta codi ATC**. El codi s'assigna per la taula `src/data/atcMappings.ts` (234 correspondències) i, per tant, els medicaments que entren del Nomenclátor al TPV es tracten amb **cobertura clínica parcial o nul·la**: el TPV ho avisa («no s'han pogut verificar al·lèrgies ni interaccions») en lloc de donar una falsa sensació de seguretat.

## 📶 Caché offline

El service worker propi (generat al build a `dist/sw.js`) precacheja `nomenclator_enriched.csv` amb estratègia *cache-first*, de manera que la cerca dels 20.532 registres funciona sense xarxa després de la primera visita.

## 🏗️ Arquitectura

### Fitxers Creats

```
src/
├── types/
│   └── nomenclator.ts          # Tipus TypeScript per al Nomenclátor
├── database/
│   └── db.ts                   # Actualitzat amb taules del Nomenclátor
├── lib/
│   └── nomenclatorParser.ts    # Parser CSV robust
├── data/
│   └── atcMappings.ts          # Correspondències principi actiu → ATC
├── hooks/
│   └── useNomenclator.ts       # Hooks per carregar i cercar
└── components/
    └── shared/
        ├── NomenclatorStatus.tsx  # Component d'estat
        └── NomenclatorSearch.tsx  # Component de cerca
```

### Taules de Base de Dades

El Nomenclátor afegeix 3 noves taules a IndexedDB:

1. **`nomenclator`**: Tots els medicaments del CSV
2. **`atcMappings`**: Correspondències principi actiu → codi ATC
3. **`nomenclatorMetadata`**: Metadades de la càrrega (versió, data, etc.)

## 🔧 Ús

### 1. Càrrega Automàtica

El Nomenclátor es carrega automàticament a l'inici de l'aplicació mitjançant el hook `useNomenclator`:

```typescript
import { useNomenclator } from './hooks/useNomenclator';

function App() {
  const { isLoading, error, stats } = useNomenclator();

  if (isLoading) return <div>Carregant...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Nomenclátor carregat</h1>
      <p>{stats.activos} medicaments actius</p>
    </div>
  );
}
```

### 2. Cerca de Medicaments

Utilitza el component `NomenclatorSearch` per permetre als usuaris cercar medicaments:

```typescript
import NomenclatorSearch from './components/shared/NomenclatorSearch';

function DispensingModule() {
  const handleDrugSelect = (drug: NomenclatorDrug) => {
    console.log('Medicament seleccionat:', drug);
    // Afegir al tiquet, validar interaccions, etc.
  };

  return (
    <NomenclatorSearch
      onSelectDrug={handleDrugSelect}
      placeholder="Cercar medicament..."
    />
  );
}
```

### 3. Mostrar Estat

Utilitza `NomenclatorStatus` per mostrar informació sobre el Nomenclátor:

```typescript
import NomenclatorStatus from './components/shared/NomenclatorStatus';

function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <NomenclatorStatus />
    </div>
  );
}
```

### 4. Alternatives Genèriques

El hook `useGenericAlternatives` permet trobar genèrics més barats:

```typescript
import { useGenericAlternatives } from './hooks/useNomenclator';

function DrugDetails({ codigoNacional }: { codigoNacional: string }) {
  const { originalDrug, alternatives, hasAlternatives } = 
    useGenericAlternatives(codigoNacional);

  return (
    <div>
      <h2>{originalDrug?.nombreProducto}</h2>
      <p>Preu: {originalDrug?.precioVentaIVA}€</p>
      
      {hasAlternatives && (
        <div>
          <h3>Alternatives genèriques:</h3>
          {alternatives.map(alt => (
            <div key={alt.codigoNacional}>
              {alt.nombreProducto} - {alt.precioVentaIVA}€
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

## 🔄 Flux de Dades

```
1. CSV enriquit del projecte (public/nomenclator_enriched.csv; el CSV cru del Ministeri viu fora del repo, a FARMA_SIM_RAW_DATA/)
   ↓
2. Parser CSV (nomenclatorParser.ts)
   ↓
3. Enriqueix amb codis ATC (atcMappings.ts)
   ↓
4. Guarda a IndexedDB (db.ts)
   ↓
5. Hooks de cerca i consulta (useNomenclator.ts)
   ↓
6. Components UI (NomenclatorSearch, NomenclatorStatus)
```

## 🎓 Beneficis Pedagògics

### Per als Estudiants

1. **Realisme professional**: Treballen amb el mateix catàleg que trobaran a les farmàcies reals
2. **Aprenentatge de codis**: Familiarització amb codis nacionals i agrupacions homogènies
3. **Substitució per genèrics**: Pràctica de la normativa de substitució (RA1.5 M0101)
4. **Facturació real**: Càlcul de preus amb IVA i preus de referència

### Per al Professorat

1. **Dades actualitzades**: El catàleg es pot actualitzar mensualment
2. **Validació automàtica**: El sistema detecta interaccions basades en codis ATC reals
3. **Estadístiques**: Informació sobre quins medicaments es dispensen més

## 📝 Correspondències ATC

El fitxer `atcMappings.ts` conté **234 correspondències** entre principis actius i codis ATC. Aquestes són essencials per:

- Validar interaccions medicamentoses
- Detectar al·lèrgies creuades
- Agrupar medicaments per família terapèutica

### Exemple

```typescript
{ principioActivo: 'OMEPRAZOL', atcCode: 'A02BC01', atcName: 'Omeprazol' }
{ principioActivo: 'IBUPROFENO', atcCode: 'M01AE01', atcName: 'Ibuprofèn' }
{ principioActivo: 'PARACETAMOL', atcCode: 'N02BE01', atcName: 'Paracetamol' }
```

### Ampliació

Si necessites afegir més correspondències, edita `src/data/atcMappings.ts`:

```typescript
export const ATC_MAPPINGS: ATCMapping[] = [
  // ... existents ...
  { principioActivo: 'NOU PRINCIPI', atcCode: 'X00XX00', atcName: 'Nom' },
];
```

## 🔄 Actualització del Nomenclátor

El Ministeri de Sanitat actualitza el Nomenclátor mensualment. Per actualitzar:

1. Descarrega el nou CSV des de [sanidad.gob.es/profesionales/nomenclator.do](https://www.sanidad.gob.es/profesionales/nomenclator.do)
2. Reemplaça el fitxer `public/nomenclator_enriched.csv`
3. Actualitza la data al nom del fitxer
4. Elimina les dades antigues de IndexedDB:

```typescript
// A la consola del navegador
await db.nomenclator.clear();
await db.nomenclatorMetadata.clear();
// Recarrega la pàgina
```

## ⚠️ Limitacions

1. **Sense imatges**: El Nomenclátor no inclou imatges dels productes
2. **Sense stock**: Hem de generar stock simulat
3. **Sense caducitats**: Hem de generar dates de caducitat simulades
4. **Correspondències ATC parcials**: 234 correspondències a `src/data/atcMappings.ts`; el CSV oficial no porta ATC, així que la majoria de productes del Nomenclátor entren amb cobertura clínica parcial o nul·la

## 📚 Referències

- [Nomenclátor de Facturación - Ministeri de Sanitat](https://www.sanidad.gob.es/profesionales/nomenclator.do)
- [WHO ATC/DDD Index](https://www.whocc.no/atc_ddd_index/)
- [Reial Decret 1718/2010](https://www.boe.es/eli/es/rd/2010/12/17/1718) (Recepta electrònica)

## 🐛 Troubleshooting

### El Nomenclátor no es carrega

**Problema**: Apareix "Error carregant CSV: 404"

**Solució**: Verifica que el fitxer estigui a `public/nomenclator_enriched.csv`

### La cerca no retorna resultats

**Problema**: La cerca no troba medicaments

**Solució**: 
1. Verifica que el Nomenclátor s'hagi carregat (comprova la consola)
2. Assegura't d'escriure almenys 2 caràcters
3. Prova amb el codi nacional complet (6 dígits)

### Les alternatives genèriques no apareixen

**Problema**: No es mostren genèrics més barats

**Solució**: 
1. Verifica que el medicament tingui `codigoAgrupacionHomogenea`
2. Comprova que hi hagi genèrics a la mateixa agrupació
3. Revisa la consola per errors

---

**Última actualització**: Juny 2026  
**Versió del Nomenclátor**: 2026-06-10  
**Autor**: Josep Montañà Piqué

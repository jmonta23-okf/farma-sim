import type { ATCMapping } from '../types/nomenclator';

/**
 * Taula de correspondències entre principis actius del Nomenclátor i codis ATC
 * 
 * Aquesta taula és essencial per:
 * 1. Validar interaccions medicamentoses
 * 2. Detectar al·lèrgies creuades
 * 3. Agrupar medicaments per família terapèutica
 * 
 * Font: Base de dades de l'OMS (WHO ATC/DDD Index)
 */

export const ATC_MAPPINGS: ATCMapping[] = [
  // === SISTEMA DIGESTIU I METABOLISME (A) ===
  { principioActivo: 'OMEPRAZOL', atcCode: 'A02BC01', atcName: 'Omeprazol' },
  { principioActivo: 'OMEPRAZOL SODICO', atcCode: 'A02BC01', atcName: 'Omeprazol' },
  { principioActivo: 'LANSOPRAZOL', atcCode: 'A02BC03', atcName: 'Lansoprazol' },
  { principioActivo: 'PANTOPRAZOL', atcCode: 'A02BC02', atcName: 'Pantoprazol' },
  { principioActivo: 'ESOMEPRAZOL', atcCode: 'A02BC05', atcName: 'Esomeprazol' },
  { principioActivo: 'RABEPRAZOL', atcCode: 'A02BC04', atcName: 'Rabeprazol' },
  { principioActivo: 'METFORMINA HIDROCLORURO', atcCode: 'A10BA02', atcName: 'Metformina' },
  { principioActivo: 'METFORMINA', atcCode: 'A10BA02', atcName: 'Metformina' },
  { principioActivo: 'SITAGLIPTINA FOSFATO MONOHIDRATO', atcCode: 'A10BH01', atcName: 'Sitagliptina' },
  { principioActivo: 'SITAGLIPTINA', atcCode: 'A10BH01', atcName: 'Sitagliptina' },
  { principioActivo: 'LINAGLIPTINA', atcCode: 'A10BH04', atcName: 'Linagliptina' },
  { principioActivo: 'EMPAGLIFLOZINA', atcCode: 'A10BK03', atcName: 'Empagliflozina' },
  { principioActivo: 'CANAGLIFLOZINA', atcCode: 'A10BK02', atcName: 'Canagliflozina' },
  { principioActivo: 'LIRAGLUTIDA', atcCode: 'A10BJ02', atcName: 'Liraglutida' },
  { principioActivo: 'INSULINA GLARGINA', atcCode: 'A10AE04', atcName: 'Insulina glargina' },
  { principioActivo: 'INSULINA DETEMIR', atcCode: 'A10AE05', atcName: 'Insulina detemir' },
  { principioActivo: 'LEVOTIROXINA SODICA', atcCode: 'H03AA01', atcName: 'Levotiroxina' },
  { principioActivo: 'LEVOTIROXINA', atcCode: 'H03AA01', atcName: 'Levotiroxina' },

  // === SANG I ÒRGANS HEMATOPOÈTICS (B) ===
  { principioActivo: 'ENOXAPARINA SODICA', atcCode: 'B01AB05', atcName: 'Enoxaparina' },
  { principioActivo: 'BEMIPARINA SODICA', atcCode: 'B01AB10', atcName: 'Bemiparina' },
  { principioActivo: 'ACENOCUMAROL', atcCode: 'B01AA07', atcName: 'Acenocumarol' },
  { principioActivo: 'FENPROCUMONA', atcCode: 'B01AA04', atcName: 'Fenprocumona' },
  { principioActivo: 'WARFARINA SODICA', atcCode: 'B01AA03', atcName: 'Warfarina' },
  { principioActivo: 'CLOPIDOGREL', atcCode: 'B01AC04', atcName: 'Clopidogrel' },
  { principioActivo: 'ACIDO ACETILSALICILICO', atcCode: 'B01AC06', atcName: 'Àcid acetilsalicílic' },

  // === SISTEMA CARDIOVASCULAR (C) ===
  { principioActivo: 'ATENOLOL', atcCode: 'C07AB03', atcName: 'Atenolol' },
  { principioActivo: 'BISOPROLOL', atcCode: 'C07AB07', atcName: 'Bisoprolol' },
  { principioActivo: 'CARVEDILOL', atcCode: 'C07AG02', atcName: 'Carvedilol' },
  { principioActivo: 'ENALAPRIL MALEATO', atcCode: 'C09AA02', atcName: 'Enalapril' },
  { principioActivo: 'ENALAPRIL', atcCode: 'C09AA02', atcName: 'Enalapril' },
  { principioActivo: 'LISINOPRIL', atcCode: 'C09AA03', atcName: 'Lisinopril' },
  { principioActivo: 'RAMIPRIL', atcCode: 'C09AA05', atcName: 'Ramipril' },
  { principioActivo: 'PERINDOPRIL ARGININA', atcCode: 'C09AA04', atcName: 'Perindopril' },
  { principioActivo: 'PERINDOPRIL', atcCode: 'C09AA04', atcName: 'Perindopril' },
  { principioActivo: 'LOSARTAN POTASICO', atcCode: 'C09CA01', atcName: 'Losartan' },
  { principioActivo: 'LOSARTAN', atcCode: 'C09CA01', atcName: 'Losartan' },
  { principioActivo: 'VALSARTAN', atcCode: 'C09CA03', atcName: 'Valsartan' },
  { principioActivo: 'TELMISARTAN', atcCode: 'C09CA07', atcName: 'Telmisartan' },
  { principioActivo: 'AMLODIPINO BESILATO', atcCode: 'C08CA01', atcName: 'Amlodipino' },
  { principioActivo: 'AMLODIPINO', atcCode: 'C08CA01', atcName: 'Amlodipino' },
  { principioActivo: 'NIFEDIPINO', atcCode: 'C08CA05', atcName: 'Nifedipino' },
  { principioActivo: 'DILTIAZEM HIDROCLORURO', atcCode: 'C08DB01', atcName: 'Diltiazem' },
  { principioActivo: 'DILTIAZEM', atcCode: 'C08DB01', atcName: 'Diltiazem' },
  { principioActivo: 'VERAPAMILO HIDROCLORURO', atcCode: 'C08DA01', atcName: 'Verapamilo' },
  { principioActivo: 'VERAPAMILO', atcCode: 'C08DA01', atcName: 'Verapamilo' },
  { principioActivo: 'HIDROCLOROTIAZIDA', atcCode: 'C03AA03', atcName: 'Hidroclorotiazida' },
  { principioActivo: 'FUROSEMIDA', atcCode: 'C03CA01', atcName: 'Furosemida' },
  { principioActivo: 'ESPIRONOLACTONA', atcCode: 'C03DA01', atcName: 'Espironolactona' },
  { principioActivo: 'ATORVASTATINA', atcCode: 'C10AA05', atcName: 'Atorvastatina' },
  { principioActivo: 'SIMVASTATINA', atcCode: 'C10AA01', atcName: 'Simvastatina' },
  { principioActivo: 'ROSUVASTATINA', atcCode: 'C10AA07', atcName: 'Rosuvastatina' },
  { principioActivo: 'NITROGLICERINA', atcCode: 'C01DA02', atcName: 'Nitroglicerina' },
  { principioActivo: 'IVABRADINA', atcCode: 'C01EB17', atcName: 'Ivabradina' },

  // === SISTEMA NERVIÓS (N) ===
  { principioActivo: 'PARACETAMOL', atcCode: 'N02BE01', atcName: 'Paracetamol' },
  { principioActivo: 'IBUPROFENO', atcCode: 'M01AE01', atcName: 'Ibuprofèn' },
  { principioActivo: 'NAPROXENO', atcCode: 'M01AE02', atcName: 'Naproxè' },
  { principioActivo: 'DICLOFENACO SODICO', atcCode: 'M01AB05', atcName: 'Diclofenac' },
  { principioActivo: 'DICLOFENACO', atcCode: 'M01AB05', atcName: 'Diclofenac' },
  { principioActivo: 'TRAMADOL HIDROCLORURO', atcCode: 'N02AX02', atcName: 'Tramadol' },
  { principioActivo: 'TRAMADOL', atcCode: 'N02AX02', atcName: 'Tramadol' },
  { principioActivo: 'METAMIZOL MAGNICO', atcCode: 'N02BB02', atcName: 'Metamizol' },
  { principioActivo: 'ALPRAZOLAM', atcCode: 'N05BA12', atcName: 'Alprazolam' },
  { principioActivo: 'DIAZEPAM', atcCode: 'N05BA06', atcName: 'Diazepam' },
  { principioActivo: 'LORAZEPAM', atcCode: 'N05BA06', atcName: 'Lorazepam' },
  { principioActivo: 'CITALOPRAM HIDROBROMURO', atcCode: 'N06AB04', atcName: 'Citalopram' },
  { principioActivo: 'CITALOPRAM', atcCode: 'N06AB04', atcName: 'Citalopram' },
  { principioActivo: 'SERTRALINA HIDROCLORURO', atcCode: 'N06AB06', atcName: 'Sertralina' },
  { principioActivo: 'SERTRALINA', atcCode: 'N06AB06', atcName: 'Sertralina' },
  { principioActivo: 'VENLAFAXINA HIDROCLORURO', atcCode: 'N06AX16', atcName: 'Venlafaxina' },
  { principioActivo: 'VENLAFAXINA', atcCode: 'N06AX16', atcName: 'Venlafaxina' },
  { principioActivo: 'DONEPEZILO HIDROCLORURO', atcCode: 'N06DA02', atcName: 'Donepezilo' },
  { principioActivo: 'DONEPEZILO', atcCode: 'N06DA02', atcName: 'Donepezilo' },
  { principioActivo: 'MEMANTINA HIDROCLORURO', atcCode: 'N06DX01', atcName: 'Memantina' },
  { principioActivo: 'MEMANTINA', atcCode: 'N06DX01', atcName: 'Memantina' },
  { principioActivo: 'RIVASTIGMINA', atcCode: 'N06DA03', atcName: 'Rivastigmina' },
  { principioActivo: 'ZOLPIDEM HEMITARTRATO', atcCode: 'N05CF02', atcName: 'Zolpidem' },
  { principioActivo: 'ZOLPIDEM', atcCode: 'N05CF02', atcName: 'Zolpidem' },
  { principioActivo: 'LIDOCAINA HIDROCLORURO', atcCode: 'N01BB02', atcName: 'Lidocaïna' },
  { principioActivo: 'LIDOCAINA', atcCode: 'N01BB02', atcName: 'Lidocaïna' },
  { principioActivo: 'CLORPROMAZINA HIDROCLORURO', atcCode: 'N05AA01', atcName: 'Clorpromazina' },
  { principioActivo: 'CARBAMAZEPINA', atcCode: 'N03AF01', atcName: 'Carbamazepina' },
  { principioActivo: 'LAMOTRIGINA', atcCode: 'N03AX09', atcName: 'Lamotrigina' },
  { principioActivo: 'TOPIRAMATO', atcCode: 'N03AX11', atcName: 'Topiramat' },
  { principioActivo: 'ESLICARBAZEPINA ACETATO', atcCode: 'N03AF04', atcName: 'Esligarbazepina' },
  { principioActivo: 'SUMATRIPTAN SUCCINATO', atcCode: 'N02CC01', atcName: 'Sumatriptan' },
  { principioActivo: 'SUMATRIPTAN', atcCode: 'N02CC01', atcName: 'Sumatriptan' },
  { principioActivo: 'RASAGILINA TARTRATO', atcCode: 'N04BD02', atcName: 'Rasagilina' },
  { principioActivo: 'RASAGILINA', atcCode: 'N04BD02', atcName: 'Rasagilina' },
  { principioActivo: 'ZUCLOPENTIXOL DECANOATO', atcCode: 'N05AF05', atcName: 'Zuclopentixol' },
  { principioActivo: 'PALIPERIDONA PALMITATO', atcCode: 'N05AX13', atcName: 'Paliperidona' },
  { principioActivo: 'NALMEFENO', atcCode: 'N07BB04', atcName: 'Nalmefeno' },

  // === APARELL RESPIRATORI (R) ===
  { principioActivo: 'SALBUTAMOL SULFATO', atcCode: 'R03AC02', atcName: 'Salbutamol' },
  { principioActivo: 'SALBUTAMOL', atcCode: 'R03AC02', atcName: 'Salbutamol' },
  { principioActivo: 'FORMOTEROL FUMARATO DIHIDRATO', atcCode: 'R03AC13', atcName: 'Formoterol' },
  { principioActivo: 'FORMOTEROL', atcCode: 'R03AC13', atcName: 'Formoterol' },
  { principioActivo: 'SALMETEROL XINAFOATO', atcCode: 'R03AC12', atcName: 'Salmeterol' },
  { principioActivo: 'SALMETEROL', atcCode: 'R03AC12', atcName: 'Salmeterol' },
  { principioActivo: 'TIOTROPIO BROMURO', atcCode: 'R03BB04', atcName: 'Tiotropio' },
  { principioActivo: 'TIOTROPIO', atcCode: 'R03BB04', atcName: 'Tiotropio' },
  { principioActivo: 'UMECLIDINIO BROMURO', atcCode: 'R03BB07', atcName: 'Umeclidinio' },
  { principioActivo: 'UMECLIDINIO', atcCode: 'R03BB07', atcName: 'Umeclidinio' },
  { principioActivo: 'IPRATROPIO BROMURO', atcCode: 'R03BB01', atcName: 'Ipratropio' },
  { principioActivo: 'IPRATROPIO', atcCode: 'R03BB01', atcName: 'Ipratropio' },
  { principioActivo: 'BECLOMETASONA DIPROPIONATO', atcCode: 'R03BA01', atcName: 'Beclometasona' },
  { principioActivo: 'BECLOMETASONA', atcCode: 'R03BA01', atcName: 'Beclometasona' },
  { principioActivo: 'FLUTICASONA PROPIONATO', atcCode: 'R03BA05', atcName: 'Fluticasona' },
  { principioActivo: 'FLUTICASONA', atcCode: 'R03BA05', atcName: 'Fluticasona' },
  { principioActivo: 'FLUTICASONA FUROATO', atcCode: 'R03BA09', atcName: 'Fluticasona furoat' },
  { principioActivo: 'BUDESONIDA', atcCode: 'R03BA02', atcName: 'Budesonida' },
  { principioActivo: 'VILANTEROL TRIFENATATO', atcCode: 'R03AC20', atcName: 'Vilanterol' },
  { principioActivo: 'VILANTEROL', atcCode: 'R03AC20', atcName: 'Vilanterol' },
  { principioActivo: 'OLODATEROL', atcCode: 'R03AC19', atcName: 'Olodaterol' },
  { principioActivo: 'GLICOPIRRONIO BROMURO', atcCode: 'R03BB06', atcName: 'Glicopirronio' },
  { principioActivo: 'GLICOPIRRONIO', atcCode: 'R03BB06', atcName: 'Glicopirronio' },

  // === ANTIINFECCIOSOS (J) ===
  { principioActivo: 'AMOXICILINA TRIHIDRATO', atcCode: 'J01CA04', atcName: 'Amoxicil·lina' },
  { principioActivo: 'AMOXICILINA', atcCode: 'J01CA04', atcName: 'Amoxicil·lina' },
  { principioActivo: 'CLAVULANICO ACIDO', atcCode: 'J01CR02', atcName: 'Àcid clavulànic' },
  { principioActivo: 'CLAVULANATO POTASIO', atcCode: 'J01CR02', atcName: 'Clavulanat potàssic' },
  { principioActivo: 'AZITROMICINA', atcCode: 'J01FA10', atcName: 'Azitromicina' },
  { principioActivo: 'CLARITROMICINA', atcCode: 'J01FA09', atcName: 'Claritromicina' },
  { principioActivo: 'CIPROFLOXACINO HIDROCLORURO', atcCode: 'J01MA02', atcName: 'Ciprofloxacino' },
  { principioActivo: 'CIPROFLOXACINO', atcCode: 'J01MA02', atcName: 'Ciprofloxacino' },
  { principioActivo: 'LEVOFLOXACINO HEMIHIDRATO', atcCode: 'J01MA12', atcName: 'Levofloxacino' },
  { principioActivo: 'LEVOFLOXACINO', atcCode: 'J01MA12', atcName: 'Levofloxacino' },
  { principioActivo: 'NETILMICINA SULFATO', atcCode: 'J01GB07', atcName: 'Netilmicina' },
  { principioActivo: 'CLORANFENICOL', atcCode: 'J01BA01', atcName: 'Cloranfenicol' },
  { principioActivo: 'METRONIDAZOL', atcCode: 'J01XD01', atcName: 'Metronidazol' },
  { principioActivo: 'ACICLOVIR', atcCode: 'J05AB01', atcName: 'Aciclovir' },
  { principioActivo: 'FAMCICLOVIR', atcCode: 'J05AB06', atcName: 'Famciclovir' },

  // === ÒRGANS DELS SENTITS (S) ===
  { principioActivo: 'LATANOPROST', atcCode: 'S01EE01', atcName: 'Latanoprost' },
  { principioActivo: 'TIMOLOL', atcCode: 'S01ED01', atcName: 'Timolol' },
  { principioActivo: 'TETRACAINA HIDROCLORURO', atcCode: 'S01HA03', atcName: 'Tetracaïna' },
  { principioActivo: 'NAFAZOLINA HIDROCLORURO', atcCode: 'S01GA01', atcName: 'Nafazolina' },

  // === DERMATOLÒGICS (D) ===
  { principioActivo: 'BETAMETASONA DIPROPIONATO', atcCode: 'D07AC11', atcName: 'Betametasona' },
  { principioActivo: 'TRIAMCINOLONA ACETONIDO', atcCode: 'D07AB09', atcName: 'Triamcinolona' },
  { principioActivo: 'HIDROCORTISONA', atcCode: 'D07AA02', atcName: 'Hidrocortisona' },

  // === VARIATS ===
  { principioActivo: 'SALICILICO ACIDO', atcCode: 'D01AE12', atcName: 'Àcid salicílic' },
  { principioActivo: 'BORICO ACIDO', atcCode: 'S02AA03', atcName: 'Àcid bòric' },
  { principioActivo: 'COBRE SULFATO', atcCode: 'A12CB01', atcName: 'Sulfat de coure' },
  { principioActivo: 'CROMOGLICATO DE SODIO', atcCode: 'R03BC01', atcName: 'Cromoglicat' },
  { principioActivo: 'CAPTOPRIL', atcCode: 'C09AA01', atcName: 'Captopril' },
  { principioActivo: 'CIANOCOBALAMINA', atcCode: 'B03BA01', atcName: 'Cianocobalamina' },
  { principioActivo: 'FENILALANINA', atcCode: 'V04CH30', atcName: 'Fenilalanina' },
  { principioActivo: 'SALICILATO METILO', atcCode: 'M02AX10', atcName: 'Salicilat de metil' },
  { principioActivo: 'CAPSAICINA', atcCode: 'M02AX06', atcName: 'Capsaïcina' },
  { principioActivo: 'SODIO FOSFATO', atcCode: 'A06AD17', atcName: 'Fosfat sòdic' },
  { principioActivo: 'POTASIO FOSFATO', atcCode: 'A12CC02', atcName: 'Fosfat potàssic' },
  { principioActivo: 'VALPROATO SODIO', atcCode: 'N03AG01', atcName: 'Valproat sòdic' },
  { principioActivo: 'ACIDO VALPROICO', atcCode: 'N03AG01', atcName: 'Àcid valproic' },
  { principioActivo: 'RALOXIFENO HIDROCLORURO', atcCode: 'G03XC01', atcName: 'Raloxifè' },
  { principioActivo: 'RALOXIFENO', atcCode: 'G03XC01', atcName: 'Raloxifè' },
  { principioActivo: 'BICALUTAMIDA', atcCode: 'L02BB03', atcName: 'Bicalutamida' },
  { principioActivo: 'CILAZAPRIL', atcCode: 'C09AA08', atcName: 'Cilazapril' },
  { principioActivo: 'MANIDIPINO DIHIDROCLORURO', atcCode: 'C08CA09', atcName: 'Manidipino' },
  { principioActivo: 'MANIDIPINO', atcCode: 'C08CA09', atcName: 'Manidipino' },
  { principioActivo: 'ALENDRONICO ACIDO', atcCode: 'M05BA04', atcName: 'Àcid alendrònic' },
  { principioActivo: 'CELECOXIB', atcCode: 'M01AH01', atcName: 'Celecoxib' },
  { principioActivo: 'FUMARATO DE DIMETILO', atcCode: 'L04AX07', atcName: 'Dimetilfumarat' },
  { principioActivo: 'FINASTERIDA', atcCode: 'G04CB01', atcName: 'Finasterida' },
  { principioActivo: 'SILODOSINA', atcCode: 'G04CA04', atcName: 'Silodosina' },
  { principioActivo: 'ANAGRELIDA HIDROCLORURO', atcCode: 'L01XX35', atcName: 'Anagrelida' },
  { principioActivo: 'ANAGRELIDA', atcCode: 'L01XX35', atcName: 'Anagrelida' },
  { principioActivo: 'PARICALCITOL', atcCode: 'H05BX02', atcName: 'Paricalcitol' },
  { principioActivo: 'BEMPEDOICO ACIDO', atcCode: 'C10BA10', atcName: 'Àcid bempedoic' },
  { principioActivo: 'CICLOSPORINA', atcCode: 'L04AD01', atcName: 'Ciclosporina' },
  { principioActivo: 'METOTREXATO', atcCode: 'L04AX02', atcName: 'Metotrexat' },
];

/**
 * Cerca el codi ATC per a un principi actiu
 */
export function findATCCode(principioActivo: string): string | null {
  const normalized = principioActivo.toUpperCase().trim();
  
  // Cerca exacta
  const exactMatch = ATC_MAPPINGS.find(
    m => m.principioActivo === normalized
  );
  if (exactMatch) return exactMatch.atcCode;
  
  // Cerca parcial (per si el nom té variacions)
  const partialMatch = ATC_MAPPINGS.find(
    m => normalized.includes(m.principioActivo) || m.principioActivo.includes(normalized)
  );
  if (partialMatch) return partialMatch.atcCode;
  
  return null;
}

/**
 * Obté tots els principis actius que comparteixen el mateix codi ATC
 */
export function getRelatedPrinciples(atcCode: string): string[] {
  return ATC_MAPPINGS
    .filter(m => m.atcCode === atcCode)
    .map(m => m.principioActivo);
}

/**
 * Obté informació completa d'un codi ATC
 */
export function getATCInfo(atcCode: string): ATCMapping | null {
  return ATC_MAPPINGS.find(m => m.atcCode === atcCode) || null;
}

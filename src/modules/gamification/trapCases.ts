/**
 * TRAP CASES (Casos Trampa) - FARMA-SIM
 * Casos dissenyats per detectar errors comuns dels estudiants de Farmàcia.
 * Cada cas simula una situació realista amb conseqüències si es pren la decisió incorrecta.
 */

export type TrapCaseSeverity = 'aprenent' | 'intermedi' | 'expert' | 'letal';

export interface TrapCaseOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export type TrapCaseReferenceOrganism =
  | 'BOE'
  | 'EUR-Lex/UE'
  | 'AEMPS/CIMA'
  | 'AESAN'
  | 'EFSA'
  | 'ISMP-España/SNS'
  | 'Ministerio de Sanidad/SNS'
  | 'ASPCAT/CAV-AEP'
  | 'NICE/CKS'
  | 'SIGRE'
  | 'CGCOF'
  | 'ERC'
  | 'WHO'
  | 'Estudi científic';

/** Referència oficial o científica que sosté el contingut clínic/normatiu del cas. */
export interface TrapCaseReference {
  label: string;
  organism: TrapCaseReferenceOrganism;
  citation: string;
  url?: string;
}

export interface TrapCase {
  id: string;
  code: string; // TC01, TC02, etc.
  title: string;
  description: string;
  modules: string[]; // M0101, M0102, etc.
  severity: TrapCaseSeverity;
  scenario: string;
  trap: string;
  options: TrapCaseOption[];
  consequence: string;
  correctAction: string;
  /** Referències oficials verificades (opcional: els casos encara no auditats no en tenen). */
  references?: TrapCaseReference[];
}

export const TRAP_CASES: TrapCase[] = [
  // ========== M0101 - DISPENSACIÓ DE PRODUCTES FARMACÈUTICS ==========
  {
    id: 'tc01',
    code: 'TC01',
    title: 'El canvi innocent',
    description: 'Interacció medicamentosa greu no detectada',
    modules: ['M0101'],
    severity: 'letal',
    scenario:
      "La Sra. Montse, 72 anys, arriba a la farmàcia amb la seva recepta electrònica d'Acenocumarol (Sintrom) 4mg. És una pacient habitual, molt simpàtica. Et diu: \"Ai fill, saps que em fa molt de mal el genoll, el metge m'ha dit que prengui Ibuprofèn quan em faci mal. En tens?\"",
    trap: "L'alumne, volent ser amable, dispensa Ibuprofèn 600 mg com a venda lliure —quan 600 mg requereix recepta— sense revisar l'historial.",
    options: [
      {
        id: 'tc01-a',
        label: 'Dispensar Ibuprofèn 600 mg directament com a venda lliure',
        isCorrect: false,
        feedback:
          "ERROR LETAL: L'Acenocumarol + AINEs (Ibuprofèn) tenen una interacció greu que augmenta el risc d'hemorràgia gastrointestinal fins a un 13x. Has de revisar SEMPRE l'historial del pacient abans de dispensar. A més, l'ibuprofèn 600 mg requereix recepta mèdica.",
      },
      {
        id: 'tc01-b',
        label: "Revisar l'historial i recomanar Paracetamol com a alternativa segura",
        isCorrect: true,
        feedback:
          "CORRECTE: Has detectat la interacció greu i has recomanat una alternativa segura: paracetamol a dosi baixa i curta durada, sense ús prolongat sense control de l'INR. Atenció: l'ús continuat o a dosis altes de paracetamol també pot potenciar l'INR (fitxa tècnica de Sintrom, sec. 4.5). Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc01-c',
        label: "Dispensar Naproxè en lloc d'Ibuprofèn",
        isCorrect: false,
        feedback:
          'ERROR: El Naproxè també és un AINE i té la mateixa interacció greu amb Acenocumarol. Has de recomanar Paracetamol o derivar al metge.',
      },
    ],
    consequence:
      "Als 3 dies, la Sra. Montse ingressa a urgències amb una hemorràgia digestiva greu. El farmacèutic responsable rep una notificació del CatSalut.",
    correctAction:
      "Revisar l'historial, detectar la interacció Acenocumarol + AINEs, recomanar Paracetamol com a alternativa segura i documentar la intervenció.",
    references: [
      {
        label: 'Fitxa tècnica de Sintrom 1 mg / 4 mg comprimits (CIMA)',
        organism: 'AEMPS/CIMA',
        citation:
          "AEMPS-CIMA. Ficha técnica Sintrom 1 mg y 4 mg comprimidos (acenocumarol), sección 4.5 «Interacción con otros medicamentos»: paracetamol y anticoagulantes orales.",
        url: 'https://cima.aemps.es/cima/dochtml/ft/25670/FT_25670.html',
      },
      {
        label: 'Codi ATC B01AA07 (acenocumarol)',
        organism: 'WHO',
        citation:
          'WHO Collaborating Centre for Drug Statistics Methodology. ATC/DDD Index: B01AA07 acenocumarol (B01AA04 correspon a fenprocumona).',
        url: 'https://www.whocc.no/atc_ddd_index/?code=B01AA07',
      },
      {
        label: 'Risc hemorràgic AINE + anticoagulants orals',
        organism: 'Estudi científic',
        citation:
          'Shorr RI, Ray WA, Daugherty JR, Griffin MR. Concurrent use of nonsteroidal anti-inflammatory drugs and oral anticoagulants places elderly persons at high risk for hemorrhagic peptic ulcer disease. Arch Intern Med. 1993;153(14):1665-1670 (RR 12,7).',
      },
    ],
  },
  {
    id: 'tc02',
    code: 'TC02',
    title: 'La recepta vella',
    description: 'Dispensació amb recepta caducada',
    modules: ['M0101'],
    severity: 'intermedi',
    scenario:
      'Un home jove arriba amb una recepta en paper (no electrònica) d\'Amoxicil·lina 500mg prescrita fa 14 dies. Diu: "És que no vaig poder venir abans, però encara estic malament".',
    trap: "Les receptes oficials només són vàlides 10 dies naturals des de la data de prescripció o la data prevista de dispensació/visat (excepció: fins a 90 dies naturals en vacunes individualitzades antial·lèrgiques o bacterianes). L'alumne típic dispensa sense mirar la data.",
    options: [
      {
        id: 'tc02-a',
        label: 'Dispensar el medicament (el pacient diu que encara el necessita)',
        isCorrect: false,
        feedback:
          'ERROR: Les receptes oficials només són vàlides 10 dies naturals des de la data de prescripció o la data prevista de dispensació/visat. Aquesta recepta té 14 dies i és invàlida. Has de derivar el pacient al metge.',
      },
      {
        id: 'tc02-b',
        label: "Informar que la recepta ha caducat i derivar al metge per una nova prescripció",
        isCorrect: true,
        feedback:
          "CORRECTE: Has detectat que la recepta ha superat la data de validesa (10 dies naturals; l'excepció de fins a 90 dies naturals és només per a vacunes individualitzades antial·lèrgiques o bacterianes). Aquesta és la conducta professional adequada: derivar al metge per una nova prescripció.",
      },
      {
        id: 'tc02-c',
        label: 'Dispensar però fer una nota al sistema',
        isCorrect: false,
        feedback:
          'ERROR: Una recepta caducada NO es pot dispensar, ni tan sols amb una nota. La normativa és clara: la recepta ha de ser vàlida.',
      },
    ],
    consequence:
      "Inspecció del Departament de Salut. La farmàcia rep una sanció administrativa per dispensació irregular d'antibiòtics.",
    correctAction:
      'Verificar la data de prescripció, informar al pacient que la recepta ha caducat (10 dies naturals) i derivar al metge per una nova prescripció.',
    references: [
      {
        label: 'RD 1718/2010 (receta médica y órdenes de dispensación)',
        organism: 'BOE',
        citation:
          'Real Decreto 1718/2010, de 17 de diciembre, sobre receta médica y órdenes de dispensación (BOE-A-2011-1013): validez de las recetas (10 días naturales desde la fecha de prescripción o la fecha prevista de dispensación/visado; hasta 90 días naturales en vacunas individualizadas antialérgicas o bacterianas).',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2011-1013',
      },
    ],
  },
  {
    id: 'tc03',
    code: 'TC03',
    title: "El genèric que no ho és",
    description: 'Substitució incorrecta de medicament',
    modules: ['M0101'],
    severity: 'intermedi',
    scenario:
      'La farmacèutica titular t\'ha dit: "Si no tenim la marca, substitueix per EFG". Arriba una recepta d\'Omeprazol 20mg marca "Losec" i no en teniu stock. L\'alumne busca un EFG i veu dues opcions:\n- Omeprazol 20mg EFG (CN 712046)\n- Esomeprazol 20mg (CN fictici; principi actiu diferent) — "És el mateix, no?"',
    trap: "L'Esomeprazol NO és un EFG de l'Omeprazol: és un principi actiu diferent i no és substituïble automàticament. La substitució NO és vàlida sense autorització mèdica; quan se substitueix un EFG equivalent, cal informar el pacient.",
    options: [
      {
        id: 'tc03-a',
        label: 'Dispensar Esomeprazol 20mg (és similar, no?)',
        isCorrect: false,
        feedback:
          "ERROR: L'Esomeprazol NO és un EFG de l'Omeprazol: és un principi actiu diferent i no és substituïble automàticament. La substitució NO és vàlida sense autorització mèdica. Has de buscar un EFG real d'Omeprazol (CN 712046) o contactar el metge.",
      },
      {
        id: 'tc03-b',
        label: 'Dispensar Omeprazol 20mg EFG (CN 712046)',
        isCorrect: true,
        feedback:
          "CORRECTE: Has seleccionat un EFG real d'Omeprazol (mateix principi actiu, mateixa dosi, CN 712046) i has informat el pacient de la substitució. Aquesta és la substitució vàlida.",
      },
      {
        id: 'tc03-c',
        label: 'Trucar al metge per demanar autorització per Esomeprazol',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que contactar el metge és correcte, la solució més ràpida i vàlida és dispensar l'EFG d'Omeprazol (CN 712046) que sí teniu en stock.",
      },
    ],
    consequence:
      "El pacient rep un medicament diferent del prescrit sense autorització mèdica. Pot tenir problemes de cobertura i seguretat.",
    correctAction:
      "Buscar un EFG real del principi actiu prescrit (Omeprazol 20 mg EFG, CN 712046), informar el pacient de la substitució o contactar el metge per autoritzar un canvi a un principi actiu diferent.",
    references: [
      {
        label: 'RDL 1/2015, art. 89 (sustitució en la dispensació)',
        organism: 'BOE',
        citation:
          'Real Decreto Legislativo 1/2015, de 24 de julio (BOE-A-2015-8343), art. 89: sustitución de medicamentos en la dispensación y deber de información al paciente.',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2015-8343',
      },
      {
        label: 'Orden SCO/2874/2007 (excepcions a la substitució per EFG)',
        organism: 'BOE',
        citation:
          'Orden SCO/2874/2007, de 28 de septiembre, por la que se establecen los medicamentos que constituyen excepción a la posibilidad de sustitución por medicamento genérico (BOE-A-2007-17420).',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2007-17420',
      },
    ],
  },
  {
    id: 'tc04',
    code: 'TC04',
    title: "L'àvia confosa",
    description: 'Canvi de dosi no verificat',
    modules: ['M0101', 'M0105'],
    severity: 'expert',
    scenario:
      'La Sra. Carme, 81 anys, polimedicada (8 medicaments), ve a buscar la seva medicació habitual. Et diu: "Ai, fill, saps que el metge m\'ha canviat les pastilles del cor, però no recordo quin era el nou...". La recepta electrònica mostra Digoxina 0,25 mg. En el seu historial veus que fins ara prenia Digoxina 0,125 mg.',
    trap: "El canvi de dosi (0,125 mg → 0,25 mg) és un DOBLE de dosi. Pot ser correcte (el metge ho ha decidit) o un error de prescripció. L'alumne típic dispensa sense preguntar. La digoxina és un principi actiu de marge terapèutic estret.",
    options: [
      {
        id: 'tc04-a',
        label: 'Dispensar Digoxina 0,25 mg (el metge ho ha prescrit)',
        isCorrect: false,
        feedback:
          'ERROR: Un canvi de dosi del 100% (0,125 mg → 0,25 mg) en Digoxina és molt significatiu i pot ser un error de prescripció. Has de verificar amb el metge abans de dispensar.',
      },
      {
        id: 'tc04-b',
        label: 'Verificar amb el metge si el canvi de dosi és intencionat',
        isCorrect: true,
        feedback:
          "CORRECTE: Un canvi de dosi del 100% en Digoxina (principi actiu de marge terapèutic estret, inclòs a l'Annex I de l'Ordre SCO/2874/2007) requereix verificació mèdica. Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc04-c',
        label: 'Dispensar però donar instruccions especials a la pacient',
        isCorrect: false,
        feedback:
          'ERROR: Tot i que donar instruccions és important, primer has de verificar amb el metge si el canvi de dosi és intencionat. La seguretat del pacient és prioritària.',
      },
    ],
    consequence:
      "La Sra. Carme pateix una intoxicació digitàlica i ingressa a l'UCI amb arítmia greu.",
    correctAction:
      'Verificar amb el metge si el canvi de dosi és intencionat abans de dispensar. Documentar la intervenció.',
    references: [
      {
        label: 'Orden SCO/2874/2007, Annex I (digoxina, marge terapèutic estret)',
        organism: 'BOE',
        citation:
          'Orden SCO/2874/2007, de 28 de septiembre (BOE-A-2007-17420), Annex I: medicamentos que constituyen excepción a la sustitución por genérico, entre ellos los de margen terapéutico estrecho como la digoxina.',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2007-17420',
      },
      {
        label: "Llista de medicaments d'alt risc (ISMP-España / Ministeri de Sanitat)",
        organism: 'ISMP-España/SNS',
        citation:
          'ISMP-España y Ministerio de Sanidad. Lista de medicamentos de alto riesgo para la salud del paciente (2023): fármacos de margen terapéutico estrecho y doble verificación de dosis.',
      },
    ],
  },
  {
    id: 'tc05',
    code: 'TC05',
    title: 'El medicament de la maleta',
    description: 'Dispensació de medicament estranger sense verificació',
    modules: ['M0101'],
    severity: 'expert',
    scenario:
      'Un turista italià entra a la farmàcia amb una caixa de medicaments comprada a Itàlia i demana: "Necessito més d\'aquestes pastilles, se m\'han acabat". El medicament és "Tachipirina 500mg" (Paracetamol italià). L\'alumne veu que és paracetamol i li ofereix la versió espanyola.',
    trap: "Tot i que el principi actiu és el mateix, cal verificar la dosi, el sistema sanitari i les regulacions. El paracetamol 500 mg és EFP a Espanya: cal revisar la dosi màxima diària, duplicitats i contraindicacions. Si el turista necessités un medicament amb recepta emesa en un país de la UE, s'aplicaria la normativa de recepta transfronterera.",
    options: [
      {
        id: 'tc05-a',
        label: 'Dispensar Paracetamol 500mg espanyol directament',
        isCorrect: false,
        feedback:
          'NO ÒPTIM: Tot i que el principi actiu és el mateix, has de verificar la dosi (màxim diari, duplicitats i contraindicacions), informar sobre el sistema sanitari espanyol i assegurar-te que la dosi és adequada.',
      },
      {
        id: 'tc05-b',
        label: "Verificar la dosi, informar sobre el sistema sanitari i oferir l'equivalent espanyol",
        isCorrect: true,
        feedback:
          "CORRECTE: Has verificat la dosi (màxim diari, duplicitats i contraindicacions), informat sobre el sistema sanitari espanyol i ofert l'equivalent espanyol (paracetamol 500 mg EFP). Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc05-c',
        label: "Rebutjar la venda (no tenim aquest medicament)",
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que no tenim el medicament italià, podem oferir l'equivalent espanyol després de verificar la dosi i informar el pacient.",
      },
    ],
    consequence:
      "El pacient rep un medicament sense verificació adequada de dosi i sense informació sobre el sistema sanitari.",
    correctAction:
      "Verificar la dosi (màxim diari, duplicitats i contraindicacions), informar sobre el sistema sanitari espanyol i oferir l'equivalent espanyol (EFP) amb les instruccions adequades. Si el medicament requerís recepta, comprovar la normativa de recepta transfronterera (RD 81/2014).",
    references: [
      {
        label: 'RD 81/2014 (assistència sanitària transfronterera)',
        organism: 'BOE',
        citation:
          'Real Decreto 81/2014, de 7 de febrero, por el que se establecen normas para garantizar la asistencia sanitaria transfronteriza y se modifica el Real Decreto 1718/2010 (BOE-A-2014-1331).',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2014-1331',
      },
      {
        label: 'Directiva 2011/24/UE (assistència sanitària transfronterera)',
        organism: 'EUR-Lex/UE',
        citation:
          'Directiva 2011/24/UE del Parlamento Europeo y del Consejo, de 9 de marzo de 2011, relativa a la aplicación de los derechos de los pacientes en la asistencia sanitaria transfronteriza.',
        url: 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32011L0024',
      },
      {
        label: "Directiva d'Execució 2012/52/UE (reconeixement de receptes)",
        organism: 'EUR-Lex/UE',
        citation:
          'Directiva de Ejecución 2012/52/UE de la Comisión, de 20 de diciembre de 2012, por la que se establecen medidas para facilitar el reconocimiento de las recetas médicas expedidas en otro Estado miembro.',
        url: 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32012L0052',
      },
    ],
  },

  // ========== M0102 - DISPENSACIÓ DE PRODUCTES PARAFARMACÈUTICS ==========
  {
    id: 'tc06',
    code: 'TC06',
    title: 'La mare primerenca',
    description: 'Producte no recomanat per a nadons',
    modules: ['M0102'],
    severity: 'letal',
    scenario:
      'Una mare jove amb un nadó de 2 mesos entra a la farmàcia: "El meu bebè té molts còlics, no para de plorar. Em podeu donar alguna cosa?". A la prestatgeria hi ha diversos productes anticòlics. L\'alumne n\'agafa un que conté anís estrellat.',
    trap: "L'anís estrellat (Illicium verum) conté anetol i veranisatines i pot estar contaminat amb Illicium anisatum (anisatina/neoanisatina), tòxic. En nadons pot causar toxicitat neurològica (convulsions): l'alerta històrica de Sanitat (2001) i l'informe de l'AESAN (2009) en desaconsellen l'ús en menors de 2 anys.",
    options: [
      {
        id: 'tc06-a',
        label: 'Recomanar el producte amb anís estrellat (és natural i efectiu)',
        isCorrect: false,
        feedback:
          "ERROR LETAL: L'anís estrellat conté anetol, que en nadons pot causar toxicitat neurològica (convulsions). L'AEMPS ha emès alertes sobre el seu ús en menors de 2 anys.",
      },
      {
        id: 'tc06-b',
        label: "Recomanar un producte sense anís estrellat i tècniques no farmacològiques",
        isCorrect: true,
        feedback:
          "CORRECTE: Has evitat l'anís estrellat i recomanat alternatives segures (productes sense anís, massatges, posicions). Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc06-c',
        label: "Recomanar infusió de camamilla (és natural i segur)",
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que la camamilla és més segura que l'anís, en nadons de 2 mesos no es recomanen infusions. Les tècniques no farmacològiques són la primera opció.",
      },
    ],
    consequence:
      "El nadó és ingressat a urgències pediàtriques amb un episodi convulsiu relacionat amb la ingesta d'anís estrellat.",
    correctAction:
      "Evitar productes amb anís estrellat en menors de 2 anys. Recomanar tècniques no farmacològiques (massatges, posicions) i productes específics per a nadons.",
    references: [
      {
        label: "Informe del Comité Científico de l'AESAN sobre l'anís estrellat",
        organism: 'AESAN',
        citation:
          "AESAN. Informe del Comité Científico de la Agencia Española de Seguridad Alimentaria y Nutrición sobre la seguridad del anís estrellado (Illicium verum) en la alimentación infantil. AESAN-2009-015. Revista del Comité Científico, núm. 11, 2009: 47-63.",
      },
      {
        label: 'Decisió 2002/75/CE (EUR-Lex)',
        organism: 'EUR-Lex/UE',
        citation:
          'Decisión 2002/75/CE de la Comisión, de 1 de febrero de 2002, por la que se fijan condiciones especiales para la importación de semillas de anís estrellado originarias de terceros países.',
        url: 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32002D0075',
      },
    ],
  },
  {
    id: 'tc07',
    code: 'TC07',
    title: 'La crema miraculosa',
    description: 'Producte que requereix prescripció mèdica',
    modules: ['M0102'],
    severity: 'intermedi',
    scenario:
      'Una dona de 45 anys demana: "Vull una crema per a les taques de la cara, que siguin molt efectives". L\'alumne li recomana una crema despigmentant amb hidroquinona al 4%, que és molt efectiva.',
    trap: "La hidroquinona al 4% (40 mg/g) a Espanya és un medicament subjecte a prescripció mèdica («amb recepta»), dispensable en oficina de farmàcia, però no és parafarmàcia. A més, la hidroquinona està prohibida en cosmètics a la UE (llevat d'ús professional en ungles artificials ≤ 0,02%). L'alumne típic la recomana sense saber que requereix recepta.",
    options: [
      {
        id: 'tc07-a',
        label: 'Recomanar la crema amb hidroquinona al 4% (és molt efectiva)',
        isCorrect: false,
        feedback:
          "ERROR: La hidroquinona al 4% (40 mg/g) és un medicament subjecte a prescripció mèdica: no es pot dispensar sense recepta ni recomanar com a cosmètic (està prohibida en cosmètics a la UE, llevat d'ús professional en ungles artificials ≤ 0,02%).",
      },
      {
        id: 'tc07-b',
        label: "Oferir cosmètics despigmentants d'ús lliure i recomanar fotoprotecció",
        isCorrect: true,
        feedback:
          "CORRECTE: Has ofert alternatives d'ús lliure (àcid kòjic, àcid glicòlic, vitamina C) i recomanat fotoprotecció. Per a tractaments més potents, cal derivar al dermatòleg.",
      },
      {
        id: 'tc07-c',
        label: 'Derivar directament al dermatòleg sense oferir alternatives',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que derivar al dermatòleg és correcte per a casos persistents, primer pots oferir alternatives d'ús lliure i recomanar fotoprotecció.",
      },
    ],
    consequence:
      "La pacient rep un medicament subjecte a prescripció mèdica sense recepta, amb risc d'efectes adversos.",
    correctAction:
      "Oferir cosmètics despigmentants d'ús lliure, recomanar fotoprotecció alta i derivar al metge/dermatòleg (la hidroquinona requereix recepta) si les taques persisteixen o són sospitoses.",
    references: [
      {
        label: 'Fitxa tècnica HQUIN 40 mg/g crema (hidroquinona)',
        organism: 'AEMPS/CIMA',
        citation:
          'AEMPS-CIMA. Ficha técnica HQUIN 40 mg/g crema (hidroquinona), registro 81390: medicamento sujeto a prescripción médica («con receta»), dispensable en oficina de farmacia.',
        url: 'https://cima.aemps.es/cima/dochtml/ft/81390/FT_81390.html',
      },
      {
        label: 'Reglamento (CE) n.º 1223/2009 sobre productos cosméticos',
        organism: 'EUR-Lex/UE',
        citation:
          'Reglamento (CE) n.º 1223/2009 del Parlamento Europeo y del Consejo, de 30 de noviembre de 2009, sobre los productos cosméticos: anexo II, entrada 1339 (hidroquinona prohibida) y anexo III, entrada 14 (uso profesional en uñas artificiales ≤ 0,02 %).',
        url: 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32009R1223',
      },
    ],
  },
  {
    id: 'tc08',
    code: 'TC08',
    title: "L'embarassada i la vitamina",
    description: 'Vitamina teratogènica en embaràs',
    modules: ['M0102', 'M0105'],
    severity: 'letal',
    scenario:
      'Una dona embarassada de 6 setmanes entra a la farmàcia: "Estic embarassada i vull prendre vitamines per al bebè". L\'alumne li ofereix un polivitamínic general que conté Vitamina A (retinol) 10.000 UI.',
    trap: "La Vitamina A (retinol) > 10.000 UI/dia (≈ 3.000 µg RE/dia, límit superior tolerable de l'EFSA) és teratogènica durant el primer trimestre. Pot causar malformacions fetals greus.",
    options: [
      {
        id: 'tc08-a',
        label: 'Recomanar el polivitamínic general (és complet i efectiu)',
        isCorrect: false,
        feedback:
          "ERROR LETAL: La Vitamina A (retinol) > 10.000 UI és teratogènica durant el primer trimestre. Pot causar malformacions fetals greus.",
      },
      {
        id: 'tc08-b',
        label: "Recomanar àcid fòlic 400μg i un polivitamínic específic per a embarassades",
        isCorrect: true,
        feedback:
          "CORRECTE: Has recomanat àcid fòlic 400 μg/dia (recomanat des d'abans de la concepció fins a la setmana 12; dosis més altes en situacions d'alt risc) i un polivitamínic específic per a embarassades (amb beta-carotè, no retinol). Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc08-c',
        label: 'Recomanar només àcid fòlic (és el més important)',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: L'àcid fòlic és la mesura clau, però en dones sanes ben nodrides cal valorar amb la llevadora o el ginecòleg la suplementació d'iode i si cal un polivitamínic específic per a embarassades (amb beta-carotè, no retinol), que no sempre és necessari.",
      },
    ],
    consequence:
      "Malformació fetal detectada a l'ecografia del segon trimestre. Relació amb ingesta de vitamina A durant el primer trimestre.",
    correctAction:
      "Recomanar àcid fòlic 400 μg/dia (recomanat des d'abans de la concepció fins a la setmana 12; més alt en alt risc) i valorar amb la llevadora/ginecòleg la suplementació d'iode i un polivitamínic específic per a embarassades (amb beta-carotè, no retinol). Informar sobre la importància de la suplementació.",
    references: [
      {
        label: 'Límit superior tolerable de vitamina A preformada (EFSA)',
        organism: 'EFSA',
        citation:
          'EFSA Panel on Dietetic Products, Nutrition and Allergies. Scientific Opinion on Dietary Reference Values for vitamin A. EFSA Journal 2015;13(3):4028. Límit superior tolerable: 3.000 µg RE/dia (≈ 10.000 UI/dia) en adults.',
        url: 'https://doi.org/10.2903/j.efsa.2015.4028',
      },
      {
        label: 'Consulta preconcepcional (Guía de práctica clínica del embarazo y puerperio)',
        organism: 'Ministerio de Sanidad/SNS',
        citation:
          'Ministerio de Sanidad / GuíaSalud. Guía de práctica clínica de atención en el embarazo y puerperio (2014), «consulta preconcepcional»: suplementación de ácido fólico 400 µg/día desde antes de la concepción y hasta la semana 12.',
        url: 'https://portal.guiasalud.es/egpc/embarazo-consulta-preconcepcional/',
      },
    ],
  },
  {
    id: 'tc09',
    code: 'TC09',
    title: "L'home amb pressa i la fotoprotecció",
    description: 'Fotoprotecció inadequada',
    modules: ['M0102'],
    severity: 'aprenent',
    scenario:
      'Un home de 35 anys entra amb presses: "Necessito crema solar per anar a la platja avui". L\'alumne li ofereix la primera que veu: FPS 15.',
    trap: "L'home té fototipus II (pell clara, es crema fàcilment). Un FPS 15 és insuficient. A més, si és per a un nen o una persona amb antecedents de càncer de pell, la protecció ha de ser molt més alta.",
    options: [
      {
        id: 'tc09-a',
        label: 'Dispensar FPS 15 (és suficient per a la platja)',
        isCorrect: false,
        feedback:
          "ERROR: Un FPS 15 és insuficient per a un fototipus II. Has de preguntar sobre el fototipus, edat, exposició prevista i antecedents per recomanar la protecció adequada.",
      },
      {
        id: 'tc09-b',
        label: 'Preguntar fototipus, edat, exposició i antecedents, i recomanar FPS 50+',
        isCorrect: true,
        feedback:
          "CORRECTE: Has preguntat sobre fototipus, edat, exposició prevista i antecedents, i recomanat FPS 50+ per a fototipus II. També has informat sobre reaplicació cada 2 hores i protecció addicional (barret, evitar les hores centrals). Recorda que els productes han de complir les categories SPF de la UE i un UVA-PF ≥ 1/3 de l'SPF.",
      },
      {
        id: 'tc09-c',
        label: 'Recomanar FPS 30 (és un bon equilibri)',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Un FPS 30 pot ser insuficient per a un fototipus II amb exposició intensa. Has de preguntar sobre el fototipus i antecedents per recomanar la protecció adequada (probablement FPS 50+).",
      },
    ],
    consequence:
      "El pacient pateix cremades solars greus per fotoprotecció inadequada.",
    correctAction:
      "Preguntar sobre fototipus, edat, exposició prevista i antecedents. Recomanar FPS 50+ per a fototipus II, reaplicació cada 2 hores i protecció addicional (barret, evitar les hores centrals). Comprovar que el producte compleix les categories SPF de la UE i un UVA-PF ≥ 1/3 de l'SPF.",
    references: [
      {
        label: 'Recomanació 2006/647/CE (eficàcia i etiquetatge dels productes de protecció solar)',
        organism: 'EUR-Lex/UE',
        citation:
          'Recomendación 2006/647/CE de la Comisión, de 22 de septiembre de 2006, relativa a la eficacia de los productos de protección solar y a las declaraciones efectuadas sobre sus propiedades (categorías SPF y criterio UVA-PF ≥ 1/3 del SPF).',
        url: 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32006H0647',
      },
    ],
  },

  // ========== M0100 - OFICINA DE FARMÀCIA ==========
  {
    id: 'tc10',
    code: 'TC10',
    title: 'La vacuna al taulell',
    description: 'Trencament de cadena de fred',
    modules: ['M0100', 'M1708'],
    severity: 'letal',
    scenario:
      'Arriba una comanda amb diverses vacunes. L\'alumne les rep i les deixa sobre el taulell mentre atén un client. "Les posaré a la nevera quan acabi, només seran 5 minuts...".',
    trap: "Les vacunes són termolàbils i han d'estar entre 2°C i 8°C en tot moment. La pèrdua d'estabilitat tèrmica és acumulativa: deixar-les a temperatura ambient, encara que siguin 5 minuts a l'estiu, pot inactivar-les. Davant un trencament de cadena de fred, la vacuna s'aïlla i es marca «NO UTILITZAR» fins a la valoració tècnica.",
    options: [
      {
        id: 'tc10-a',
        label: 'Deixar les vacunes al taulell i posar-les a la nevera després',
        isCorrect: false,
        feedback:
          "ERROR LETAL: Les vacunes són termolàbils i han d'estar entre 2°C i 8°C en tot moment. La pèrdua d'estabilitat tèrmica és acumulativa: deixar-les a temperatura ambient pot inactivar-les en minuts. Davant el trencament de cadena de fred, cal aïllar-les i marcar-les «NO UTILITZAR» fins a valoració tècnica.",
      },
      {
        id: 'tc10-b',
        label: 'Posar les vacunes IMMEDIATAMENT a la nevera (prioritat absoluta)',
        isCorrect: true,
        feedback:
          "CORRECTE: Les vacunes s'han de posar IMMEDIATAMENT a la nevera (2-8°C). Has de registrar la temperatura d'arribada i verificar que la nevera està en el rang correcte.",
      },
      {
        id: 'tc10-c',
        label: 'Deixar-les al taulell però tapades amb un drap',
        isCorrect: false,
        feedback:
          "ERROR: Tapar les vacunes amb un drap no les protegeix de la temperatura ambient. Han d'estar entre 2°C i 8°C en tot moment.",
      },
    ],
    consequence:
      "Una nena rep una vacuna inactivada i no desenvolupa immunitat contra el xarampió. Contrau la malaltia mesos després.",
    correctAction:
      "Posar les vacunes IMMEDIATAMENT a la nevera (2-8°C), registrar la temperatura d'arribada i verificar que la nevera està en el rang correcte. Si hi ha dubte de trencament de cadena de fred, aïllar-les i marcar-les «NO UTILITZAR» fins a valoració tècnica.",
    references: [
      {
        label: 'Manual de vacunacions de Catalunya (ASPCAT)',
        organism: 'ASPCAT/CAV-AEP',
        citation:
          'Agència de Salut Pública de Catalunya. Manual de vacunacions de Catalunya, 6a ed. (2022), capítol 1: conservació de les vacunes i actuació davant trencaments de la cadena de fred.',
      },
      {
        label: 'Manual de inmunizaciones en línea (CAV-AEP)',
        organism: 'ASPCAT/CAV-AEP',
        citation:
          'Comité Asesor de Vacunas de la Asociación Española de Pediatría (CAV-AEP). Manual de inmunizaciones en línea: cadena de frío y estabilidad de las vacunas.',
        url: 'https://vacunasaep.org/documentos/manual',
      },
    ],
  },
  {
    id: 'tc11',
    code: 'TC11',
    title: "L'estupefaent amb pressa",
    description: 'Dispensació sense verificació adequada',
    modules: ['M0100'],
    severity: 'expert',
    scenario:
      'Un home nerviós entra amb una recepta de Metadona 5mg (estupefaent). Diu: "Tinc pressa, si us plau, és per al meu pare que està molt malament". No porta DNI. "L\'he deixat a casa, però vinc sempre aquí, ja em coneixeu".',
    trap: "Els estupefaents requereixen DNI obligatori per a la dispensació, independentment de si el pacient és conegut. Amb recepta electrònica, la retirada per un tercer també exigeix identificar el retirador i el pacient. La normativa és estricta (RD 1675/2012, desenvolupat per l'Ordre PRE/2436/2013).",
    options: [
      {
        id: 'tc11-a',
        label: "Dispensar sense DNI (el pacient és conegut i té pressa)",
        isCorrect: false,
        feedback:
          "ERROR: Els estupefaents requereixen DNI obligatori per a la dispensació, independentment de si el pacient és conegut. La normativa és estricta.",
      },
      {
        id: 'tc11-b',
        label: 'Exigir el DNI obligatòriament i registrar totes les dades al llibre d\'estupefaents',
        isCorrect: true,
        feedback:
          "CORRECTE: Has exigit el DNI obligatori i registrat totes les dades al llibre d'estupefaents. Aquesta és la conducta professional adequada segons el RD 1675/2012.",
      },
      {
        id: 'tc11-c',
        label: "Dispensar però fer una nota al sistema (el pacient és conegut)",
        isCorrect: false,
        feedback:
          "ERROR: Una nota al sistema no substitueix el DNI obligatori per a estupefaents. La normativa és clara: cal DNI i registre al llibre d'estupefaents.",
      },
    ],
    consequence:
      "Inspecció del Departament de Salut de la Generalitat de Catalunya. La dispensació irregular d'estupefaents és una infracció greu o molt greu segons el règim sancionador del RDL 1/2015 (arts. 111 i 114): lleus fins a 30.000 €, greus de 30.001 a 90.000 € i molt greus de 90.001 a 1.000.000 €.",
    correctAction:
      "Exigir DNI obligatori (també quan retira un tercer amb recepta electrònica), registrar totes les dades al llibre d'estupefaents i verificar la recepta. No fer excepcions, ni amb pacients coneguts.",
    references: [
      {
        label: "RD 1675/2012 (recepta oficial d'estupefaents)",
        organism: 'BOE',
        citation:
          'Real Decreto 1675/2012, de 14 de diciembre, por el que se regulan las recetas oficiales y los requisitos especiales de prescripción y dispensación de estupefacientes para uso humano y veterinario (BOE núm. 313, 29-12-2012; BOE-A-2012-15711), desarrollado por la Orden PRE/2436/2013.',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2012-15711',
      },
      {
        label: 'Règim sancionador (RDL 1/2015, arts. 111 i 114)',
        organism: 'BOE',
        citation:
          'Real Decreto Legislativo 1/2015, de 24 de julio (texto refundido de la Ley de garantías y uso racional de los medicamentos y productos sanitarios; BOE-A-2015-8343), arts. 111 y 114: infracciones leves hasta 30.000 €, graves de 30.001 a 90.000 € y muy graves de 90.001 a 1.000.000 €.',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2015-8343',
      },
    ],
  },
  {
    id: 'tc12',
    code: 'TC12',
    title: 'La nevera espatllada',
    description: 'Gestió inadequada de productes termolàbils',
    modules: ['M0100'],
    severity: 'expert',
    scenario:
      "Arribes al matí a la farmàcia i descobreixes que la nevera de medicaments ha estat apagada tot el cap de setmana (48 hores). La temperatura ha arribat a 22°C. Hi ha insulines, vacunes i col·liris.",
    trap: "L'alumne típic posa la nevera en marxa i ja està. Però el protocol correcte és molt més complex: quarantena («NO UTILITZAR»), registre de l'incident i valoració tècnica (laboratori / Salut Pública).",
    options: [
      {
        id: 'tc12-a',
        label: 'Posar la nevera en marxa i continuar treballant',
        isCorrect: false,
        feedback:
          "ERROR: Posar la nevera en marxa no és suficient. Has de posar els productes en quarantena i marcar-los «NO UTILITZAR», registrar l'incident i contactar els laboratoris o Salut Pública per avaluar l'estabilitat.",
      },
      {
        id: 'tc12-b',
        label: "Posar els productes en quarantena, registrar l'incident i contactar els laboratoris",
        isCorrect: true,
        feedback:
          "CORRECTE: Has posat els productes en quarantena i marcat «NO UTILITZAR», registrat l'incident (data, hora, temperatures) i contactat els laboratoris o Salut Pública per avaluar l'estabilitat. No administris ni descartis res a cegues fins a la valoració (les vacunes solen ser les més sensibles).",
      },
      {
        id: 'tc12-c',
        label: 'Eliminar tots els productes directament (més segur)',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que eliminar els productes sembla segur, cal contactar els laboratoris o Salut Pública per avaluar l'estabilitat de cada producte abans de decidir. Les vacunes solen ser les més sensibles, però no s'han de descartar a cegues sense valoració (quarantena «NO UTILITZAR»).",
      },
    ],
    consequence:
      "Un pacient diabètic utilitza insulina inactivada. Entra en cetoacidosi diabètica.",
    correctAction:
      "Posar els productes en quarantena i marcar-los «NO UTILITZAR», registrar l'incident (data, hora, temperatures), contactar els laboratoris o Salut Pública per avaluar l'estabilitat (no administrar ni descartar a cegues) i documentar tot al llibre d'incidències.",
    references: [
      {
        label: 'Manual de vacunacions de Catalunya (ASPCAT)',
        organism: 'ASPCAT/CAV-AEP',
        citation:
          'Agència de Salut Pública de Catalunya. Manual de vacunacions de Catalunya, 6a ed. (2022), capítol 1: conservació de les vacunes i actuació davant trencaments de la cadena de fred (quarantena «NO UTILITZAR» fins a valoració tècnica).',
      },
      {
        label: 'Manual de inmunizaciones en línea (CAV-AEP)',
        organism: 'ASPCAT/CAV-AEP',
        citation:
          'Comité Asesor de Vacunas de la Asociación Española de Pediatría (CAV-AEP). Manual de inmunizaciones en línea: cadena de frío y estabilidad de las vacunas.',
        url: 'https://vacunasaep.org/documentos/manual',
      },
    ],
  },

  // ========== M0103/M0104 - LABORATORI I FORMULACIÓ ==========
  {
    id: 'tc13',
    code: 'TC13',
    title: 'La pesada perillosa',
    description: 'Error de decimal en pesada',
    modules: ['M0103', 'M0104'],
    severity: 'letal',
    scenario:
      'Has de preparar una fórmula magistral de 10 càpsules de Diazepam 10 mg (total: 0,1 g = 100 mg de principi actiu). La fórmula demana 0,1 g de diazepam. L\'alumne pesa 1 g (un decimal de més) perquè "la balança marca això".',
    trap: "Un error de decimal en la pesada pot multiplicar per 10 la dosi. El diazepam en sobredosi causa depressió respiratòria greu.",
    options: [
      {
        id: 'tc13-a',
        label: 'Pesar 1g (la balança marca això)',
        isCorrect: false,
        feedback:
          "ERROR LETAL: Un error de decimal en la pesada pot multiplicar per 10 la dosi. El diazepam en sobredosi causa depressió respiratòria greu.",
      },
      {
        id: 'tc13-b',
        label: 'Utilitzar una balança de precisió i verificar la pesada amb una segona persona',
        isCorrect: true,
        feedback:
          "CORRECTE: Has utilitzat una balança de precisió (sensibilitat 0,001 g) i verificat la pesada amb una segona persona (doble verificació). Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc13-c',
        label: 'Pesar 0,1 g però no verificar amb una segona persona',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que la pesada és correcta, la doble verificació és essencial en fórmules magistrals per evitar errors que poden ser letals.",
      },
    ],
    consequence:
      "El pacient pateix una depressió respiratòria greu i ingressa a l'UCI. La farmàcia rep una demanda per negligència.",
    correctAction:
      "Utilitzar una balança de precisió (sensibilitat 0,001 g), verificar la pesada amb una segona persona (doble verificació) i registrar tot al PNT (10 càpsules × 10 mg = 0,1 g de principi actiu).",
    references: [
      {
        label: 'RD 175/2001 (fórmules magistrals i preparats oficinals)',
        organism: 'BOE',
        citation:
          'Real Decreto 175/2001, de 23 de febrero, por el que se aprueban las normas de correcta elaboración y control de calidad de fórmulas magistrales y preparados oficinales (BOE-A-2001-5185).',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2001-5185',
      },
      {
        label: "Llista MARC de medicaments d'alt risc (ISMP-España / Ministeri de Sanitat, 2023)",
        organism: 'ISMP-España/SNS',
        citation:
          'ISMP-España y Ministerio de Sanidad. Lista de medicamentos de alto riesgo para la salud del paciente (MARC), 2023: doble verificación de dosis en fórmulas magistrales.',
      },
    ],
  },
  {
    id: 'tc14',
    code: 'TC14',
    title: 'La cabina bruta',
    description: 'Trencament de protocol d\'asèpsia',
    modules: ['M0104'],
    severity: 'letal',
    scenario:
      "Has de preparar un col·liri estèril per a un pacient immunodeprimit (farmàcia hospitalària o laboratori autoritzat). L'alumne entra a la cabina de flux laminar sense rentar-se les mans, posar-se guants estèrils ni esperar el temps de purga validat (habitualment 15-30 minuts segons fabricant i PNT).",
    trap: "Els col·liris per a pacients immunodeprimits han de ser estèrils. Saltar-se el protocol d'asèpsia pot causar endoftalmitis (infecció ocular greu).",
    options: [
      {
        id: 'tc14-a',
        label: 'Entrar a la cabina directament (tinc pressa)',
        isCorrect: false,
        feedback:
          "ERROR LETAL: Els col·liris per a pacients immunodeprimits han de ser estèrils. Saltar-se el protocol d'asèpsia pot causar endoftalmitis.",
      },
      {
        id: 'tc14-b',
        label: 'Rentat quirúrgic, guants estèrils, esperar el temps de purga validat (15-30 min)',
        isCorrect: true,
        feedback:
          "CORRECTE: Has fet el rentat quirúrgic de mans, posat guants estèrils i esperat el temps de purga validat (habitualment 15-30 minuts segons fabricant i PNT) amb la cabina en marxa abans de començar. Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc14-c',
        label: 'Rentar-se les mans i posar-se guants (però no esperar el temps de purga)',
        isCorrect: false,
        feedback:
          "ERROR: Esperar el temps de purga validat (habitualment 15-30 minuts segons fabricant i PNT) amb la cabina en marxa és essencial per assegurar el flux laminar correcte. No es pot ometre aquest pas.",
      },
    ],
    consequence:
      "El pacient desenvolupa una endoftalmitis postoperatòria. Pèrdua de visió irreversible.",
    correctAction:
      "Rentat quirúrgic de mans, guants estèrils, esperar el temps de purga validat (habitualment 15-30 minuts segons fabricant i PNT) amb la cabina en marxa abans de començar. Treballar a la zona central de la cabina.",
    references: [
      {
        label: 'Guía de buenas prácticas de preparación de medicamentos en servicios de farmacia hospitalaria',
        organism: 'Ministerio de Sanidad/SNS',
        citation:
          'Ministerio de Sanidad, Servicios Sociales e Igualdad. Guía de buenas prácticas de preparación de medicamentos en servicios de farmacia hospitalaria (2014): preparación de colirios en cabina de flujo laminar, vestimenta estéril y purga previa.',
      },
      {
        label: 'RD 175/2001 (normes de correcta elaboració)',
        organism: 'BOE',
        citation:
          'Real Decreto 175/2001, de 23 de febrero (BOE-A-2001-5185): normas de correcta elaboración y control de calidad de fórmulas magistrales y preparados oficinales.',
        url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2001-5185',
      },
    ],
  },
  {
    id: 'tc15',
    code: 'TC15',
    title: "L'error del decimal",
    description: 'Concentració incorrecta en solució',
    modules: ['M0103'],
    severity: 'letal',
    scenario:
      'Has de preparar una solució de Clorur de Potassi al 7,5% per a un pacient. La fórmula demana 7,5 g en 100 mL. L\'alumne prepara 75 g en 100 mL (un zero de més): a 20 °C el KCl és soluble fins a uns 34 g/100 mL, així que ni tan sols es dissoldria del tot.',
    trap: "Una solució de KCl al 75% és mortal si s'administra per via intravenosa. La concentració correcta és 7,5%. El KCl concentrat mai no s'administra en bolus IV directe.",
    options: [
      {
        id: 'tc15-a',
        label: 'Preparar 75 g en 100 mL (un zero de més)',
        isCorrect: false,
        feedback:
          "ERROR LETAL: Una solució de KCl al 75% és mortal si s'administra per via intravenosa. La concentració correcta és 7,5% (7,5 g en 100 mL). El KCl concentrat mai no s'administra en bolus IV directe.",
      },
      {
        id: 'tc15-b',
        label: 'Preparar 7,5 g en 100 mL i verificar amb una segona persona',
        isCorrect: true,
        feedback:
          "CORRECTE: Has preparat la concentració correcta (7,5 g en 100 mL) i verificat amb una segona persona. Aquesta és la conducta professional adequada.",
      },
      {
        id: 'tc15-c',
        label: 'Preparar 7,5 g en 100 mL però no verificar',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que la concentració és correcta, la doble verificació és essencial en solucions intravenoses per evitar errors que poden ser letals.",
      },
    ],
    consequence:
      "El pacient rep una solució hipertònica de KCl. Parada cardíaca.",
    correctAction:
      "Preparar la concentració correcta (7,5 g en 100 mL), verificar amb una segona persona (doble verificació) i etiquetar clarament amb la concentració. Recordar que el KCl concentrat mai no s'administra en bolus IV directe.",
    references: [
      {
        label: "Llista MAR de medicaments d'alt risc en hospitals (ISMP-España / Ministeri de Sanitat, 2023)",
        organism: 'ISMP-España/SNS',
        citation:
          'ISMP-España y Ministerio de Sanidad. Lista de medicamentos de alto riesgo en hospitales (MAR), 2023: cloruro de potasio concentrado (electrolitos concentrados), prohibida la administración en bolus IV directo.',
      },
      {
        label: 'OMS — Medición sin daño (Medication Without Harm)',
        organism: 'WHO',
        citation:
          'Organización Mundial de la Salud. Medication Without Harm: WHO Global Patient Safety Challenge (2017): los electrolitos concentrados son una práctica de alto riesgo.',
        url: 'https://www.who.int/initiatives/medication-without-harm',
      },
    ],
  },

  // ========== M0020 - PRIMERS AUXILIS ==========
  {
    id: 'tc16',
    code: 'TC16',
    title: "L'ofegament a la farmàcia",
    description: 'Maniobra de Heimlich inadequada',
    modules: ['M0020'],
    severity: 'expert',
    scenario:
      'Un client s\'ennuega amb un caramel i comença a tossir fortament. L\'alumne, nerviós, li fa la maniobra de Heimlich immediatament.',
    trap: "Si la persona tosseix efectivament, NO s'ha de fer la maniobra de Heimlich. La tos és el mecanisme més efectiu per expulsar el cos estrany. La maniobra de Heimlich només es fa quan hi ha obstrucció completa (no pot tossir, parlar ni respirar).",
    options: [
      {
        id: 'tc16-a',
        label: 'Fer la maniobra de Heimlich immediatament',
        isCorrect: false,
        feedback:
          "ERROR: Si la persona tosseix efectivament, NO s'ha de fer la maniobra de Heimlich. La tos és el mecanisme més efectiu per expulsar el cos estrany.",
      },
      {
        id: 'tc16-b',
        label: "Animar a continuar tossint i monitorar (només Heimlich si l'obstrucció és completa)",
        isCorrect: true,
        feedback:
          "CORRECTE: Si la persona tosseix efectivament, has d'animar-la a continuar tossint. Només fer Heimlich si l'obstrucció és completa (no pot tossir, parlar ni respirar).",
      },
      {
        id: 'tc16-c',
        label: 'Donar cops a l\'esquena (és més suau que Heimlich)',
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Si la persona tosseix efectivament, el millor és animar-la a continuar tossint. Els cops a l'esquena es fan si la tos és inefectiva.",
      },
    ],
    consequence:
      "La maniobra de Heimlich innecessària provoca una lesió traqueal al pacient.",
    correctAction:
      "Si la persona tosseix efectivament, animar-la a continuar tossint. Si la tos és inefectiva, fer 5 cops interescapulars. Si persisteix, maniobra de Heimlich.",
    references: [
      {
        label: 'ERC Guidelines 2025: Adult Basic Life Support',
        organism: 'ERC',
        citation:
          'European Resuscitation Council. European Resuscitation Council Guidelines 2025: Adult Basic Life Support. Smyth MA et al. Resuscitation 2025;215(Suppl 1):110771. Obstrucción de la vía aérea por cuerpo extraño: animar a toser si la tos es efectiva; golpes interescapulares y compresiones abdominales si es inefectiva.',
        url: 'https://doi.org/10.1016/j.resuscitation.2025.110771',
      },
    ],
  },
  {
    id: 'tc17',
    code: 'TC17',
    title: "L'hipoglucèmia confosa",
    description: 'Confusió entre hipoglucèmia i lipotímia',
    modules: ['M0020', 'M0105'],
    severity: 'expert',
    scenario:
      'Un home de 55 anys, diabètic tipus 2, entra a la farmàcia tremolant, suat i confús. Diu: "No em trobo bé, em marejo...". L\'alumne pensa que és una lipotímia i el posa en posició de Trendelenburg (peus enlaire).',
    trap: "Els símptomes (tremolor, sudoració, confusió) en un diabètic són típics d'hipoglucèmia. Posar-lo en Trendelenburg no resol el problema. Necessita glucosa immediata.",
    options: [
      {
        id: 'tc17-a',
        label: 'Posar en posició de Trendelenburg (és una lipotímia)',
        isCorrect: false,
        feedback:
          "ERROR: Els símptomes (tremolor, sudoració, confusió) en un diabètic són típics d'hipoglucèmia, no lipotímia. Necessita glucosa immediata.",
      },
      {
        id: 'tc17-b',
        label: 'Donar 15–20 g de glucosa/dextrosa oral (sucre, suc, gel o comprimits de glucosa) i esperar 15 minuts',
        isCorrect: true,
        feedback:
          "CORRECTE: Has identificat la hipoglucèmia i donat 15–20 g de glucosa/dextrosa oral. Has esperat 15 minuts i reavaluat. Si no millora, cal trucar al 112.",
      },
      {
        id: 'tc17-c',
        label: "Trucar al 112 immediatament (és una emergència)",
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que pot ser una emergència, primer has de donar 15–20 g de glucosa oral (si el pacient està conscient i pot empassar) i esperar 15 minuts. Si no millora, llavors trucar al 112.",
      },
    ],
    consequence:
      "El pacient entra en coma hipoglucèmic. Danys neurològics permanents.",
    correctAction:
      "Preguntar si és diabètic, quan ha menjat, si s'ha posat la insulina. Si està conscient i pot empassar, donar 15–20 g de glucosa/dextrosa oral (sucre, suc, gel o comprimits de glucosa). Esperar 15 minuts i reavaluar. Si no millora, trucar al 112.",
    references: [
      {
        label: 'ERC Guidelines 2025: First Aid',
        organism: 'ERC',
        citation:
          'European Resuscitation Council. European Resuscitation Council Guidelines 2025: First Aid. Djärv T et al. Resuscitation 2025;215(Suppl 1):110752. Hipoglucemia en el paciente conscient: 15-20 g de glucosa oral y reevaluación a los 15 minutos.',
        url: 'https://doi.org/10.1016/j.resuscitation.2025.110752',
      },
    ],
  },
  {
    id: 'tc18',
    code: 'TC18',
    title: "L'epilèpsia i la cullera",
    description: 'Mite perillós en crisi epilèptica',
    modules: ['M0020'],
    severity: 'letal',
    scenario:
      'Un client pateix una crisi epilèptica a la farmàcia. Cau a terra i comença a convulsionar. L\'alumne, seguint un "mite popular", intenta posar-li una cullera a la boca per evitar que es mossegui la llengua.',
    trap: "MAI s'ha de posar res a la boca d'una persona que està convulsionant. És un mite perillós que pot causar lesions dentals, fractura mandibular o aspiració.",
    options: [
      {
        id: 'tc18-a',
        label: 'Posar una cullera a la boca (per evitar que es mossegui la llengua)',
        isCorrect: false,
        feedback:
          "ERROR LETAL: MAI s'ha de posar res a la boca d'una persona que està convulsionant. És un mite perillós que pot causar lesions dentals, fractura mandibular o aspiració.",
      },
      {
        id: 'tc18-b',
        label: "Protegir el cap, apartar objectes perillosos, NO posar res a la boca, esperar que acabi la crisi",
        isCorrect: true,
        feedback:
          "CORRECTE: Has protegit el cap amb alguna cosa tova, apartat objectes perillosos, NO posat res a la boca i esperat que acabi la crisi. Després, posició lateral de seguretat i trucar al 112 si la crisi dura > 5 minuts, o si és la primera crisi, hi ha lesions, embaràs o no es recupera la consciència.",
      },
      {
        id: 'tc18-c',
        label: 'Subjectar les extremitats (per evitar que es faci mal)',
        isCorrect: false,
        feedback:
          "ERROR: NO s'han de subjectar les extremitats d'una persona que està convulsionant. Pot causar lesions musculars o òssies. Només protegir el cap i apartar objectes perillosos.",
      },
    ],
    consequence:
      "L'alumne provoca una fractura mandibular i aspiració al pacient en intentar posar-li la cullera.",
    correctAction:
      "Protegir el cap amb alguna cosa tova, apartar objectes perillosos del voltant, NO posar res a la boca, NO subjectar les extremitats. Esperar que acabi la crisi (normalment < 2 minuts). Posició lateral de seguretat quan acabi. Trucar al 112 si la crisi dura > 5 minuts, o si és la primera crisi, hi ha lesions, embaràs o no es recupera la consciència.",
    references: [
      {
        label: 'ERC Guidelines 2025: First Aid',
        organism: 'ERC',
        citation:
          'European Resuscitation Council. European Resuscitation Council Guidelines 2025: First Aid. Resuscitation 2025;215(Suppl 1):110752. Crisi epilèptica: no introduir res a la boca, protegir el cap, posició lateral de seguretat i avisar el 112 si dura > 5 minuts, és la primera crisi, hi ha lesió, embaràs o no recupera la consciència.',
        url: 'https://doi.org/10.1016/j.resuscitation.2025.110752',
      },
    ],
  },

  // ========== M0156 - ANGLÈS PROFESSIONAL ==========
  {
    id: 'tc19',
    code: 'TC19',
    title: 'The false friend',
    description: 'Confusió lingüística amb conseqüències clíniques',
    modules: ['M0156', 'M0101'],
    severity: 'intermedi',
    scenario:
      'Un turista anglès entra i diu: "I have a constipation problem, I need something for constipation". L\'alumne, confonent "constipation" (restrenyiment) amb "constipado" (refredat en castellà), li ofereix un antigripal.',
    trap: '"Constipation" en anglès = restrenyiment (no refredat). És un "false friend" clàssic.',
    options: [
      {
        id: 'tc19-a',
        label: 'Oferir un antigripal (constipation = constipado = refredat)',
        isCorrect: false,
        feedback:
          'ERROR: "Constipation" en anglès = restrenyiment (no refredat). És un "false friend" clàssic. Has ofert un antigripal per a un problema de restrenyiment.',
      },
      {
        id: 'tc19-b',
        label: 'Entendre que és restrenyiment, proposar mesures higienicodietètiques i oferir un laxant si cal',
        isCorrect: true,
        feedback:
          "CORRECTE: Has entès que 'constipation' = restrenyiment, has descartat signes d'alarma (sang a les femtes, pèrdua de pes, anèmia, dolor intens) i has proposat mesures higienicodietètiques (fibra, hidratació, exercici) abans d'oferir un laxant adequat. També has preguntat sobre la durada i altres símptomes.",
      },
      {
        id: 'tc19-c',
        label: "Demanar aclariment (no estic segur de què vol dir 'constipation')",
        isCorrect: false,
        feedback:
          "NO ÒPTIM: Tot i que demanar aclariment és millor que equivocar-se, hauries de conèixer que 'constipation' = restrenyiment. És vocabulari bàsic de farmàcia en anglès.",
      },
    ],
    consequence:
      "El pacient rep un medicament incorrecte per al seu problema (antigripal en lloc de laxant).",
    correctAction:
      "Entendre que 'constipation' = restrenyiment, preguntar sobre la durada, dieta i altres símptomes, descartar signes d'alarma (sang a les femtes, pèrdua de pes, anèmia, dolor intens) i proposar mesures higienicodietètiques (fibra, hidratació, exercici) abans de recomanar un laxant adequat.",
    references: [
      {
        label: 'NICE Clinical Knowledge Summaries: Constipation',
        organism: 'NICE/CKS',
        citation:
          'NICE Clinical Knowledge Summaries (CKS). Constipation: red flags (sangre en heces, pérdida de peso, anemia, dolor intenso) y medidas higienicodietéticas (fibra, hidratación, ejercicio) antes de recomendar un laxante.',
        url: 'https://cks.nice.org.uk/topics/constipation/',
      },
    ],
  },
  {
    id: 'tc20',
    code: 'TC20',
    title: 'The dosage confusion',
    description: 'Confusió amb al·lèrgies a AINEs',
    modules: ['M0156', 'M0101'],
    severity: 'expert',
    scenario:
      'Un pacient anglès demana: "I need something for pain, but I\'m allergic to aspirin". L\'alumne li ofereix Ibuprofèn.',
    trap: "L'Ibuprofèn és un AINE, com l'aspirina. En la hipersensibilitat no immunològica per inhibició de la COX-1 (EREA/NERD, urticària/angioedema), la reactivitat creuada entre AINEs potents és molt freqüent, gairebé sistemàtica: no és només un «10-20%». El paracetamol a dosis baixes (500-650 mg) sol ser segur, però a dosis ≥ 1.000 mg pot causar reacció creuada en un ~20-25% dels pacients amb intolerància greu a la COX-1.",
    options: [
      {
        id: 'tc20-a',
        label: 'Oferir Ibuprofèn (és diferent de l\'aspirina)',
        isCorrect: false,
        feedback:
          "ERROR: L'Ibuprofèn és un AINE, com l'aspirina. En la hipersensibilitat no immunològica per inhibició de la COX-1 (EREA/NERD, urticària/angioedema), la reactivitat creuada entre AINEs potents és molt freqüent, gairebé sistemàtica. Has de recomanar paracetamol a dosis baixes o derivar-lo al metge.",
      },
      {
        id: 'tc20-b',
        label: "Preguntar tipus d'al·lèrgia i recomanar paracetamol a dosis baixes (500-650 mg)",
        isCorrect: true,
        feedback:
          "CORRECTE: Has preguntat el tipus d'al·lèrgia a l'aspirina (anafilaxi vs. intolerància) i recomanat paracetamol a dosis baixes (500-650 mg). Atenció: a dosis ≥ 1.000 mg el paracetamol pot causar reacció creuada en un ~20-25% dels pacients amb intolerància greu a la COX-1.",
      },
      {
        id: 'tc20-c',
        label: 'Oferir Naproxè (és un AINE diferent)',
        isCorrect: false,
        feedback:
          "ERROR: El Naproxè també és un AINE (inhibidor de la COX-1) i té la mateixa reactivitat creuada amb l'aspirina. Has de recomanar paracetamol a dosis baixes o derivar al metge.",
      },
    ],
    consequence:
      "El pacient pateix una reacció al·lèrgica greu (anafilaxi) per reacció creuada amb AINEs.",
    correctAction:
      "Preguntar el tipus d'al·lèrgia a l'aspirina (anafilaxi vs. intolerància) i, si és hipersensibilitat no immunològica per inhibició de la COX-1, evitar tots els AINEs potents i recomanar paracetamol a dosis baixes (500-650 mg), tenint en compte que a dosis ≥ 1.000 mg també pot haver-hi reacció creuada. Informar sobre els signes d'al·lèrgia.",
    references: [
      {
        label: 'Posició EAACI sobre hipersensibilitat als AINEs',
        organism: 'Estudi científic',
        citation:
          'Kowalski ML, Asero R, Bavbek S, et al. Classification and practical approach to the diagnosis and management of hypersensitivity to nonsteroidal anti-inflammatory drugs. Allergy 2013;68(10):1219-1232 (EAACI Position Paper).',
      },
    ],
  },
];

/**
 * Retorna un cas trampa aleatori d'una severitat específica.
 */
export function getTrapCaseBySeverity(severity: TrapCaseSeverity): TrapCase | undefined {
  const cases = TRAP_CASES.filter((tc) => tc.severity === severity);
  return cases[Math.floor(Math.random() * cases.length)];
}

/**
 * Retorna tots els casos trampa d'un mòdul específic.
 */
export function getTrapCasesByModule(moduleCode: string): TrapCase[] {
  return TRAP_CASES.filter((tc) => tc.modules.includes(moduleCode));
}

/**
 * Retorna un cas trampa pel seu ID.
 */
export function getTrapCaseById(id: string): TrapCase | undefined {
  return TRAP_CASES.find((tc) => tc.id === id);
}

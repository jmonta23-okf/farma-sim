export interface DrugProduct {
  id: string;
  cn: string;
  name: string;
  activePrinciple: string;
  atcCode: string;
  category: 'RX' | 'EFP' | 'EFG' | 'PSICO' | 'ESTUP' | 'PARA';
  symbols: string[];
  price: number;
  iva: 4 | 10 | 21;
  stock: number;
  expirationDate: string;
  interactionsWith: string[];
  sigreBin: 'white' | 'yellow';
}

export interface Patient {
  cip: string;
  dni: string;
  fullName: string;
  birthDate: string;
  allergiesATC: string[];
  chronicConditions: string[];
  preferredLanguage: 'ca' | 'es' | 'en';
}

export interface EPrescription {
  id: string;
  patientCip: string;
  drugCn: string;
  prescribedDate: string;
  validUntilDate: string;
  status: 'PENDING' | 'DISPENSED' | 'EXPIRED';
  dosageInstructions: string;
}

export interface PNTRecord {
  id: string;
  formulaName: string;
  studentId: string;
  selectedTools: string[];
  ingredients: { name: string; weightAdded: number }[];
  isSigned: boolean;
  validationScore: number;
}

export interface ActionLog {
  id: string;
  studentId: string;
  timestamp: string;
  module: 'pos' | 'backoffice' | 'laboratory' | 'merchandising' | 'health' | 'gamification';
  action: string;
  details: string;
  isError: boolean;
  /** Durada mesurada de l'acció (opcional, per compatibilitat enrere). */
  durationMs?: number;
}

export interface Mission {
  id: string;
  titleKey: string;
  descriptionKey: string;
  modules: string[];
  steps: MissionStep[];
  status: 'locked' | 'available' | 'active' | 'completed' | 'failed';
  score: number;
}

export interface MissionStep {
  id: string;
  descriptionKey: string;
  completed: boolean;
}

export interface Badge {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: string;
  unlocked: boolean;
  unlockedDate?: string;
}

export type Role = 'student_year1' | 'student_year2' | 'teacher';

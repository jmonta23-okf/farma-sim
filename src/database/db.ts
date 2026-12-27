import Dexie, { type Table } from 'dexie';
import type { DrugProduct, Patient, EPrescription, PNTRecord, ActionLog } from '../types/models';
import type { NomenclatorDrug, ATCMapping, NomenclatorMetadata } from '../types/nomenclator';

export class FarmaSimDB extends Dexie {
  drugs!: Table<DrugProduct>;
  patients!: Table<Patient>;
  eprescriptions!: Table<EPrescription>;
  pntRecords!: Table<PNTRecord>;
  actionLogs!: Table<ActionLog>;
  nomenclator!: Table<NomenclatorDrug>;
  atcMappings!: Table<ATCMapping>;
  nomenclatorMetadata!: Table<NomenclatorMetadata>;

  constructor() {
    super('FarmaSimDB');
    this.version(2).stores({
      drugs: 'id, cn, atcCode, category, expirationDate',
      patients: 'cip, dni',
      eprescriptions: 'id, patientCip, drugCn, status',
      pntRecords: 'id, studentId, formulaName',
      actionLogs: 'id, studentId, module, timestamp',
      nomenclator: 'codigoNacional, principioActivo, estado, tipoFarmaco, nombreProducto',
      atcMappings: 'principioActivo, atcCode',
      nomenclatorMetadata: 'id',
    });
  }
}

export const db = new FarmaSimDB();

// Tipus per al Nomenclátor de Facturación del Ministeri de Sanitat
// Font: https://www.sanidad.gob.es/profesionales/nomenclator.do

export interface NomenclatorDrug {
  codigoNacional: string;
  nombreProducto: string;
  tipoFarmaco: 'Medicamento Generico' | 'Medicamento Etica' | 'Medicamento con Denominacion Generica' | '';
  /** Nom genèric (opcional: el CSV oficial no té aquesta columna) */
  nombreGenerico?: string;
  codigoLaboratorio: string;
  nombreLaboratorio: string;
  estado: 'ALTA' | 'BAJA GENERAL' | 'BAJA POR NO COMERCIALIZAR' | 'SUSPENSION TEMPORAL' | '';
  fechaAlta: string;
  fechaBaja?: string;
  aportacionBeneficiario: 'NORMAL' | 'ESPECIAL' | '';
  principioActivo: string;
  precioVentaIVA: number;
  precioReferencia?: number;
  menorPrecioAgrupacion?: number;
  codigoAgrupacionHomogenea?: string;
  nombreAgrupacionHomogenea?: string;
  diagnosticoHospitalario: boolean;
  tratamientoLargaDuracion: boolean;
  especialControlMedico: boolean;
  medicamentoHuerfano: boolean;
  // Camp afegit dinàmicament pel hook useNomenclator
  atcCode?: string;
  // ═══ Camps enriquits AEMPS ═══
  usoHospitalario?: boolean;       // sw_uso_hospitalario
  estupefaent?: boolean;           // sw_estupefaciente
  psicotrop?: boolean;             // sw_psicotropo
  afectaConduccio?: boolean;       // sw_afecta_conduccion
  viasAdministracio?: string[];    // vias_administracion
  principisActiusAEMPS?: string[]; // principios_activos_aemps
  nomComercial?: string;           // des_nomco_aemps
}

// Taula de correspondències entre principi actiu i codi ATC
export interface ATCMapping {
  principioActivo: string;
  atcCode: string;
  atcName: string;
}

// Estat del nomenclátor a la base de dades
export interface NomenclatorMetadata {
  id: string;
  version: string;
  fechaActualizacion: string;
  totalRegistros: number;
  fechaCarga: string;
}

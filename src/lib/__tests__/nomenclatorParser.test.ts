import { describe, expect, it } from 'vitest';
import { NomenclatorParser } from '../nomenclatorParser';
import type { NomenclatorDrug } from '../../types/nomenclator';

function drug(overrides: Partial<NomenclatorDrug> = {}): NomenclatorDrug {
  return {
    codigoNacional: '123456',
    nombreProducto: 'Producte de prova',
    tipoFarmaco: 'Medicamento Etica',
    codigoLaboratorio: '999',
    nombreLaboratorio: 'Lab Prova',
    estado: 'ALTA',
    fechaAlta: '2026-01-01',
    aportacionBeneficiario: 'NORMAL',
    principioActivo: 'PRINCIPI',
    precioVentaIVA: 5,
    diagnosticoHospitalario: false,
    tratamientoLargaDuracion: false,
    especialControlMedico: false,
    medicamentoHuerfano: false,
    ...overrides,
  };
}

describe('NomenclatorParser.parseBoolean (via parseRow)', () => {
  it("accepta '1', 'SI', 'SÍ', 'YES' i espais/majúscules", () => {
    const row = NomenclatorParser.parseRow({
      'Código Nacional': '123456',
      'Nombre del producto farmacéutico': 'Prova',
      'sw_uso_hospitalario': '1',
      'sw_estupefaciente': 'si',
      'sw_psicotropo': ' YES ',
      'sw_afecta_conduccion': 'SÍ',
      'Diagnóstico hospitalario': '1',
      'Tratamiento de larga duración': 'Si',
    });
    expect(row).not.toBeNull();
    expect(row?.usoHospitalario).toBe(true);
    expect(row?.estupefaent).toBe(true);
    expect(row?.psicotrop).toBe(true);
    expect(row?.afectaConduccio).toBe(true);
    expect(row?.diagnosticoHospitalario).toBe(true);
    expect(row?.tratamientoLargaDuracion).toBe(true);
  });

  it("tracta '0', 'NO', '' i valors estranys com a fals", () => {
    const row = NomenclatorParser.parseRow({
      'Código Nacional': '123456',
      'sw_uso_hospitalario': '0',
      'sw_estupefaciente': 'NO',
      'sw_psicotropo': '',
      'sw_afecta_conduccion': ' potser ',
      'Especial control médico': '0',
      'Medicamento huérfano': '',
    });
    expect(row?.usoHospitalario).toBe(false);
    expect(row?.estupefaent).toBe(false);
    expect(row?.psicotrop).toBe(false);
    expect(row?.afectaConduccio).toBe(false);
    expect(row?.especialControlMedico).toBe(false);
    expect(row?.medicamentoHuerfano).toBe(false);
  });
});

describe('NomenclatorParser.parseRow', () => {
  it('retorna null si el Codi Nacional no és de 6 dígits', () => {
    expect(NomenclatorParser.parseRow({ 'Código Nacional': '12345' })).toBeNull();
    expect(NomenclatorParser.parseRow({ 'Código Nacional': 'ABCDEF' })).toBeNull();
    expect(NomenclatorParser.parseRow({ 'Código Nacional': '' })).toBeNull();
  });

  it('converteix preus amb coma decimal i dates', () => {
    const row = NomenclatorParser.parseRow({
      'Código Nacional': '654321',
      'Nombre del producto farmacéutico': ' Ibuprofèn 600 mg ',
      'Tipo de fármaco': 'Medicamento Generico',
      'Estado': 'ALTA',
      'Precio venta al público con IVA': '2,80',
      'Fecha de alta en el nomenclátor': '10/06/2026',
      'vias_administracion': 'Oral; Vía tòpica',
      'principios_activos_aemps': 'IBUPROFENO',
      'des_nomco_aemps': 'Neobrufen',
    });
    expect(row?.nombreProducto).toBe('Ibuprofèn 600 mg');
    expect(row?.precioVentaIVA).toBe(2.8);
    expect(row?.fechaAlta).toBe('2026-06-10');
    expect(row?.viasAdministracio).toEqual(['Oral', 'Vía tòpica']);
    expect(row?.principisActiusAEMPS).toEqual(['IBUPROFENO']);
    expect(row?.nomComercial).toBe('Neobrufen');
  });
});

describe('NomenclatorParser.parseCSV i filtres', () => {
  const csv = [
    'Código Nacional,Nombre del producto farmacéutico,Tipo de fármaco,Estado,Principio activo o asociación de principios activos,Precio venta al público con IVA,sw_uso_hospitalario,sw_estupefaciente',
    '100001,Paracetamol 1g comp.,Medicamento Etica,ALTA,PARACETAMOL,2.50,0,0',
    '100002,Amikacina 500mg vial,Medicamento Etica,ALTA,AMIKACINA,4.10,1,0',
    '100003,Morfina 10mg/ml,Medicamento Etica,BAJA GENERAL,MORFINA,3.00,0,1',
    'ABC,Producte amb codi dolent,Medicamento Etica,ALTA,RES,1.00,0,0',
  ].join('\n');

  it('parseja només les files amb CN vàlid', () => {
    const drugs = NomenclatorParser.parseCSV(csv);
    expect(drugs.map((d) => d.codigoNacional)).toEqual(['100001', '100002', '100003']);
  });

  it('el filtre d\'importació exclou hospitalaris i estats no ALTA', () => {
    const drugs = NomenclatorParser.parseCSV(csv);
    const importables = NomenclatorParser.selectImportableDrugs(drugs);
    expect(importables.map((d) => d.codigoNacional)).toEqual(['100001']);
  });

  it('filterActiveDrugs només deixa ALTA', () => {
    const drugs = [drug({ codigoNacional: '100001' }), drug({ codigoNacional: '100003', estado: 'BAJA GENERAL' })];
    expect(NomenclatorParser.filterActiveDrugs(drugs).map((d) => d.codigoNacional)).toEqual(['100001']);
  });

  it('getStats compta actius, hospitalaris, estupefaents i psicòtrops', () => {
    const drugs = [
      drug({ codigoNacional: '100001' }),
      drug({ codigoNacional: '100002', usoHospitalario: true }),
      drug({ codigoNacional: '100003', estado: 'BAJA GENERAL', estupefaent: true }),
      drug({ codigoNacional: '100004', psicotrop: true, afectaConduccio: true }),
    ];
    const stats = NomenclatorParser.getStats(drugs);
    expect(stats.total).toBe(4);
    expect(stats.activos).toBe(3);
    expect(stats.hospitalaris).toBe(1);
    expect(stats.estupefaents).toBe(1);
    expect(stats.psicotrops).toBe(1);
    expect(stats.afectenConduccio).toBe(1);
  });
});

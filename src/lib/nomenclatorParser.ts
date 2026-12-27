/**
 * Parser per al Nomenclátor de Facturación del Ministeri de Sanitat
 * 
 * Aquest mòdul s'encarrega de parsejar el fitxer CSV oficial i
 * carregar les dades a IndexedDB per al seu ús a FARMA-SIM.
 */

import { db } from '../database/db';
import type { NomenclatorDrug } from '../types/nomenclator';

/**
 * Interfície per a una fila crua del CSV (abans de processar)
 * Basada en les columnes reals del CSV del Ministeri de Sanitat
 */
interface RawNomenclatorRow {
  'Código Nacional'?: string;
  'Nombre del producto farmacéutico'?: string;
  'Tipo de fármaco'?: string;
  'Nombre genérico efecto y accesorio'?: string;
  'Código del laboratorio ofertante'?: string;
  'Nombre del laboratorio ofertante'?: string;
  'Estado'?: string;
  'Fecha de alta en el nomenclátor'?: string;
  'Fecha de baja en el nomenclátor'?: string;
  'Aportación del beneficiario'?: string;
  'Principio activo o asociación de principios activos'?: string;
  'Precio venta al público con IVA'?: string;
  'Precio de referencia'?: string;
  'Menor precio de la agrupación homogénea del producto sanitario'?: string;
  'Código de la agrupación homogénea del producto sanitario'?: string;
  'Nombre de la agrupación homogénea del producto sanitario'?: string;
  'Diagnóstico hospitalario'?: string;
  'Tratamiento de larga duración'?: string;
  'Especial control médico'?: string;
  'Medicamento huérfano'?: string;
  // ═══ Camps enriquits AEMPS ═══
  'sw_uso_hospitalario'?: string;
  'sw_estupefaciente'?: string;
  'sw_psicotropo'?: string;
  'sw_afecta_conduccion'?: string;
  'vias_administracion'?: string;
  'principios_activos_aemps'?: string;
  'des_nomco_aemps'?: string;
}

/**
 * Classe utilitària per parsejar el CSV del Nomenclátor
 */
export class NomenclatorParser {
  /**
   * Neteja un camp del CSV eliminant cometes externes i espais
   */
  private static cleanField(value: string | undefined | null): string {
    if (!value) return '';
    let cleaned = value.toString().trim();
    // Eliminar cometes externes si existeixen
    if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
      cleaned = cleaned.slice(1, -1);
    }
    return cleaned;
  }

  /**
   * Parseja un preu del CSV.
   * 
   * El CSV del Ministeri de Sanitat utilitza PUNT com a separador decimal
   * (format internacional: 17.92 = disset euros amb noranta-dos cèntims)
   * 
   * Detecta automàticament si és format europeu (1.792,50) o internacional (17.92)
   */
  private static parsePrice(value: string | undefined | null): number {
    const cleaned = this.cleanField(value);
    if (!cleaned) return 0;
    
    // Detectar format europeu: X.XXX,XX (punt=milers, coma=decimal)
    const hasEuropeanFormat = /^\d{1,3}(\.\d{3})*,\d{1,2}$/.test(cleaned);
    
    let normalized: string;
    if (hasEuropeanFormat) {
      // Format europeu: 1.792,50 → 1792.50
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      // Format internacional: 17.92 → 17.92 (ja és vàlid)
      // Només canviar coma per punt si hi ha coma
      normalized = cleaned.replace(',', '.');
    }
    
    const price = parseFloat(normalized);
    return isNaN(price) ? 0 : Math.round(price * 100) / 100;
  }

  /**
   * Parseja una data del format DD/MM/YYYY a ISO string
   */
  private static parseDate(value: string | undefined | null): string | undefined {
    const cleaned = this.cleanField(value);
    if (!cleaned) return undefined;

    // Format esperat: DD/MM/YYYY
    const match = cleaned.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return undefined;

    const [, day, month, year] = match;
    return `${year}-${month}-${day}`;
  }

  /**
   * Converteix un valor SI/NO a booleà
   */
  private static parseBoolean(value: string | undefined | null): boolean {
    const cleaned = this.cleanField(value).toUpperCase().trim();
    return cleaned === 'SI' || cleaned === 'SÍ' || cleaned === 'YES' || cleaned === '1';
  }

  /**
   * Converteix una fila crua del CSV a un objecte NomenclatorDrug
   */
  public static parseRow(row: RawNomenclatorRow): NomenclatorDrug | null {
    const codigoNacional = this.cleanField(row['Código Nacional']);
    
    // Validar que el codi nacional existeix i és vàlid
    if (!codigoNacional || !/^\d{6}$/.test(codigoNacional)) {
      return null;
    }
    
    return {
      codigoNacional,
      nombreProducto: this.cleanField(row['Nombre del producto farmacéutico']),
      tipoFarmaco: this.cleanField(row['Tipo de fármaco']) as NomenclatorDrug['tipoFarmaco'],
      nombreGenerico: this.cleanField(row['Nombre genérico efecto y accesorio']) || undefined,
      codigoLaboratorio: this.cleanField(row['Código del laboratorio ofertante']),
      nombreLaboratorio: this.cleanField(row['Nombre del laboratorio ofertante']),
      estado: this.cleanField(row['Estado']) as NomenclatorDrug['estado'],
      fechaAlta: this.parseDate(row['Fecha de alta en el nomenclátor']) || '',
      fechaBaja: this.parseDate(row['Fecha de baja en el nomenclátor']),
      aportacionBeneficiario: this.cleanField(row['Aportación del beneficiario']) as NomenclatorDrug['aportacionBeneficiario'],
      principioActivo: this.cleanField(row['Principio activo o asociación de principios activos']),
      precioVentaIVA: this.parsePrice(row['Precio venta al público con IVA']),
      precioReferencia: this.parsePrice(row['Precio de referencia']) || undefined,
      menorPrecioAgrupacion: this.parsePrice(row['Menor precio de la agrupación homogénea del producto sanitario']) || undefined,
      codigoAgrupacionHomogenea: this.cleanField(row['Código de la agrupación homogénea del producto sanitario']) || undefined,
      nombreAgrupacionHomogenea: this.cleanField(row['Nombre de la agrupación homogénea del producto sanitario']) || undefined,
      diagnosticoHospitalario: this.parseBoolean(row['Diagnóstico hospitalario']),
      tratamientoLargaDuracion: this.parseBoolean(row['Tratamiento de larga duración']),
      especialControlMedico: this.parseBoolean(row['Especial control médico']),
      medicamentoHuerfano: this.parseBoolean(row['Medicamento huérfano']),
      // Camps enriquits AEMPS
      usoHospitalario: this.parseBoolean(row['sw_uso_hospitalario']),
      estupefaent: this.parseBoolean(row['sw_estupefaciente']),
      psicotrop: this.parseBoolean(row['sw_psicotropo']),
      afectaConduccio: this.parseBoolean(row['sw_afecta_conduccion']),
      viasAdministracio: row['vias_administracion']
        ? row['vias_administracion'].split(';').map((v: string) => v.trim()).filter(Boolean)
        : undefined,
      principisActiusAEMPS: row['principios_activos_aemps']
        ? row['principios_activos_aemps'].split(';').map((p: string) => p.trim()).filter(Boolean)
        : undefined,
      nomComercial: this.cleanField(row['des_nomco_aemps']) || undefined,
    };
  }

  /**
   * Parseja un text CSV complet i retorna un array de NomenclatorDrug
   * Utilitza un parser robust que respecta les cometes i els salts de línia dins de camps
   */
  public static parseCSV(csvText: string): NomenclatorDrug[] {
    const lines = csvText.split('\n');
    if (lines.length < 2) {
      console.warn('CSV buit o sense dades');
      return [];
    }

    // Parsejar la capçalera
    const headers = this.parseCSVLine(lines[0]);
    
    const drugs: NomenclatorDrug[] = [];
    let errors = 0;

    // Parsejar cada línia de dades
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      try {
        const values = this.parseCSVLine(line);
        
        // Crear un objecte amb les capçaleres com a claus
        const row: RawNomenclatorRow = {};
        headers.forEach((header, index) => {
          row[header as keyof RawNomenclatorRow] = values[index] || '';
        });

        const drug = this.parseRow(row);
        if (drug) {
          drugs.push(drug);
        } else {
          errors++;
        }
      } catch (error) {
        errors++;
        console.warn(`Error parsejant línia ${i + 1}:`, error);
      }
    }

    console.log(`✅ Parsejats ${drugs.length} medicaments del Nomenclátor (${errors} errors)`);
    return drugs;
  }

  /**
   * Parseja una sola línia CSV respectant les cometes
   */
  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    let i = 0;

    while (i < line.length) {
      const char = line[i];

      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // Cometes escapades ("") → una sola cometa
          current += '"';
          i += 2;
        } else {
          // Canvi d'estat de cometes
          inQuotes = !inQuotes;
          i++;
        }
      } else if (char === ',' && !inQuotes) {
        // Separador de camps
        result.push(current);
        current = '';
        i++;
      } else {
        current += char;
        i++;
      }
    }

    // Afegir l'últim camp
    result.push(current);
    return result;
  }

  /**
   * Carrega el CSV a IndexedDB, només medicaments amb estat ALTA
   */
  /**
   * Filtre d'importació: només medicaments en estat ALTA i que no siguin d'ús exclusivament hospitalari.
   */
  public static selectImportableDrugs(drugs: NomenclatorDrug[]): NomenclatorDrug[] {
    return drugs.filter((d) => d.estado === 'ALTA' && !d.usoHospitalario);
  }

  public static async loadToDatabase(drugs: NomenclatorDrug[]): Promise<number> {
    // Filtrar només medicaments actius i no exclusivament hospitalaris
    const activeDrugs = this.selectImportableDrugs(drugs);
    
    console.log(`📦 Carregant ${activeDrugs.length} medicaments actius comunitaris a IndexedDB (${drugs.length - activeDrugs.length} filtrats: hospitalaris o no actius)...`);

    try {
      // Netejar taula prèviament
      await db.nomenclator.clear();
      
      // Inserir en lots per millor rendiment
      const BATCH_SIZE = 500;
      let totalInserted = 0;

      for (let i = 0; i < activeDrugs.length; i += BATCH_SIZE) {
        const batch = activeDrugs.slice(i, i + BATCH_SIZE);
        await db.nomenclator.bulkPut(batch);
        totalInserted += batch.length;
        console.log(`  📊 Inserits ${totalInserted}/${activeDrugs.length} medicaments`);
      }

      console.log(`✅ Càrrega completada: ${totalInserted} medicaments actius`);
      return totalInserted;
    } catch (error) {
      console.error('❌ Error carregant dades a IndexedDB:', error);
      throw error;
    }
  }

  /**
   * Funció principal: descarrega, parseja i carrega el Nomenclátor
   */
  public static async loadNomenclator(): Promise<number> {
    try {
      console.log('🔄 Descarregant Nomenclátor de Facturación...');
      
      // Descarregar el CSV (assumim que està a public/)
      const response = await fetch('/nomenclator_enriched.csv');
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const csvText = await response.text();
      console.log(`📄 CSV descarregat (${csvText.length} caràcters)`);

      // Parsejar
      const drugs = this.parseCSV(csvText);
      
      // Carregar a la base de dades
      const count = await this.loadToDatabase(drugs);
      
      return count;
    } catch (error) {
      console.error('❌ Error carregant el Nomenclátor:', error);
      throw error;
    }
  }

  /**
   * Filtra només medicaments amb estat ALTA
   */
  public static filterActiveDrugs(drugs: NomenclatorDrug[]): NomenclatorDrug[] {
    return drugs.filter(d => d.estado === 'ALTA');
  }

  /**
   * Obté estadístiques d'un array de medicaments
   */
  public static getStats(drugs: NomenclatorDrug[]): {
    total: number;
    activos: number;
    generico: number;
    etico: number;
    controlEspecial: number;
    huerfanos: number;
    // Camps enriquits AEMPS
    estupefaents: number;
    psicotrops: number;
    afectenConduccio: number;
    hospitalaris: number;
  } {
    return {
      total: drugs.length,
      activos: drugs.filter(d => d.estado === 'ALTA').length,
      generico: drugs.filter(d => d.tipoFarmaco?.toLowerCase().includes('generico')).length,
      etico: drugs.filter(d => d.tipoFarmaco?.toLowerCase().includes('etica')).length,
      controlEspecial: drugs.filter(d => d.especialControlMedico).length,
      huerfanos: drugs.filter(d => d.medicamentoHuerfano).length,
      estupefaents: drugs.filter(d => d.estupefaent).length,
      psicotrops: drugs.filter(d => d.psicotrop).length,
      afectenConduccio: drugs.filter(d => d.afectaConduccio).length,
      hospitalaris: drugs.filter(d => d.usoHospitalario).length,
    };
  }
}

export default NomenclatorParser;

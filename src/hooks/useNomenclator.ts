import { useCallback, useEffect, useState } from 'react';
import { db } from '../database/db';
import { NomenclatorParser } from '../lib/nomenclatorParser';
import { ATC_MAPPINGS } from '../data/atcMappings';
import { findATCCode } from '../data/atcMappings';
import type { NomenclatorDrug } from '../types/nomenclator';

interface UseNomenclatorResult {
  isLoading: boolean;
  error: string | null;
  stats: {
    total: number;
    activos: number;
    generico: number;
    etico: number;
    controlEspecial: number;
    huerfanos: number;
    estupefaents: number;
    psicotrops: number;
    afectenConduccio: number;
    hospitalaris: number;
  } | null;
  reload: () => Promise<void>;
}

/**
 * Hook per carregar i gestionar el Nomenclátor de Facturación
 */
export function useNomenclator(): UseNomenclatorResult {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<UseNomenclatorResult['stats']>(null);

  const loadNomenclator = useCallback(async (forceReload = false) => {
    setIsLoading(true);
    setError(null);

    try {
      // Comprovar si ja hi ha dades carregades
      const metadata = await db.nomenclatorMetadata.get('current');
      const existingCount = await db.nomenclator.count();

      if (metadata && existingCount > 0 && !forceReload) {
        console.log(`✅ Nomenclátor ja carregat: ${existingCount} registres (versió ${metadata.version})`);
        
        const drugs = await db.nomenclator.toArray();
        setStats(NomenclatorParser.getStats(drugs));
        setIsLoading(false);
        return;
      }

      if (forceReload) {
        console.log('🔄 Forçant recàrrega del Nomenclátor...');
        await db.nomenclator.clear();
        await db.nomenclatorMetadata.clear();
        console.log('✅ Dades antigues eliminades');
      }

      // Carregar el fitxer CSV
      console.log('📥 Carregant Nomenclátor de Facturación...');
      const response = await fetch('/nomenclator_enriched.csv');
      
      if (!response.ok) {
        throw new Error(`Error carregant CSV: ${response.status}`);
      }

      const csvContent = await response.text();
      
      // Parsejar el CSV
      const drugs = NomenclatorParser.parseCSV(csvContent);
      console.log(`📊 CSV parsejat: ${drugs.length} registres`);

      // Filtrar només medicaments amb estat ALTA
      const activeDrugs = NomenclatorParser.filterActiveDrugs(drugs);
      console.log(`✅ Medicaments actius: ${activeDrugs.length}`);

      // Enriqueix amb codis ATC
      const enrichedDrugs = activeDrugs.map(drug => {
        const atcCode = findATCCode(drug.principioActivo);
        return {
          ...drug,
          // Afegir ATC code si es troba
          atcCode: atcCode || undefined,
        };
      });

      // Carregar a la base de dades (en lots per millor rendiment)
      const BATCH_SIZE = 500;
      for (let i = 0; i < enrichedDrugs.length; i += BATCH_SIZE) {
        const batch = enrichedDrugs.slice(i, i + BATCH_SIZE);
        await db.nomenclator.bulkPut(batch);
        console.log(`📦 Lot ${Math.floor(i / BATCH_SIZE) + 1}: ${batch.length} registres carregats`);
      }

      // Carregar les correspondències ATC
      await db.atcMappings.bulkPut(ATC_MAPPINGS);
      console.log(`🔗 ${ATC_MAPPINGS.length} correspondències ATC carregades`);

      // Guardar metadades
      await db.nomenclatorMetadata.put({
        id: 'current',
        version: '2026-06-10',
        fechaActualizacion: '2026-06-10',
        totalRegistros: enrichedDrugs.length,
        fechaCarga: new Date().toISOString(),
      });

      // Actualitzar estadístiques
      setStats(NomenclatorParser.getStats(enrichedDrugs));
      
      console.log('✅ Nomenclátor carregat correctament!');
      setIsLoading(false);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconegut';
      console.error('❌ Error carregant Nomenclátor:', errorMessage);
      setError(errorMessage);
      setIsLoading(false);
    }
  }, []);

  const reload = async () => {
    await loadNomenclator(true);
  };

  useEffect(() => {
    // La descàrrega del Nomenclàtor (20.532 registres) es difereix un torn per no bloquejar el primer pintat
    const timer = setTimeout(() => {
      void loadNomenclator();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadNomenclator]);

  return {
    isLoading,
    error,
    stats,
    reload,
  };
}

/**
 * Hook per cercar medicaments al Nomenclátor
 */
export function useNomenclatorSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<NomenclatorDrug[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const search = async () => {
      if (!searchTerm.trim() || searchTerm.length < 2) {
        setResults([]);
        return;
      }

      setIsSearching(true);

      try {
        const query = searchTerm.toLowerCase();
        
        // Cercar per codi nacional, nom o principi actiu
        const allDrugs = await db.nomenclator.toArray();
        const filtered = allDrugs
          .filter(drug => {
            const matchCN = drug.codigoNacional.includes(query);
            const matchName = drug.nombreProducto.toLowerCase().includes(query);
            const matchPrinciple = drug.principioActivo.toLowerCase().includes(query);
            const matchLab = drug.nombreLaboratorio.toLowerCase().includes(query);
            
            return matchCN || matchName || matchPrinciple || matchLab;
          })
          .slice(0, 50); // Limitar a 50 resultats

        setResults(filtered);
      } catch (err) {
        console.error('Error cercant:', err);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timeoutId = setTimeout(search, 300); // Debounce
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  return {
    searchTerm,
    setSearchTerm,
    results,
    isSearching,
  };
}

/**
 * Hook per obtenir alternatives genèriques d'un medicament
 */
export function useGenericAlternatives(codigoNacional: string | null) {
  const [alternatives, setAlternatives] = useState<NomenclatorDrug[]>([]);
  const [originalDrug, setOriginalDrug] = useState<NomenclatorDrug | null>(null);

  useEffect(() => {
    const findAlternatives = async () => {
      if (!codigoNacional) {
        setAlternatives([]);
        setOriginalDrug(null);
        return;
      }

      try {
        const drug = await db.nomenclator.get(codigoNacional);
        
        if (!drug || !drug.codigoAgrupacionHomogenea) {
          setAlternatives([]);
          setOriginalDrug(drug || null);
          return;
        }

        setOriginalDrug(drug);

        // Cercar tots els medicaments de la mateixa agrupació homogènia
        const allInGroup = await db.nomenclator
          .where('codigoAgrupacionHomogenea')
          .equals(drug.codigoAgrupacionHomogenea)
          .toArray();

        // Filtrar només genèrics més barats
        const generics = allInGroup
          .filter(d => 
            d.codigoNacional !== codigoNacional &&
            d.tipoFarmaco.includes('Generico') &&
            d.precioVentaIVA > 0 &&
            d.precioVentaIVA < drug.precioVentaIVA
          )
          .sort((a, b) => a.precioVentaIVA - b.precioVentaIVA);

        setAlternatives(generics);
      } catch (err) {
        console.error('Error cercant alternatives:', err);
        setAlternatives([]);
      }
    };

    findAlternatives();
  }, [codigoNacional]);

  return {
    originalDrug,
    alternatives,
    hasAlternatives: alternatives.length > 0,
  };
}

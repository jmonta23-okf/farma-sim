/**
 * Motor de seguretat clínica pur (sense React ni Dexie) perquè es pugui provar amb Vitest.
 * Dades de referència del projecte: Nomenclàtor + AEMPS, juny 2026. Ús exclusivament docent.
 */

export type ClinicalCoverage = 'full' | 'partial' | 'none';

/** Normalitza un codi ATC: sense espais i en majúscules. */
export function normalizeAtc(value: string | null | undefined): string {
  return (value ?? '').trim().toUpperCase();
}

/** Cert si `prefix` (longitud >= 3) és un grup ATC que conté `code`, o si són iguals. */
export function atcMatchesGroup(groupOrCode: string, code: string): boolean {
  const a = normalizeAtc(groupOrCode);
  const b = normalizeAtc(code);
  if (!a || !b) return false;
  if (a === b) return true;
  return a.length >= 3 && b.startsWith(a);
}

export interface AllergyMatch {
  matched: boolean;
  matchType?: 'exact' | 'group';
  allergyCode?: string;
  drugAtc?: string;
}

/**
 * Comprova l'al·lèrgia d'un medicament contra les al·lèrgies del pacient.
 * Coincidència exacta o per prefix de grup (longitud >= 3): `J01CA` salta amb `J01CA04`
 * però no amb `J01CR02`. Els codis més curts de 3 caràcters no es fan servir com a grup.
 */
export function checkAllergy(
  drugAtc: string | null | undefined,
  allergies: string[] | null | undefined
): AllergyMatch {
  const atc = normalizeAtc(drugAtc);
  const list = (allergies ?? []).map(normalizeAtc).filter(Boolean);
  if (!atc || list.length === 0) {
    return atc ? { matched: false, drugAtc: atc } : { matched: false };
  }
  for (const allergy of list) {
    if (allergy === atc) {
      return { matched: true, matchType: 'exact', allergyCode: allergy, drugAtc: atc };
    }
    if (allergy.length >= 3 && atc.startsWith(allergy)) {
      return { matched: true, matchType: 'group', allergyCode: allergy, drugAtc: atc };
    }
  }
  return { matched: false, drugAtc: atc };
}

export interface InteractionSourceDrug {
  atc: string;
  name?: string;
}

export interface InteractionCheckInput {
  drugAtc: string;
  interactionsWith: string[];
  /** Medicaments ja presents al tiquet actual. */
  ticket: InteractionSourceDrug[];
  /** Medicaments de receptes actives/pendents del pacient. */
  activePrescriptions: InteractionSourceDrug[];
}

export interface InteractionConflict {
  /** ATC del medicament que s'està afegint. */
  triggerAtc: string;
  /** ATC del medicament ja present amb què interactua. */
  withAtc: string;
  source: 'ticket' | 'activeRx';
  withDrugName?: string;
}

/**
 * Comprova interaccions del medicament candidat contra el tiquet i contra les receptes
 * actives del pacient. Accepta coincidència exacta o per prefix de grup ATC (longitud >= 3).
 */
export function checkInteractions(input: InteractionCheckInput): InteractionConflict[] {
  const drugAtc = normalizeAtc(input.drugAtc);
  const partners = (input.interactionsWith ?? []).map(normalizeAtc).filter(Boolean);
  if (!drugAtc || partners.length === 0) return [];

  const sources: { source: 'ticket' | 'activeRx'; list: InteractionSourceDrug[] }[] = [
    { source: 'ticket', list: input.ticket },
    { source: 'activeRx', list: input.activePrescriptions },
  ];

  const seen = new Set<string>();
  const conflicts: InteractionConflict[] = [];
  for (const { source, list } of sources) {
    for (const other of list) {
      const otherAtc = normalizeAtc(other.atc);
      if (!otherAtc) continue;
      const match = partners.some(
        (partner) => atcMatchesGroup(partner, otherAtc) || atcMatchesGroup(otherAtc, partner)
      );
      if (!match) continue;
      const key = `${source}|${otherAtc}|${other.name ?? ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      conflicts.push({
        triggerAtc: drugAtc,
        withAtc: otherAtc,
        source,
        ...(other.name ? { withDrugName: other.name } : {}),
      });
    }
  }
  return conflicts;
}

/**
 * Cobertura real de la comprovació clínica per a un medicament:
 * - 'none': sense codi ATC → no es poden verificar ni al·lèrgies ni interaccions.
 * - 'partial': té ATC però no té dades d'interaccions carregades.
 * - 'full': té ATC i dades d'interaccions.
 */
export function clinicalCoverage(
  atcCode: string | null | undefined,
  interactionsWith: string[] | null | undefined
): ClinicalCoverage {
  if (!normalizeAtc(atcCode)) return 'none';
  const hasInteractions = (interactionsWith ?? []).some((atc) => normalizeAtc(atc) !== '');
  return hasInteractions ? 'full' : 'partial';
}

/**
 * Cert si la recepta ha superat la data de validesa (es considera vàlida fins al final
 * del dia indicat). Una data no vàlida es tracta com a caducada.
 */
export function isPrescriptionExpired(validUntilDate: string, now: Date): boolean {
  const end = new Date(validUntilDate);
  if (Number.isNaN(end.getTime())) return true;
  const endOfDay = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999);
  return now.getTime() > endOfDay.getTime();
}

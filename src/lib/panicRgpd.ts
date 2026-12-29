/**
 * panicRgpd.ts — «Pànic RGPD» de FARMA-SIM: esborrat de dades locals en 2 variants.
 *
 * 1. `executePanicRgpd()` (GLOBAL, només des del panell docent protegit pel PIN):
 *    esborra la base de dades local (Dexie/IndexedDB), `localStorage`,
 *    `sessionStorage` i només les cachés de DADES D'USUARI. MAI no esborra les
 *    cachés de l'app-shell del Service Worker (`farma-sim-<hash>`), perquè
 *    l'aplicació (i el Nomenclàtor de 5,6 MB) continuï funcionant offline.
 *
 * 2. `executeStudentPanic(studentId)` (ALUMNE ACTIU, equips compartits):
 *    esborra NOMÉS les dades d'aquest alumne: `actionLogs` i `pntRecords` de
 *    `FarmaSimDB`, la seva reflexió (`farma-sim:reflection:<ID>`), la seva
 *    entrada a `useMissionStore` i la sessió `farma-sim-auth`. Preserva la
 *    resta d'alumnes i la caché app-shell del Service Worker.
 *
 * Cerca insensible a majúscules. Operacions idempotents i tolerants a errors:
 * el resultat informa de què s'ha buidat i de quins errors hi ha hagut.
 * L'entorn es pot injectar (`PanicEnv` / `StudentPanicEnv`) per testar-ho.
 */

import { db } from '../database/db';
import { reflectionKey } from './reflection';
import { useAuthStore, useMissionStore, type StudentProgress } from '../app/store';
import { endTeacherSession } from './teacherSession';

/** Prefix de les cachés de l'app-shell del Service Worker (no s'esborren mai). */
export const APP_SHELL_CACHE_PREFIX = 'farma-sim-';
/** Prefix reservat a possibles cachés de dades d'usuari (aquestes sí s'esborren). */
export const USER_DATA_CACHE_PREFIX = 'farma-sim-user-data';
/** Clau de persistència del perfil d'alumne/docents (zustand). */
export const AUTH_STORAGE_KEY = 'farma-sim-auth';

export interface PanicEnv {
  deleteDatabase: () => Promise<void>;
  clearLocalStorage: () => void;
  clearSessionStorage: () => void;
  clearCaches: () => Promise<number>;
}

export interface PanicReport {
  indexedDb: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
  cachesDeleted: number;
  errors: string[];
}

function deleteIdbDatabase(factory: IDBFactory, name: string): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      const req = factory.deleteDatabase(name);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    } catch {
      resolve();
    }
  });
}

/** Tanca i esborra la BD de Dexie i, si pot, la resta de bases del navegador. */
export async function deleteIndexedDbSafe(errors: string[] = []): Promise<boolean> {
  let ok = false;
  try {
    await db.delete();
    ok = true;
  } catch (e) {
    errors.push(`IndexedDB (Dexie): ${(e as Error).message}`);
  }

  const factory = (globalThis as { indexedDB?: IDBFactory }).indexedDB;
  if (factory && typeof factory.databases === 'function') {
    try {
      const dbs = await factory.databases();
      for (const info of dbs) {
        if (info.name) await deleteIdbDatabase(factory, info.name);
      }
      ok = true;
    } catch (e) {
      errors.push(`IndexedDB (enumeració): ${(e as Error).message}`);
    }
  }
  return ok;
}

/**
 * Esborra NOMÉS les cachés de dades d'usuari (`farma-sim-user-data*`).
 * Mai no esborra les cachés de l'app-shell del Service Worker (`farma-sim-<hash>`),
 * de manera que l'aplicació continua funcionant offline després del pànic.
 * Retorna quantes cachés ha esborrat.
 */
export async function clearCachesSafe(
  errors: string[] = [],
  cacheStorage: Pick<CacheStorage, 'keys' | 'delete'> | undefined = (
    globalThis as { caches?: CacheStorage }
  ).caches
): Promise<number> {
  if (!cacheStorage) return 0;
  try {
    const keys = await cacheStorage.keys();
    const userDataKeys = keys.filter((key) => key.startsWith(USER_DATA_CACHE_PREFIX));
    for (const key of userDataKeys) {
      await cacheStorage.delete(key);
    }
    return userDataKeys.length;
  } catch (e) {
    errors.push(`Caches: ${(e as Error).message}`);
    return 0;
  }
}

/**
 * Entorn real del navegador (el que fa servir el botó de pànic).
 * Propaga l'array `errors` de `deleteIndexedDbSafe` / `clearCachesSafe` i
 * llança si alguna part falla, perquè `executePanicRgpd()` no retorni mai
 * falsament `indexedDb: true, errors: []`.
 */
export const defaultPanicEnv: PanicEnv = {
  deleteDatabase: async () => {
    const errors: string[] = [];
    const ok = await deleteIndexedDbSafe(errors);
    if (!ok || errors.length > 0) {
      throw new Error(errors.join(' · ') || 'No s’ha pogut esborrar IndexedDB.');
    }
  },
  clearLocalStorage: () => {
    globalThis.localStorage?.clear();
  },
  clearSessionStorage: () => {
    globalThis.sessionStorage?.clear();
  },
  clearCaches: async () => {
    const errors: string[] = [];
    const deleted = await clearCachesSafe(errors);
    if (errors.length > 0) {
      throw new Error(errors.join(' · '));
    }
    return deleted;
  },
};

/**
 * Executa l'esborrat complet. Sense arguments usa el navegador; amb `env`
 * es pot injectar un entorn fals (tests).
 */
export async function executePanicRgpd(env: PanicEnv = defaultPanicEnv): Promise<PanicReport> {
  const errors: string[] = [];
  const report: PanicReport = {
    indexedDb: false,
    localStorage: false,
    sessionStorage: false,
    cachesDeleted: 0,
    errors,
  };

  try {
    await env.deleteDatabase();
    report.indexedDb = true;
  } catch (e) {
    errors.push(`IndexedDB: ${(e as Error).message}`);
  }

  try {
    env.clearLocalStorage();
    report.localStorage = true;
  } catch (e) {
    errors.push(`localStorage: ${(e as Error).message}`);
  }

  try {
    env.clearSessionStorage();
    report.sessionStorage = true;
  } catch (e) {
    errors.push(`sessionStorage: ${(e as Error).message}`);
  }

  try {
    report.cachesDeleted = await env.clearCaches();
  } catch (e) {
    errors.push(`caches: ${(e as Error).message}`);
  }

  return report;
}

// ─── Pànic de l'alumne actiu (equips compartits) ──────────────────────────────

export interface StudentPanicEnv {
  deleteStudentData: () => Promise<void>;
  clearStudentLocal: () => void;
}

export interface StudentPanicReport {
  indexedDb: boolean;
  localStorage: boolean;
  errors: string[];
}

function sameStudent(a: string, b: string): boolean {
  return a.trim().toUpperCase() === b.trim().toUpperCase();
}

/** Treu l'entrada d'aquest alumne de `progressByStudent` (conserva la resta). */
function purgeMissionProgress(id: string): void {
  const state = useMissionStore.getState();
  const next: Record<string, StudentProgress> = {};
  for (const [key, value] of Object.entries(state.progressByStudent)) {
    if (!sameStudent(key, id)) next[key] = value;
  }
  const isActive = state.currentStudentId !== '' && sameStudent(state.currentStudentId, id);
  useMissionStore.setState({
    progressByStudent: next,
    ...(isActive
      ? { currentStudentId: '', activeMissionId: null, completedMissions: [], completedTrapCases: [] }
      : {}),
  });
}

/**
 * Entorn real del Pànic de l'alumne: esborra NOMÉS les dades de l'alumne actiu
 * (`actionLogs` i `pntRecords` de FarmaSimDB, reflexió, progrés de missions i
 * sessió `farma-sim-auth`). NO toca les dades d'altres alumnes ni la caché
 * offline de l'aplicació.
 */
export function defaultStudentPanicEnv(studentId: string): StudentPanicEnv {
  const id = studentId.trim().toUpperCase();
  return {
    deleteStudentData: async () => {
      if (!id) return;
      // Cerca insensible a majúscules: si algun registre antic és en minúscules,
      // també s'esborra.
      const logRows = await db.actionLogs.toArray();
      const logIds = logRows
        .filter((row) => sameStudent(row.studentId, id))
        .map((row) => row.id)
        .filter((logId): logId is string => typeof logId === 'string');
      if (logIds.length > 0) await db.actionLogs.bulkDelete(logIds);

      const pntRows = await db.pntRecords.toArray();
      const pntIds = pntRows
        .filter((row) => sameStudent(row.studentId, id))
        .map((row) => row.id)
        .filter((pntId): pntId is string => typeof pntId === 'string');
      if (pntIds.length > 0) await db.pntRecords.bulkDelete(pntIds);
    },
    clearStudentLocal: () => {
      const ls = globalThis.localStorage;
      if (id) {
        // Reflexió de l'alumne (la clau es normalitza a majúscules a reflection.ts).
        ls?.removeItem(reflectionKey(id));
        purgeMissionProgress(id);
      }
      // Sessió activa: es tanca el perfil i es buiden les dades d'identitat
      // (les dades dels altres alumnes es conserven).
      useAuthStore.setState({
        role: 'student_year2',
        studentId: '',
        studentName: '',
        hasSelectedProfile: false,
        isProfileModalOpen: true,
      });
      endTeacherSession();
      ls?.removeItem(AUTH_STORAGE_KEY);
    },
  };
}

/** Executa el Pànic de l'alumne actiu (idempotent i tolerant a errors). */
export async function executeStudentPanic(
  studentId: string,
  env: StudentPanicEnv = defaultStudentPanicEnv(studentId)
): Promise<StudentPanicReport> {
  const errors: string[] = [];
  const report: StudentPanicReport = { indexedDb: false, localStorage: false, errors };
  try {
    await env.deleteStudentData();
    report.indexedDb = true;
  } catch (e) {
    errors.push(`IndexedDB (alumne): ${(e as Error).message}`);
  }
  try {
    env.clearStudentLocal();
    report.localStorage = true;
  } catch (e) {
    errors.push(`localStorage (alumne): ${(e as Error).message}`);
  }
  return report;
}

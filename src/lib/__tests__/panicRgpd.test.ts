import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  APP_SHELL_CACHE_PREFIX,
  AUTH_STORAGE_KEY,
  USER_DATA_CACHE_PREFIX,
  clearCachesSafe,
  defaultPanicEnv,
  defaultStudentPanicEnv,
  executePanicRgpd,
  executeStudentPanic,
} from '../panicRgpd';
import { reflectionKey } from '../reflection';
import { TEACHER_SESSION_KEY } from '../teacherSession';
import { useAuthStore, useMissionStore } from '../../app/store';

function makeStorage(): Storage & { dump(): Record<string, string> } {
  const map = new Map<string, string>();
  const storage = {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => (map.has(k) ? (map.get(k) as string) : null),
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    removeItem: (k: string) => {
      map.delete(k);
    },
    setItem: (k: string, v: string) => {
      map.set(k, String(v));
    },
    dump: () => Object.fromEntries(map.entries()),
  };
  return storage as Storage & { dump(): Record<string, string> };
}

const orig = {
  localStorage: (globalThis as { localStorage?: Storage }).localStorage,
  sessionStorage: (globalThis as { sessionStorage?: Storage }).sessionStorage,
  caches: (globalThis as { caches?: unknown }).caches,
};

function setGlobal(name: 'localStorage' | 'sessionStorage' | 'caches', value: unknown): void {
  Object.defineProperty(globalThis, name, { value, writable: true, configurable: true });
}

beforeEach(() => {
  setGlobal('localStorage', makeStorage());
  setGlobal('sessionStorage', makeStorage());
});

afterEach(() => {
  setGlobal('localStorage', orig.localStorage);
  setGlobal('sessionStorage', orig.sessionStorage);
  setGlobal('caches', orig.caches);
});

describe('clearCachesSafe · preserva l\'app-shell del Service Worker', () => {
  it('esborra només les cachés farma-sim-user-data* i conserva farma-sim-<hash>', async () => {
    const keys = [`${APP_SHELL_CACHE_PREFIX}abc123def456`, `${APP_SHELL_CACHE_PREFIX}user-data-a`, `${USER_DATA_CACHE_PREFIX}`];
    const deleted: string[] = [];
    const cacheStorage: Pick<CacheStorage, 'keys' | 'delete'> = {
      keys: async () => [...keys],
      delete: async (name: string) => {
        deleted.push(name);
        return true;
      },
    };
    const errors: string[] = [];
    const count = await clearCachesSafe(errors, cacheStorage);
    expect(errors).toEqual([]);
    expect(count).toBe(2);
    expect(deleted).toEqual([`${APP_SHELL_CACHE_PREFIX}user-data-a`, USER_DATA_CACHE_PREFIX]);
    expect(deleted).not.toContain(`${APP_SHELL_CACHE_PREFIX}abc123def456`);
  });

  it('si CacheStorage falla, ho informa a errors[] i no llança', async () => {
    const errors: string[] = [];
    const failing: Pick<CacheStorage, 'keys' | 'delete'> = {
      keys: async () => {
        throw new Error('quota');
      },
      delete: async () => true,
    };
    const count = await clearCachesSafe(errors, failing);
    expect(count).toBe(0);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Caches');
  });
});

describe('defaultPanicEnv · propagació real d\'errors', () => {
  it('clearCaches llança si CacheStorage falla', async () => {
    setGlobal('caches', {
      keys: async () => {
        throw new Error('storage bloquejat');
      },
      delete: async () => true,
    });
    await expect(defaultPanicEnv.clearCaches()).rejects.toThrow(/storage bloquejat/);
  });

  it('deleteDatabase llança si IndexedDB no es pot esborrar', async () => {
    // En un entorn sense IndexedDB (node), Dexie no pot esborrar la BD: l'error s'ha de propagar.
    await expect(defaultPanicEnv.deleteDatabase()).rejects.toThrow(/IndexedDB/);
  });

  it('executePanicRgpd amb defaultPanicEnv no reporta falsament indexedDb: true', async () => {
    setGlobal('caches', { keys: async () => [], delete: async () => true });
    const env = {
      deleteDatabase: defaultPanicEnv.deleteDatabase,
      clearLocalStorage: defaultPanicEnv.clearLocalStorage,
      clearSessionStorage: defaultPanicEnv.clearSessionStorage,
      clearCaches: defaultPanicEnv.clearCaches,
    };
    (globalThis.localStorage as Storage).setItem('k', 'v');
    (globalThis.sessionStorage as Storage).setItem(TEACHER_SESSION_KEY, '1');
    const report = await executePanicRgpd(env);
    expect(report.indexedDb).toBe(false);
    expect(report.errors.some((e) => e.includes('IndexedDB'))).toBe(true);
    expect(report.localStorage).toBe(true);
    expect(report.sessionStorage).toBe(true);
    expect(report.cachesDeleted).toBe(0);
    expect((globalThis.sessionStorage as Storage).length).toBe(0);
    expect((globalThis.localStorage as Storage).length).toBe(0);
  });
});

describe('Pànic de l\'alumne actiu vs Pànic global', () => {
  it('clearStudentLocal esborra només l\'alumne indicat (insensible a majúscules)', () => {
    const ls = globalThis.localStorage as Storage;
    const ss = globalThis.sessionStorage as Storage;
    ls.setItem(reflectionKey('A12'), 'reflexió A12');
    ls.setItem(reflectionKey('B7'), 'reflexió B7');
    ls.setItem(AUTH_STORAGE_KEY, JSON.stringify({ state: { studentId: 'A12' } }));
    ss.setItem(TEACHER_SESSION_KEY, '1');

    useMissionStore.setState({
      currentStudentId: 'A12',
      activeMissionId: 'morning-shift',
      completedMissions: ['morning-shift'],
      completedTrapCases: [],
      progressByStudent: {
        A12: { activeMissionId: 'morning-shift', completedMissions: ['morning-shift'], completedTrapCases: [] },
        B7: { activeMissionId: null, completedMissions: ['english-emergency'], completedTrapCases: [] },
      },
    });
    useAuthStore.setState({
      role: 'student_year2',
      studentId: 'A12',
      studentName: 'A',
      hasSelectedProfile: true,
      isProfileModalOpen: false,
    });

    defaultStudentPanicEnv(' a12 ').clearStudentLocal();

    expect(ls.getItem(reflectionKey('A12'))).toBeNull();
    expect(ls.getItem(reflectionKey('B7'))).toBe('reflexió B7');
    expect(ls.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(ss.getItem(TEACHER_SESSION_KEY)).toBeNull();

    const mission = useMissionStore.getState();
    expect(Object.keys(mission.progressByStudent)).toEqual(['B7']);
    expect(mission.progressByStudent.B7?.completedMissions).toEqual(['english-emergency']);
    expect(mission.currentStudentId).toBe('');
    expect(mission.completedMissions).toEqual([]);

    const auth = useAuthStore.getState();
    expect(auth.hasSelectedProfile).toBe(false);
    expect(auth.studentId).toBe('');
  });

  it('executeStudentPanic no toca mai les cachés (app-shell intacta) ni el sessionStorage', async () => {
    let cacheCalls = 0;
    setGlobal('caches', {
      keys: async () => {
        cacheCalls++;
        return [`${APP_SHELL_CACHE_PREFIX}abc123`];
      },
      delete: async () => {
        cacheCalls++;
        return true;
      },
    });
    const ss = globalThis.sessionStorage as Storage;
    ss.setItem(TEACHER_SESSION_KEY, '1');
    ss.setItem('altra-clau', 'es-preserva');

    const env = defaultStudentPanicEnv('A12');
    // L'entorn de l'alumne ni tan sols exposa l'esborrat de cachés.
    expect('clearCaches' in env).toBe(false);
    expect('clearSessionStorage' in env).toBe(false);

    const report = await executeStudentPanic('A12', env);
    // En node no hi ha IndexedDB: l'error d'aquesta part es captura i es reporta.
    expect(report.errors.some((e) => e.includes('IndexedDB (alumne)'))).toBe(true);
    expect(report.localStorage).toBe(true);
    expect(cacheCalls).toBe(0);
    // Tanca la sessió docent oberta, però no esborra la resta de sessionStorage.
    expect(ss.getItem(TEACHER_SESSION_KEY)).toBeNull();
    expect(ss.getItem('altra-clau')).toBe('es-preserva');
  });

  it('el Pànic global sí que esborra sessionStorage i només les cachés d\'usuari', async () => {
    const deleted: string[] = [];
    const present = [`${APP_SHELL_CACHE_PREFIX}abc123`, `${USER_DATA_CACHE_PREFIX}-x`];
    const cacheStorage: Pick<CacheStorage, 'keys' | 'delete'> = {
      keys: async () => [...present],
      delete: async (k: string) => {
        deleted.push(k);
        return true;
      },
    };
    setGlobal('caches', cacheStorage);
    (globalThis.localStorage as Storage).setItem('a', '1');
    (globalThis.sessionStorage as Storage).setItem(TEACHER_SESSION_KEY, '1');

    const report = await executePanicRgpd({
      deleteDatabase: async () => {},
      clearLocalStorage: defaultPanicEnv.clearLocalStorage,
      clearSessionStorage: defaultPanicEnv.clearSessionStorage,
      clearCaches: () => clearCachesSafe([], cacheStorage),
    });
    expect(report.errors).toEqual([]);
    expect(report.indexedDb).toBe(true);
    expect(report.cachesDeleted).toBe(1);
    expect(deleted).toEqual([`${USER_DATA_CACHE_PREFIX}-x`]);
    expect(deleted).not.toContain(`${APP_SHELL_CACHE_PREFIX}abc123`);
    expect((globalThis.sessionStorage as Storage).length).toBe(0);
    expect((globalThis.localStorage as Storage).length).toBe(0);
  });
});

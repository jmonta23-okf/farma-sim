import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Role } from '../types/models';

// ========== MISSION RUNNER TYPES ==========
export type MissionStep =
  | 'greeting'
  | 'interview'
  | 'dispensing'
  | 'checkout'
  | 'success'
  | 'failure';

export interface MissionRunnerState {
  step: MissionStep;
  patientResponse: string | null;
  selectedItemCn: string | null;
  feedback: string | null;
  isFailed: boolean;
  setMissionStep: (step: MissionStep) => void;
  setPatientResponse: (response: string) => void;
  selectProduct: (cn: string) => void;
  setFeedback: (msg: string) => void;
  failMission: () => void;
  resetRunner: () => void;
}

// ========== AUTH STORE (persistit a localStorage: clau 'farma-sim-auth') ==========
export interface AuthState {
  role: Role;
  studentId: string;
  studentName: string;
  /** false fins que l'alumne o el docent tria perfil al selector inicial. */
  hasSelectedProfile: boolean;
  /** Només estat de UI: no es persisteix. */
  isProfileModalOpen: boolean;
  setRole: (role: Role) => void;
  setStudent: (id: string, name: string) => void;
  selectProfile: (profile: { role: Role; studentId: string; studentName: string }) => void;
  /** Tanca la sessió actual: amaga el perfil i neteja la simulació en curs (no esborra db.actionLogs). */
  logout: () => void;
  /** Àlies de logout per al botó «Canviar d'alumne / rol». */
  switchProfile: () => void;
  openProfileModal: () => void;
  closeProfileModal: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: 'student_year2',
      studentId: '',
      studentName: '',
      hasSelectedProfile: false,
      isProfileModalOpen: false,
      setRole: (role) => set({ role }),
      setStudent: (studentId, studentName) => set({ studentId, studentName }),
      selectProfile: ({ role, studentId, studentName }) => {
        set({ role, studentId, studentName, hasSelectedProfile: true, isProfileModalOpen: false });
        // Carrega el progrés de missions/trap cases d'aquest alumne.
        useMissionStore.getState().setCurrentStudent(studentId);
      },
      logout: () => {
        clearEphemeralSession(true);
        set({ hasSelectedProfile: false, isProfileModalOpen: true });
      },
      switchProfile: () => {
        // Tanca la sessió actual (caldrà triar perfil) però NO esborra el progrés desat:
        // progressByStudent i db.actionLogs es conserven fins que l'alumne torni a entrar.
        clearEphemeralSession(false);
        set({ hasSelectedProfile: false, isProfileModalOpen: true });
      },
      openProfileModal: () => set({ isProfileModalOpen: true }),
      closeProfileModal: () => set({ isProfileModalOpen: false }),
    }),
    {
      name: 'farma-sim-auth',
      // No persistim l'estat de UI del modal ni les funcions (JSON.stringify les descarta).
      partialize: (s) => ({ ...s, isProfileModalOpen: false }),
    }
  )
);

// ========== MISSION STORE (progrés indexat per studentId; clau 'farma-sim-missions') ==========
export interface TrapCaseResult {
  trapCaseId: string;
  passed: boolean;
  score: number;
  timestamp: string;
}

export interface StudentProgress {
  activeMissionId: string | null;
  completedMissions: string[];
  completedTrapCases: TrapCaseResult[];
}

export interface MissionState {
  /** Alumne actiu (buit = cap perfil triat). */
  currentStudentId: string;
  /** Vista de l'alumne actiu (es manté sincronitzada amb progressByStudent). */
  activeMissionId: string | null;
  completedMissions: string[];
  completedTrapCases: TrapCaseResult[];
  /** Progrés desat de tots els alumnes que han fet servir aquest ordinador. */
  progressByStudent: Record<string, StudentProgress>;
  setCurrentStudent: (studentId: string) => void;
  startMission: (id: string) => void;
  completeMission: (id: string) => void;
  failMission: () => void;
  completeTrapCase: (result: TrapCaseResult) => void;
  clearStudentProgress: (studentId: string) => void;
}

function emptyProgress(): StudentProgress {
  return { activeMissionId: null, completedMissions: [], completedTrapCases: [] };
}

export const useMissionStore = create<MissionState>()(
  persist(
    (set, get) => {
      /** Aplica un canvi al progrés de l'alumne actiu i el desa al mapa per alumne. */
      const commit = (updater: (progress: StudentProgress) => StudentProgress) =>
        set((s) => {
          const sid = s.currentStudentId;
          if (!sid) return s;
          const current: StudentProgress = {
            activeMissionId: s.activeMissionId,
            completedMissions: s.completedMissions,
            completedTrapCases: s.completedTrapCases,
          };
          const next = updater(current);
          return {
            activeMissionId: next.activeMissionId,
            completedMissions: next.completedMissions,
            completedTrapCases: next.completedTrapCases,
            progressByStudent: { ...s.progressByStudent, [sid]: next },
          };
        });

      return {
        currentStudentId: '',
        activeMissionId: null,
        completedMissions: [],
        completedTrapCases: [],
        progressByStudent: {},
        setCurrentStudent: (studentId) => {
          const saved = studentId ? get().progressByStudent[studentId] ?? emptyProgress() : emptyProgress();
          set({
            currentStudentId: studentId,
            activeMissionId: saved.activeMissionId,
            completedMissions: saved.completedMissions,
            completedTrapCases: saved.completedTrapCases,
          });
        },
        startMission: (id) => commit((p) => ({ ...p, activeMissionId: id })),
        completeMission: (id) =>
          commit((p) => ({
            ...p,
            activeMissionId: null,
            completedMissions: p.completedMissions.includes(id) ? p.completedMissions : [...p.completedMissions, id],
          })),
        failMission: () => commit((p) => ({ ...p, activeMissionId: null })),
        completeTrapCase: (result) =>
          commit((p) => ({
            ...p,
            completedTrapCases: [...p.completedTrapCases.filter((r) => r.trapCaseId !== result.trapCaseId), result],
          })),
        clearStudentProgress: (studentId) =>
          set((s) => {
            const rest = { ...s.progressByStudent };
            delete rest[studentId];
            return { progressByStudent: rest };
          }),
      };
    },
    {
      name: 'farma-sim-missions',
      partialize: (s) => ({ ...s }),
      // En recarregar la pàgina, torna a carregar la vista de l'alumne actiu.
      onRehydrateStorage: () => (state) => {
        if (state?.currentStudentId) {
          state.setCurrentStudent(state.currentStudentId);
        }
      },
    }
  )
);

// ========== MISSION RUNNER STORE (per-mission step state) ==========
export const missionRunnerInitial: MissionRunnerState = {
  step: 'greeting',
  patientResponse: null,
  selectedItemCn: null,
  feedback: null,
  isFailed: false,
  setMissionStep: () => {},
  setPatientResponse: () => {},
  selectProduct: () => {},
  setFeedback: () => {},
  failMission: () => {},
  resetRunner: () => {},
};

export const useMissionRunnerStore = create<MissionRunnerState>((set) => ({
  ...missionRunnerInitial,
  setMissionStep: (step) => set({ step }),
  setPatientResponse: (response) => set({ patientResponse: response }),
  selectProduct: (cn) => set({ selectedItemCn: cn }),
  setFeedback: (msg) => set({ feedback: msg }),
  failMission: () => set({ isFailed: true, step: 'failure' }),
  resetRunner: () => set({ ...missionRunnerInitial }),
}));

// ========== SIMULATION (POS) STORE ==========
export interface TicketItem {
  drugCn: string;
  drugName: string;
  price: number;
  iva: number;
  quantity: number;
}

export interface SimulationState {
  activePatientCip: string | null;
  ticketItems: TicketItem[];
  setActivePatient: (cip: string | null) => void;
  addTicketItem: (item: TicketItem) => void;
  removeTicketItem: (cn: string) => void;
  clearTicket: () => void;
}

export const useSimulationStore = create<SimulationState>((set) => ({
  activePatientCip: null,
  ticketItems: [],
  setActivePatient: (cip) => set({ activePatientCip: cip }),
  addTicketItem: (item) =>
    set((s) => ({ ticketItems: [...s.ticketItems, item] })),
  removeTicketItem: (cn) =>
    set((s) => ({ ticketItems: s.ticketItems.filter((i) => i.drugCn !== cn) })),
  clearTicket: () => set({ ticketItems: [], activePatientCip: null }),
}));

// ========== EXPORT STORE ==========
export interface ExportState {
  exportFormat: 'json' | 'csv';
  setExportFormat: (format: 'json' | 'csv') => void;
}

export const useExportStore = create<ExportState>((set) => ({
  exportFormat: 'json',
  setExportFormat: (format) => set({ exportFormat: format }),
}));

// ========== SESSIÓ EFÍMERA ==========
/**
 * Neteja l'estat de la sessió en curs: tiquet del TPV, pacient actiu, estat del
 * runner de missions i, si `includeProgress`, també la vista de progrés (logout).
 * NO esborra res de `db.actionLogs` ni de `progressByStudent` (els registres es conserven).
 */
function clearEphemeralSession(includeProgress: boolean) {
  useSimulationStore.getState().clearTicket();
  useSimulationStore.getState().setActivePatient(null);
  useMissionRunnerStore.getState().resetRunner();
  if (includeProgress) {
    useMissionStore.getState().setCurrentStudent('');
  }
}

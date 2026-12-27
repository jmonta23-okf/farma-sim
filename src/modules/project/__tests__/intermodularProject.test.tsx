import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '../../../app/i18n';
import { useAuthStore, useMissionStore } from '../../../app/store';
import IntermodularProject from '../IntermodularProject';

function renderProject(): string {
  useAuthStore.setState({
    role: 'student_year2',
    studentId: 'A12',
    studentName: 'Alumne Dotze',
    hasSelectedProfile: true,
    isProfileModalOpen: false,
  });
  useMissionStore.setState({
    currentStudentId: 'A12',
    activeMissionId: null,
    completedMissions: [],
    completedTrapCases: [],
    progressByStudent: {},
  });
  return renderToString(
    <MemoryRouter initialEntries={['/project']}>
      <Routes>
        <Route path="/project" element={<IntermodularProject />} />
      </Routes>
    </MemoryRouter>
  ).replace(/<!--[\s\S]*?-->/g, '');
}

describe('/project (IntermodularProject) · evidències reals i smoke SSR', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renderitza els 5 passos sense evidències (0/5) i amb el requisit pendent', () => {
    const html = renderProject();
    expect(html).toContain('Projecte Intermodular');
    expect(html).toContain('Recepció de comanda urgent amb cadena de fred');
    expect(html).toContain('Preparació de fórmula magistral (Solució de Iode 2 %)');
    expect(html).toContain('Classificació de residus al Punt SIGRE');
    expect(html).toContain('0/5');
    expect(html).toContain('Requisit pendent:');
    expect(html).toContain('Realitzar activitat');
  });

  it('NO hi ha cap botó manual de «Completar pas» ni registre de passos manual', () => {
    const html = renderProject();
    expect(html).not.toContain('>Completar<');
    expect(html).not.toContain('Completar pas');
  });

  it('un localStorage antic amb 5/5 a intermodular-progress NO marca cap pas com a completat', () => {
    const legacyAllDone = [
      { id: 'step-1', completed: true, icon: { type: 'Package', key: null, ref: null, props: { size: 20 } } },
      { id: 'step-2', completed: true },
      { id: 'step-3', completed: true },
      { id: 'step-4', completed: true },
      { id: 'step-5', completed: true },
    ];
    const mem = new Map<string, string>([['intermodular-progress', JSON.stringify(legacyAllDone)]]);
    const shim = {
      getItem: (k: string) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k: string, v: string) => {
        mem.set(k, String(v));
      },
      removeItem: (k: string) => {
        mem.delete(k);
      },
      clear: () => mem.clear(),
    };
    vi.stubGlobal('localStorage', shim);

    const html = renderProject();
    expect(html).toContain('0/5');
    expect(html).not.toContain('Completat amb evidència real');
    expect(html).not.toContain('Projecte Completat!');
    expect(html).toContain('Realitzar activitat');
  });

  it('un valor corromput ({type,key,ref,props}) a intermodular-progress no fa petar la pàgina', () => {
    vi.stubGlobal(
      'localStorage',
      {
        getItem: () => JSON.stringify({ type: 'Package', key: null, ref: null, props: { size: 20 } }),
        setItem: () => undefined,
        removeItem: () => undefined,
        clear: () => undefined,
      }
    );
    const html = renderProject();
    expect(html).toContain('Projecte Intermodular');
    expect(html).toContain('0/5');
  });

  it('per a 1r curs, el pas 2 mostra la nota de 2n curs en lloc del botó d\'activitat', () => {
    // En SSR, zustand serveix l'estat INICIAL (getInitialState()). Mutem temporalment el seu rol.
    const initial = useAuthStore.getInitialState();
    const prevRole = initial.role;
    Object.assign(initial, { role: 'student_year1' });
    try {
      const html = renderToString(
        <MemoryRouter initialEntries={['/project']}>
          <Routes>
            <Route path="/project" element={<IntermodularProject />} />
          </Routes>
        </MemoryRouter>
      ).replace(/<!--[\s\S]*?-->/g, '');
      expect(html).toContain('Aquest pas correspon a un mòdul de 2n curs');
    } finally {
      Object.assign(initial, { role: prevRole });
    }
  });
});

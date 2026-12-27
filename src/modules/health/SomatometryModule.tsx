import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, Ruler, Calculator, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';

interface VitalSigns {
  systolic: string;
  diastolic: string;
  heartRate: string;
  temperature: string;
  oxygenSat: string;
}

interface Somatometry {
  weight: string;
  height: string;
  waist: string;
}

type BpCategory = 'optimal' | 'normal' | 'high-normal' | 'hypertension1' | 'hypertension2' | 'hypertension3' | 'hypotension';
type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obesity1' | 'obesity2' | 'obesity3';

function classifyBp(sys: number, dia: number): { category: BpCategory; label: string; color: string } {
  if (sys < 90 || dia < 60) return { category: 'hypotension', label: 'Hipotensió', color: 'text-blue-600 bg-blue-50' };
  if (sys < 120 && dia < 80) return { category: 'optimal', label: 'Òptima', color: 'text-green-700 bg-green-50' };
  if (sys < 130 && dia < 85) return { category: 'normal', label: 'Normal', color: 'text-green-600 bg-green-50' };
  if (sys < 140 && dia < 90) return { category: 'high-normal', label: 'Normal-alta', color: 'text-yellow-700 bg-yellow-50' };
  if (sys < 160 && dia < 100) return { category: 'hypertension1', label: 'HTA Grau 1', color: 'text-orange-700 bg-orange-50' };
  if (sys < 180 && dia < 110) return { category: 'hypertension2', label: 'HTA Grau 2', color: 'text-red-600 bg-red-50' };
  return { category: 'hypertension3', label: 'HTA Grau 3', color: 'text-red-800 bg-red-100' };
}

function classifyBmi(bmi: number): { category: BmiCategory; label: string; color: string } {
  if (bmi < 18.5) return { category: 'underweight', label: 'Infrapès', color: 'text-blue-600 bg-blue-50' };
  if (bmi < 25) return { category: 'normal', label: 'Normopès', color: 'text-green-700 bg-green-50' };
  if (bmi < 30) return { category: 'overweight', label: 'Sobrepès', color: 'text-yellow-700 bg-yellow-50' };
  if (bmi < 35) return { category: 'obesity1', label: 'Obesitat Grau I', color: 'text-orange-700 bg-orange-50' };
  if (bmi < 40) return { category: 'obesity2', label: 'Obesitat Grau II', color: 'text-red-600 bg-red-50' };
  return { category: 'obesity3', label: 'Obesitat Grau III (Mòrbida)', color: 'text-red-800 bg-red-100' };
}

export default function SomatometryModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const [registered, setRegistered] = useState(false);

  const [vitals, setVitals] = useState<VitalSigns>({
    systolic: '',
    diastolic: '',
    heartRate: '',
    temperature: '',
    oxygenSat: '',
  });

  const [somato, setSomato] = useState<Somatometry>({
    weight: '',
    height: '',
    waist: '',
  });

  const bmi = useMemo(() => {
    const w = parseFloat(somato.weight);
    const h = parseFloat(somato.height) / 100; // cm to m
    if (!w || !h || h <= 0) return null;
    return w / (h * h);
  }, [somato.weight, somato.height]);

  const bmiClass = bmi ? classifyBmi(bmi) : null;

  const bpClass = useMemo(() => {
    const sys = parseFloat(vitals.systolic);
    const dia = parseFloat(vitals.diastolic);
    if (!sys || !dia) return null;
    return classifyBp(sys, dia);
  }, [vitals.systolic, vitals.diastolic]);

  const hr = parseFloat(vitals.heartRate);
  const hrClass = hr
    ? hr < 60
      ? { label: 'Bradicàrdia', color: 'text-blue-600 bg-blue-50' }
      : hr > 100
      ? { label: 'Taquicàrdia', color: 'text-red-600 bg-red-50' }
      : { label: 'Normal', color: 'text-green-700 bg-green-50' }
    : null;

  const temp = parseFloat(vitals.temperature);
  const tempClass = temp
    ? temp < 36
      ? { label: 'Hipotèrmia', color: 'text-blue-600 bg-blue-50' }
      : temp > 37.5
      ? { label: 'Febrícula', color: 'text-yellow-700 bg-yellow-50' }
      : temp > 38
      ? { label: 'Febrícula/Febrícula', color: 'text-orange-700 bg-orange-50' }
      : { label: 'Normal', color: 'text-green-700 bg-green-50' }
    : null;

  const o2 = parseFloat(vitals.oxygenSat);
  const o2Class = o2
    ? o2 < 90
      ? { label: 'Hipoxèmia greu', color: 'text-red-700 bg-red-100' }
      : o2 < 94
      ? { label: 'Hipoxèmia lleu', color: 'text-orange-700 bg-orange-50' }
      : { label: 'Normal', color: 'text-green-700 bg-green-50' }
    : null;

  const handleRegister = async () => {
    if (bmi === null || !bmiClass) return;
    const bpText = bpClass ? ` — TA: ${bpClass.label}` : '';
    await logAction(
      studentId,
      'health',
      'imc_assessment',
      `Valoració somatomètrica: IMC ${bmi.toFixed(1)} kg/m² (${bmiClass.label})${bpText}`,
      false
    );
    setRegistered(true);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        🩺 {t('health.title')} — Constants Vitals i Somatometria
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ─── CONSTANTS VITALS ─── */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Activity size={20} className="text-alert-red" />
            Constants Vitals
          </h2>

          <div className="space-y-4">
            {/* Tensió Arterial */}
            <fieldset className="border border-gray-200 rounded-lg p-4">
              <legend className="text-sm font-semibold text-gray-700 px-2">Tensió Arterial (mmHg)</legend>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 block mb-1">Sistòlica</label>
                  <input
                    type="number"
                    min={60}
                    max={250}
                    value={vitals.systolic}
                    onChange={(e) => setVitals((v) => ({ ...v, systolic: e.target.value }))}
                    placeholder="120"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
                  />
                </div>
                <span className="text-gray-400 text-lg mt-5">/</span>
                <div className="flex-1">
                  <label className="text-xs text-gray-500 block mb-1">Diastòlica</label>
                  <input
                    type="number"
                    min={40}
                    max={150}
                    value={vitals.diastolic}
                    onChange={(e) => setVitals((v) => ({ ...v, diastolic: e.target.value }))}
                    placeholder="80"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
                  />
                </div>
              </div>
              {bpClass && (
                <div className={`mt-2 inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${bpClass.color}`}>
                  {bpClass.category === 'optimal' || bpClass.category === 'normal' ? (
                    <CheckCircle size={12} />
                  ) : (
                    <AlertTriangle size={12} />
                  )}
                  {bpClass.label}
                </div>
              )}
            </fieldset>

            {/* Freqüència Cardíaca */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Freqüència Cardíaca (bpm)</label>
              <input
                type="number"
                min={30}
                max={220}
                value={vitals.heartRate}
                onChange={(e) => setVitals((v) => ({ ...v, heartRate: e.target.value }))}
                placeholder="72"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
              />
              {hrClass && (
                <span className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${hrClass.color}`}>
                  {hrClass.label} ({hr} bpm)
                </span>
              )}
            </div>

            {/* Temperatura */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Temperatura (°C)</label>
              <input
                type="number"
                min={34}
                max={42}
                step={0.1}
                value={vitals.temperature}
                onChange={(e) => setVitals((v) => ({ ...v, temperature: e.target.value }))}
                placeholder="36.5"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
              />
              {tempClass && (
                <span className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${tempClass.color}`}>
                  {tempClass.label} ({temp}°C)
                </span>
              )}
            </div>

            {/* Saturació O₂ */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Saturació O₂ (%)</label>
              <input
                type="number"
                min={50}
                max={100}
                value={vitals.oxygenSat}
                onChange={(e) => setVitals((v) => ({ ...v, oxygenSat: e.target.value }))}
                placeholder="98"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
              />
              {o2Class && (
                <span className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${o2Class.color}`}>
                  {o2Class.label} ({o2}%)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ─── SOMATOMETRIA ─── */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Ruler size={20} className="text-clinical-blue" />
            Somatometria
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Pes (kg)</label>
              <input
                type="number"
                min={20}
                max={300}
                step={0.1}
                value={somato.weight}
                onChange={(e) => setSomato((s) => ({ ...s, weight: e.target.value }))}
                placeholder="70"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Alçada (cm)</label>
              <input
                type="number"
                min={50}
                max={250}
                step={0.1}
                value={somato.height}
                onChange={(e) => setSomato((s) => ({ ...s, height: e.target.value }))}
                placeholder="170"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Perímetre abdominal (cm) — opcional</label>
              <input
                type="number"
                min={40}
                max={200}
                step={0.1}
                value={somato.waist}
                onChange={(e) => setSomato((s) => ({ ...s, waist: e.target.value }))}
                placeholder="85"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-farma-green focus:outline-none"
              />
            </div>

            {/* BMI Result */}
            {bmi !== null && bmiClass && (
              <div className={`mt-4 p-4 rounded-lg border ${bmiClass.color} border-current/20`}>
                <div className="flex items-center gap-2 mb-2">
                  <Calculator size={18} />
                  <span className="font-bold text-lg">IMC: {bmi.toFixed(1)} kg/m²</span>
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-sm font-semibold ${bmiClass.color}`}>
                  {bmiClass.category === 'normal' ? (
                    <CheckCircle size={14} />
                  ) : (
                    <AlertTriangle size={14} />
                  )}
                  {bmiClass.label}
                </span>

                {/* BMI Scale */}
                <div className="mt-3">
                  <div className="flex h-3 rounded-full overflow-hidden">
                    <div className="bg-blue-300 flex-[18.5]" title="Infrapès (<18.5)" />
                    <div className="bg-green-400 flex-[6.5]" title="Normal (18.5-25)" />
                    <div className="bg-yellow-400 flex-[5]" title="Sobrepès (25-30)" />
                    <div className="bg-orange-400 flex-[5]" title="Obesitat I (30-35)" />
                    <div className="bg-red-400 flex-[5]" title="Obesitat II (35-40)" />
                    <div className="bg-red-700 flex-[10]" title="Obesitat III (>40)" />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                    <span>18.5</span>
                    <span>25</span>
                    <span>30</span>
                    <span>35</span>
                    <span>40</span>
                  </div>
                  {bmi >= 10 && bmi <= 50 && (
                    <div
                      className="relative h-0"
                      style={{ marginLeft: `${Math.min(((bmi - 10) / 40) * 100, 100)}%` }}
                    >
                      <div className="absolute -top-1 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-800" />
                    </div>
                  )}
                </div>

                {/* Waist interpretation */}
                {somato.waist && parseFloat(somato.waist) > 0 && (
                  <div className="mt-3 text-xs">
                    <span className="font-semibold">Perímetre abdominal:</span>{' '}
                    {parseFloat(somato.waist) > 102
                      ? '⚠️ Risc cardiovascular elevat (home >102cm)'
                      : parseFloat(somato.waist) > 88
                      ? '⚠️ Risc cardiovascular elevat (dona >88cm)'
                      : '✅ Dins dels paràmetres normals'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Registre de la valoració (log d'avaluació) */}
          {bmi !== null && bmiClass && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleRegister()}
                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-farma-green text-white hover:bg-farma-green-dark"
              >
                Registrar valoració
              </button>
              {registered && (
                <span className="text-xs text-farma-green">
                  Valoració registrada al registre d&apos;activitat.
                </span>
              )}
            </div>
          )}

          {/* Reference table */}
          <div className="mt-6 border-t border-gray-200 pt-4">
            <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Taula de referència IMC (OMS)</h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500">
                  <th className="text-left py-1">Categoria</th>
                  <th className="text-right py-1">IMC (kg/m²)</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr><td className="py-0.5">Infrapès</td><td className="text-right font-mono">&lt; 18.5</td></tr>
                <tr><td className="py-0.5 font-semibold text-green-700">Normal</td><td className="text-right font-mono">18.5 – 24.9</td></tr>
                <tr><td className="py-0.5">Sobrepès</td><td className="text-right font-mono">25.0 – 29.9</td></tr>
                <tr><td className="py-0.5">Obesitat I</td><td className="text-right font-mono">30.0 – 34.9</td></tr>
                <tr><td className="py-0.5">Obesitat II</td><td className="text-right font-mono">35.0 – 39.9</td></tr>
                <tr><td className="py-0.5">Obesitat III</td><td className="text-right font-mono">≥ 40.0</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

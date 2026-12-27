import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Beaker, Droplet, CheckCircle, AlertTriangle } from 'lucide-react';

interface Liquid {
  id: string;
  name: string;
  color: string;
  volume: number; // ml
  icon: string;
}

interface LiquidSimulationProps {
  targetVolume: number;
  targetLiquid: string;
  targetColor: string;
  availableLiquids: Liquid[];
  onComplete: (success: boolean, volume: number) => void;
}

export default function LiquidSimulation({
  targetVolume,
  targetLiquid,
  targetColor,
  availableLiquids,
  onComplete,
}: LiquidSimulationProps) {
  const { t } = useTranslation();
  const [selectedLiquid, setSelectedLiquid] = useState<Liquid | null>(null);
  const [currentVolume, setCurrentVolume] = useState(0);
  const [isPouring, setIsPouring] = useState(false);

  const handlePourStart = () => {
    if (!selectedLiquid) return;
    setIsPouring(true);
    
    const interval = setInterval(() => {
      setCurrentVolume((prev) => {
        const newVolume = prev + 2;
        if (newVolume >= selectedLiquid.volume) {
          clearInterval(interval);
          setIsPouring(false);
          
          const isCorrectLiquid = selectedLiquid.name === targetLiquid;
          const volumeDiff = Math.abs(newVolume - targetVolume);
          const isVolumeCorrect = volumeDiff <= targetVolume * 0.05; // ±5% tolerància
          
          onComplete(isCorrectLiquid && isVolumeCorrect, newVolume);
          return newVolume;
        }
        return newVolume;
      });
    }, 100);
  };

  const handlePourStop = () => {
    setIsPouring(false);
    const isCorrectLiquid = selectedLiquid?.name === targetLiquid;
    const volumeDiff = Math.abs(currentVolume - targetVolume);
    const isVolumeCorrect = volumeDiff <= targetVolume * 0.05;
    onComplete(isCorrectLiquid && isVolumeCorrect, currentVolume);
  };

  const fillPercentage = Math.min((currentVolume / targetVolume) * 100, 100);
  const isCorrectLiquid = selectedLiquid?.name === targetLiquid;
  const volumeDiff = Math.abs(currentVolume - targetVolume);
  const isVolumeCorrect = volumeDiff <= targetVolume * 0.05;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
        <Beaker className="text-clinical-blue" size={24} />
        {t('laboratory.liquidSimulation', 'Simulació d\'Abocament de Líquids')}
      </h3>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <p className="text-sm text-gray-700 mb-2">
          <strong>Objectiu:</strong> Abocar {targetVolume}ml de {targetLiquid}
        </p>
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-full border-2 border-gray-300"
            style={{ backgroundColor: targetColor }}
          />
          <span className="text-sm text-gray-600">Color esperat: {targetColor}</span>
        </div>
      </div>

      {/* Selecció de líquid */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">
          Selecciona el líquid:
        </label>
        <div className="grid grid-cols-2 gap-2">
          {availableLiquids.map((liquid) => (
            <button
              key={liquid.id}
              onClick={() => setSelectedLiquid(liquid)}
              disabled={currentVolume > 0}
              className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                selectedLiquid?.id === liquid.id
                  ? 'border-clinical-blue bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              } disabled:opacity-50`}
            >
              <div
                className="w-8 h-8 rounded-full border-2 border-gray-300"
                style={{ backgroundColor: liquid.color }}
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{liquid.name}</p>
                <p className="text-xs text-gray-500">{liquid.volume}ml disponibles</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Visualització de l'abocament */}
      {selectedLiquid && (
        <div className="space-y-4">
          <div className="relative h-64 bg-gradient-to-b from-blue-50 to-blue-100 rounded-lg border-2 border-gray-300 overflow-hidden">
            {/* Líquid abocat */}
            <div
              className="absolute bottom-0 left-0 right-0 transition-all duration-300"
              style={{
                height: `${fillPercentage}%`,
                backgroundColor: selectedLiquid.color,
                opacity: 0.8,
              }}
            />
            
            {/* Marques de volum */}
            <div className="absolute inset-0 pointer-events-none">
              {[25, 50, 75, 100].map((mark) => (
                <div
                  key={mark}
                  className="absolute left-0 right-0 border-t border-gray-400 border-dashed"
                  style={{ bottom: `${mark}%` }}
                >
                  <span className="absolute left-2 -top-2 text-xs text-gray-600 bg-white px-1">
                    {(targetVolume * mark) / 100}ml
                  </span>
                </div>
              ))}
            </div>

            {/* Indicador de volum actual */}
            <div className="absolute top-4 right-4 bg-white rounded-lg px-3 py-2 shadow-md">
              <p className="text-2xl font-bold text-gray-900">
                {currentVolume.toFixed(1)}ml
              </p>
              <p className="text-xs text-gray-500">de {targetVolume}ml</p>
            </div>

            {/* Efecte d'abocament */}
            {isPouring && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-full">
                <div
                  className="w-full h-full animate-pulse"
                  style={{
                    backgroundColor: selectedLiquid.color,
                    opacity: 0.6,
                  }}
                />
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <button
              onMouseDown={handlePourStart}
              onMouseUp={handlePourStop}
              onMouseLeave={handlePourStop}
              disabled={currentVolume >= targetVolume}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
                isPouring
                  ? 'bg-blue-600 text-white animate-pulse'
                  : currentVolume >= targetVolume
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-clinical-blue text-white hover:bg-blue-600'
              }`}
            >
              <Droplet size={20} />
              {isPouring ? 'Abocant...' : currentVolume >= targetVolume ? 'Completat' : 'Mantenir per abocar'}
            </button>

            {currentVolume > 0 && (
              <button
                onClick={() => {
                  setCurrentVolume(0);
                  setSelectedLiquid(null);
                }}
                className="px-4 py-3 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 font-semibold"
              >
                Reiniciar
              </button>
            )}
          </div>

          {/* Validació */}
          {currentVolume > 0 && !isPouring && (
            <div
              className={`p-4 rounded-lg border-2 ${
                isCorrectLiquid && isVolumeCorrect
                  ? 'bg-green-50 border-green-400'
                  : 'bg-red-50 border-red-400'
              }`}
            >
              <div className="flex items-start gap-2">
                {isCorrectLiquid && isVolumeCorrect ? (
                  <>
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="font-semibold text-green-800">Correcte!</p>
                      <p className="text-sm text-green-700">
                        Líquid i volum correctes.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="font-semibold text-red-800">Incorrecte</p>
                      {!isCorrectLiquid && (
                        <p className="text-sm text-red-700">
                          Líquid incorrecte. Has seleccionat {selectedLiquid.name} en lloc de {targetLiquid}.
                        </p>
                      )}
                      {!isVolumeCorrect && (
                        <p className="text-sm text-red-700">
                          Volum incorrecte. Has abocat {currentVolume.toFixed(1)}ml en lloc de {targetVolume}ml (±5%).
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

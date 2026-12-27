import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FlaskConical, Play, RotateCcw, CheckCircle, AlertTriangle } from 'lucide-react';

interface Reactant {
  id: string;
  name: string;
  color: string;
  icon: string;
}

interface Reaction {
  id: string;
  name: string;
  description: string;
  reactants: string[]; // IDs dels reactius necessaris
  resultColor: string;
  resultName: string;
  effect: 'color_change' | 'effervescence' | 'precipitate' | 'temperature';
  expectedTemperature?: number;
}

interface ReactionSimulatorProps {
  availableReactants: Reactant[];
  reactions: Reaction[];
  onComplete: (success: boolean, reactionId?: string) => void;
}

export default function ReactionSimulator({
  availableReactants,
  reactions,
  onComplete,
}: ReactionSimulatorProps) {
  const { t } = useTranslation();
  const [selectedReactants, setSelectedReactants] = useState<string[]>([]);
  const [isReacting, setIsReacting] = useState(false);
  const [reactionProgress, setReactionProgress] = useState(0);
  const [currentReaction, setCurrentReaction] = useState<Reaction | null>(null);
  const [reactionResult, setReactionResult] = useState<'success' | 'error' | null>(null);
  const [temperature, setTemperature] = useState(20);

  const toggleReactant = (id: string) => {
    setSelectedReactants((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const findMatchingReaction = (): Reaction | undefined => {
    return reactions.find(
      (reaction) =>
        reaction.reactants.length === selectedReactants.length &&
        reaction.reactants.every((r) => selectedReactants.includes(r))
    );
  };

  const startReaction = () => {
    const reaction = findMatchingReaction();
    if (!reaction) {
      setReactionResult('error');
      return;
    }

    setIsReacting(true);
    setCurrentReaction(reaction);
    setReactionProgress(0);

    const interval = setInterval(() => {
      setReactionProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsReacting(false);
          setReactionResult('success');
          onComplete(true, reaction.id);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const resetReaction = () => {
    setSelectedReactants([]);
    setIsReacting(false);
    setReactionProgress(0);
    setCurrentReaction(null);
    setReactionResult(null);
    setTemperature(20);
  };

  useEffect(() => {
    if (isReacting && currentReaction?.effect === 'temperature' && currentReaction.expectedTemperature) {
      const targetTemp = currentReaction.expectedTemperature;
      const tempInterval = setInterval(() => {
        setTemperature((prev) => {
          if (prev >= targetTemp) {
            clearInterval(tempInterval);
            return targetTemp;
          }
          return prev + 1;
        });
      }, 50);
      return () => clearInterval(tempInterval);
    }
  }, [isReacting, currentReaction]);

  const getReactantColor = (id: string) => {
    return availableReactants.find((r) => r.id === id)?.color || '#gray-300';
  };

  const getMixtureColor = () => {
    if (selectedReactants.length === 0) return '#f3f4f6';
    if (currentReaction && reactionProgress > 0) {
      return currentReaction.resultColor;
    }
    // Mescla simple de colors
    const colors = selectedReactants.map(getReactantColor);
    return colors[0] || '#f3f4f6';
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
        <FlaskConical className="text-clinical-blue" size={24} />
        {t('laboratory.reactionSimulator', 'Simulador de Reaccions Químiques')}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Selecció de reactius */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">
            Selecciona els reactius:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {availableReactants.map((reactant) => (
              <button
                key={reactant.id}
                onClick={() => toggleReactant(reactant.id)}
                disabled={isReacting}
                className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                  selectedReactants.includes(reactant.id)
                    ? 'border-clinical-blue bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                } disabled:opacity-50`}
              >
                <span className="text-2xl">{reactant.icon}</span>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-gray-800">{reactant.name}</p>
                </div>
                <div
                  className="w-6 h-6 rounded-full border-2 border-gray-300"
                  style={{ backgroundColor: reactant.color }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Visualització de la reacció */}
        <div className="space-y-4">
          <div className="relative bg-gradient-to-b from-gray-50 to-gray-100 rounded-lg border-2 border-gray-300 p-6">
            {/* Vas de precipitats */}
            <div className="relative mx-auto w-48 h-64 bg-white border-4 border-gray-400 rounded-b-3xl overflow-hidden">
              {/* Líquid */}
              <div
                className="absolute bottom-0 left-0 right-0 transition-all duration-500"
                style={{
                  height: '60%',
                  backgroundColor: getMixtureColor(),
                  opacity: 0.8,
                }}
              />

              {/* Efecte d'efervescència */}
              {isReacting && currentReaction?.effect === 'effervescence' && (
                <div className="absolute inset-0 pointer-events-none">
                  {Array.from({ length: 20 }, (_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 bg-white rounded-full animate-bounce"
                      style={{
                        left: `${(i * 37) % 80 + 10}%`,
                        bottom: `${(i * 13) % 40 + 10}%`,
                        animationDelay: `${((i * 7) % 20) / 10}s`,
                        animationDuration: `${((i * 5) % 10) / 10 + 1}s`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Efecte de precipitat */}
              {isReacting && currentReaction?.effect === 'precipitate' && reactionProgress > 50 && (
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-amber-700 opacity-80" />
              )}

              {/* Indicador de temperatura */}
              {currentReaction?.effect === 'temperature' && (
                <div className="absolute top-4 right-4 bg-white rounded-lg px-3 py-2 shadow-md">
                  <p className="text-lg font-bold text-gray-900">
                    {temperature.toFixed(1)}°C
                  </p>
                </div>
              )}

              {/* Barra de progrés */}
              {isReacting && (
                <div className="absolute top-4 left-4 bg-white rounded-lg px-3 py-2 shadow-md">
                  <p className="text-xs text-gray-600">Progrés</p>
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-clinical-blue transition-all duration-100"
                      style={{ width: `${reactionProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Reactius seleccionats */}
            {selectedReactants.length > 0 && (
              <div className="mt-4 flex items-center justify-center gap-2">
                {selectedReactants.map((id) => {
                  const reactant = availableReactants.find((r) => r.id === id);
                  return reactant ? (
                    <div
                      key={id}
                      className="flex items-center gap-1 px-2 py-1 bg-white rounded border border-gray-300"
                    >
                      <span>{reactant.icon}</span>
                      <span className="text-xs font-medium">{reactant.name}</span>
                    </div>
                  ) : null;
                })}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={startReaction}
              disabled={selectedReactants.length === 0 || isReacting}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
                isReacting
                  ? 'bg-blue-600 text-white animate-pulse'
                  : selectedReactants.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-clinical-blue text-white hover:bg-blue-600'
              }`}
            >
              <Play size={20} />
              {isReacting ? 'Reaccionant...' : 'Iniciar Reacció'}
            </button>

            {(selectedReactants.length > 0 || reactionResult) && (
              <button
                type="button"
                onClick={resetReaction}
                aria-label={t('laboratory.resetReaction')}
                title={t('laboratory.resetReaction')}
                className="px-4 py-3 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 font-semibold"
              >
                <RotateCcw size={20} />
              </button>
            )}
          </div>

          {/* Resultat */}
          {reactionResult && (
            <div
              className={`p-4 rounded-lg border-2 ${
                reactionResult === 'success'
                  ? 'bg-green-50 border-green-400'
                  : 'bg-red-50 border-red-400'
              }`}
            >
              <div className="flex items-start gap-2">
                {reactionResult === 'success' ? (
                  <>
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="font-semibold text-green-800">Reacció correcta!</p>
                      <p className="text-sm text-green-700">
                        Has obtingut: {currentReaction?.resultName}
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        {currentReaction?.description}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="font-semibold text-red-800">Reacció incorrecta</p>
                      <p className="text-sm text-red-700">
                        La combinació de reactius no produeix cap reacció vàlida.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

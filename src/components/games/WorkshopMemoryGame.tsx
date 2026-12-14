import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FamilyMember } from '../../config/familyMembers';
import { audioEngine } from '../../services/audioEngine';

interface WorkshopMemoryGameProps {
  player: FamilyMember;
  onFinish: (points: number) => void;
  onBackToHub: () => void;
}

interface MemoryCard {
  id: number;
  symbol: string;
  label: string;
  flipped: boolean;
  matched: boolean;
}

const CARD_PAIRS = [
  { symbol: '🎄', label: 'Pino navideño' },
  { symbol: '🎁', label: 'Regalo' },
  { symbol: '⛄', label: 'Muñeco de nieve' },
  { symbol: '🦌', label: 'Reno' },
  { symbol: '🔔', label: 'Campana' },
  { symbol: '🍪', label: 'Galleta' },
];

const GAME_DURATION = 30;

function createShuffledDeck(): MemoryCard[] {
  const doubled = [...CARD_PAIRS, ...CARD_PAIRS].map((item, index) => ({
    id: index,
    symbol: item.symbol,
    label: item.label,
    flipped: false,
    matched: false,
  }));

  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function WorkshopMemoryGame({
  player,
  onFinish,
  onBackToHub,
}: WorkshopMemoryGameProps) {
  const [cards, setCards] = useState<MemoryCard[]>(() => createShuffledDeck());
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [finalPoints, setFinalPoints] = useState(0);
  const [phase, setPhase] = useState<'PLAYING' | 'GAME_OVER'>('PLAYING');
  const [runId, setRunId] = useState(0);

  const reportedRef = useRef(false);
  const matchedPairsRef = useRef(0);
  const timeLeftRef = useRef(GAME_DURATION);

  // Reinicio y contador de 30s
  useEffect(() => {
    reportedRef.current = false;
    matchedPairsRef.current = 0;
    timeLeftRef.current = GAME_DURATION;
    setCards(createShuffledDeck());
    setSelectedIds([]);
    setIsChecking(false);
    setMatchedPairs(0);
    setFinalPoints(0);
    setTimeLeft(GAME_DURATION);
    setPhase('PLAYING');

    const start = performance.now();
    const timer = window.setInterval(() => {
      if (matchedPairsRef.current >= CARD_PAIRS.length) {
        window.clearInterval(timer);
        return;
      }
      const elapsed = Math.floor((performance.now() - start) / 1000);
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      timeLeftRef.current = remaining;
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        const earned = matchedPairsRef.current * 15;
        setFinalPoints(earned);
        setPhase('GAME_OVER');
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, [runId]);

  // Reportar puntos al terminar
  useEffect(() => {
    if (phase === 'GAME_OVER' && !reportedRef.current) {
      reportedRef.current = true;
      audioEngine.playGameOver();
      onFinish(finalPoints);
    }
  }, [phase, finalPoints, onFinish]);

  const handleCardClick = (cardId: number) => {
    if (phase !== 'PLAYING' || isChecking) return;
    const clicked = cards.find((c) => c.id === cardId);
    if (!clicked || clicked.flipped || clicked.matched) return;

    audioEngine.playCardFlip();
    const nextCards = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    const nextSelected = [...selectedIds, cardId];
    setCards(nextCards);
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      setIsChecking(true);
      const [firstId, secondId] = nextSelected;
      const first = nextCards.find((c) => c.id === firstId);
      const second = nextCards.find((c) => c.id === secondId);

      if (first && second && first.symbol === second.symbol) {
        window.setTimeout(() => {
          audioEngine.playMatchFound();
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
            )
          );
          setSelectedIds([]);
          setIsChecking(false);

          const nextPairs = matchedPairsRef.current + 1;
          matchedPairsRef.current = nextPairs;
          setMatchedPairs(nextPairs);

          if (nextPairs === CARD_PAIRS.length) {
            // 90 pts base por los 6 pares + bono de velocidad (5 pts por segundo sobrante)
            const speedBonus = timeLeftRef.current * 5;
            setFinalPoints(nextPairs * 15 + speedBonus);
            setPhase('GAME_OVER');
          }
        }, 260);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
            )
          );
          setSelectedIds([]);
          setIsChecking(false);
        }, 620);
      }
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* HUD */}
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#13233A] px-4 py-2.5 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[#D9CDB8]">Pares:</span>
          <span className="font-mono tabular-nums text-lg font-bold text-[#F4C95D]">
            {matchedPairs}/{CARD_PAIRS.length}
          </span>
        </div>
        <div className="hidden text-xs font-medium text-[#D9CDB8] sm:block">
          ¡Entre más rápido termines, más puntos ganas!
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#D9CDB8]">Tiempo:</span>
          <span
            className={`font-mono tabular-nums text-lg font-bold ${
              timeLeft <= 6 ? 'text-[#F87171]' : 'text-[#FAF5EC]'
            }`}
          >
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Tablero 4x3 (12 cartas) */}
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0F241D] p-3.5 sm:p-5">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
          {cards.map((card) => {
            const isRevealed = card.flipped || card.matched;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card.id)}
                disabled={isRevealed || isChecking}
                aria-label={isRevealed ? card.label : 'Voltear carta'}
                className="perspective-1000 h-[84px] w-full focus-visible:outline-2 focus-visible:outline-[#F4C95D] sm:h-[98px]"
              >
                <div
                  className={`transform-style-3d relative h-full w-full transition-transform duration-300 ${
                    isRevealed ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Reverso festivo */}
                  <div className="backface-hidden absolute inset-0 flex items-center justify-center rounded-xl border-2 border-[#E8A838]/60 bg-gradient-to-br from-[#C62828] to-[#8B1A1A] shadow-md">
                    <span className="text-xl text-[#F4D58D] opacity-90">❄</span>
                  </div>

                  {/* Frente descubierto */}
                  <div
                    className={`backface-hidden rotate-y-180 absolute inset-0 flex items-center justify-center rounded-xl border-2 text-3xl shadow-md sm:text-4xl ${
                      card.matched
                        ? 'border-[#34D399] bg-[#ECFDF5]'
                        : 'border-[#E5D3B3] bg-[#FAF5EC]'
                    }`}
                  >
                    <span role="img" aria-label={card.label}>
                      {card.symbol}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Pantalla final */}
        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#091322]/88 p-6 text-center backdrop-blur-xs">
            <p className="text-xs font-semibold text-[#F4C95D]">
              {matchedPairs === CARD_PAIRS.length
                ? `¡Completado con ${timeLeft}s de sobra!`
                : '¡Se acabó el tiempo!'}
            </p>
            <h3 className="font-display mt-1 text-3xl font-bold text-[#FAF5EC]">
              +{finalPoints} puntos
            </h3>
            <p className="mt-1.5 text-sm text-[#D9CDB8]">
              Se sumaron al marcador familiar de <strong>{player.name}</strong>.
            </p>
            <div className="mt-5 flex w-full max-w-xs flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setRunId((n) => n + 1)}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E6B45] px-4 text-sm font-semibold text-white hover:bg-[#175536]"
              >
                <RotateCcw className="h-4 w-4" />
                Jugar de nuevo
              </button>
              <button
                type="button"
                onClick={onBackToHub}
                className="flex min-h-[46px] flex-1 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-[#FAF5EC] hover:bg-white/15"
              >
                Otros juegos
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

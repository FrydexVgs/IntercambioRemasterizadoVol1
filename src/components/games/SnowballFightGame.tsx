import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FAMILY_MEMBERS, FamilyMember } from '../../config/familyMembers';
import { audioEngine } from '../../services/audioEngine';
import { ElfAvatar } from '../ElfAvatar';

interface SnowballFightGameProps {
  player: FamilyMember;
  onFinish: (points: number) => void;
  onBackToHub: () => void;
}

interface WindowSlot {
  elf: FamilyMember | null;
  splatted: boolean;
  token: number;
}

const GAME_DURATION = 30;
const WINDOW_COUNT = 9;

export function SnowballFightGame({
  player,
  onFinish,
  onBackToHub,
}: SnowballFightGameProps) {
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<'PLAYING' | 'GAME_OVER'>('PLAYING');
  const [runId, setRunId] = useState(0);
  const [windows, setWindows] = useState<WindowSlot[]>(() =>
    Array.from({ length: WINDOW_COUNT }, () => ({ elf: null, splatted: false, token: 0 }))
  );

  const scoreRef = useRef(0);
  const reportedRef = useRef(false);
  const tokenRef = useRef(1);
  const timeoutsRef = useRef<number[]>([]);

  const clearPendingTimeouts = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  };

  // Temporizador principal de 30s
  useEffect(() => {
    clearPendingTimeouts();
    reportedRef.current = false;
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setPhase('PLAYING');
    setWindows(
      Array.from({ length: WINDOW_COUNT }, () => ({ elf: null, splatted: false, token: 0 }))
    );

    const start = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((performance.now() - start) / 1000);
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        setPhase('GAME_OVER');
      }
    }, 200);

    return () => {
      window.clearInterval(timer);
      clearPendingTimeouts();
    };
  }, [runId]);

  // Guardar puntos al finalizar
  useEffect(() => {
    if (phase === 'GAME_OVER' && !reportedRef.current) {
      reportedRef.current = true;
      clearPendingTimeouts();
      audioEngine.playGameOver();
      onFinish(scoreRef.current);
    }
  }, [phase, onFinish]);

  // Aparición aleatoria de duendes en las ventanas del taller
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const spawn = () => {
      const token = tokenRef.current++;
      const randomElf =
        FAMILY_MEMBERS[Math.floor(Math.random() * FAMILY_MEMBERS.length)];
      let chosenIdx = -1;

      setWindows((prev) => {
        const emptyIndices = prev
          .map((slot, idx) => (slot.elf === null ? idx : -1))
          .filter((idx) => idx !== -1);
        if (emptyIndices.length === 0) return prev;
        chosenIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        const next = [...prev];
        next[chosenIdx] = { elf: randomElf, splatted: false, token };
        return next;
      });

      const visibleMs = 950 + Math.random() * 550;
      const hideId = window.setTimeout(() => {
        setWindows((prev) =>
          prev.map((slot) =>
            slot.token === token && !slot.splatted
              ? { elf: null, splatted: false, token: 0 }
              : slot
          )
        );
      }, visibleMs);
      timeoutsRef.current.push(hideId);
    };

    // Primer duende al instante
    spawn();
    const spawnInterval = window.setInterval(spawn, 620);

    return () => {
      window.clearInterval(spawnInterval);
    };
  }, [phase, runId]);

  const handleThrowSnowball = (idx: number) => {
    if (phase !== 'PLAYING') return;
    const target = windows[idx];
    if (!target.elf || target.splatted) return;

    const hitToken = target.token;
    audioEngine.playSnowSplat();
    scoreRef.current += 10;
    setScore(scoreRef.current);

    setWindows((prev) =>
      prev.map((slot, i) =>
        i === idx && slot.token === hitToken ? { ...slot, splatted: true } : slot
      )
    );

    const clearId = window.setTimeout(() => {
      setWindows((prev) =>
        prev.map((slot, i) =>
          i === idx && slot.token === hitToken
            ? { elf: null, splatted: false, token: 0 }
            : slot
        )
      );
    }, 420);
    timeoutsRef.current.push(clearId);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* HUD */}
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#13233A] px-4 py-2.5 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[#D9CDB8]">Puntos:</span>
          <span className="font-mono tabular-nums text-lg font-bold text-[#F4C95D]">
            {score}
          </span>
        </div>
        <div className="hidden text-xs font-medium text-[#D9CDB8] sm:block">
          ¡Toca a los duendes al asomarse! (+10 pts)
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

      {/* Fachada de cabaña con 9 ventanas iluminadas */}
      <div className="relative overflow-hidden rounded-2xl border border-[#8C5A2B]/50 bg-gradient-to-b from-[#3E2417] via-[#4D2E1E] to-[#341D12] p-3.5 sm:p-5">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {windows.map((slot, idx) => (
            <button
              key={idx}
              type="button"
              onPointerDown={() => handleThrowSnowball(idx)}
              aria-label={
                slot.elf
                  ? `Lanzar bola de nieve a ${slot.elf.name}`
                  : `Ventana ${idx + 1} vacía`
              }
              className="relative flex h-[96px] items-end justify-center overflow-hidden rounded-t-2xl rounded-b-lg border-[3px] border-[#784A26] bg-gradient-to-b from-[#172840] via-[#273E5E] to-[#F3B85B]/35 shadow-inner transition-transform active:scale-[0.97] sm:h-[110px]"
            >
              {/* Marcos de madera interiores de la ventana */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#784A26]/45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[#784A26]/45"
              />

              {/* Duende asomándose */}
              <div
                className={`relative z-10 pb-2 transition-transform duration-150 ${
                  slot.elf ? 'translate-y-0 scale-100' : 'translate-y-24 scale-90'
                }`}
              >
                {slot.elf && <ElfAvatar member={slot.elf} size="sm" showHat />}
              </div>

              {/* Mancha de bola de nieve en la cara al acertar */}
              {slot.splatted && (
                <div className="animate-splat pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center">
                  <svg viewBox="0 0 80 80" className="h-16 w-16 drop-shadow-md" aria-hidden="true">
                    <path
                      d="M40,12 C47,12 49,21 56,19 C63,17 69,24 63,31 C58,37 68,42 66,49 C64,56 54,53 51,60 C48,67 39,69 34,62 C29,56 21,62 17,55 C13,48 21,43 16,36 C11,29 19,20 26,23 C33,26 33,12 40,12 Z"
                      fill="#FFFFFF"
                      stroke="#DCE8F5"
                      strokeWidth="2"
                    />
                    <circle cx="15" cy="18" r="3.5" fill="#FFFFFF" />
                    <circle cx="66" cy="20" r="3" fill="#FFFFFF" />
                    <circle cx="62" cy="64" r="3.5" fill="#FFFFFF" />
                  </svg>
                  <span className="animate-score-pop -mt-12 font-mono text-base font-extrabold text-[#1E6B45] drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                    +10
                  </span>
                </div>
              )}

              {/* Repisa nevada en la base de la ventana */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-2.5 rounded-t-md bg-[#EEF4FB] shadow-sm"
              />
            </button>
          ))}
        </div>

        {/* Pantalla final */}
        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#091322]/88 p-6 text-center backdrop-blur-xs">
            <p className="text-xs font-semibold text-[#F4C95D]">¡Gran puntería!</p>
            <h3 className="font-display mt-1 text-3xl font-bold text-[#FAF5EC]">
              +{score} puntos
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

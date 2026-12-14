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

type SlotFeedback = null | 'hit-elf' | 'hit-grinch' | 'miss';

interface WindowSlot {
  kind: 'empty' | 'elf' | 'grinch';
  elf: FamilyMember | null;
  feedback: SlotFeedback;
  token: number;
}

const GAME_DURATION = 30;
const WINDOW_COUNT = 9;

/**
 * Ilustración SVG del Grinch gruñón para las ventanas del taller.
 * Si el jugador le lanza una bola de nieve, pierde 15 puntos.
 */
function GrinchPortrait() {
  return (
    <div className="relative inline-flex h-12 w-12 items-center justify-center select-none">
      {/* Marco verde peligro */}
      <div className="relative h-full w-full overflow-hidden rounded-full border-[3px] border-[#84CC16] bg-[#1E3A1E] shadow-[0_6px_14px_rgba(0,0,0,0.5)]">
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="grinch-fur" cx="50%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#A3E635" />
              <stop offset="68%" stopColor="#65A30D" />
              <stop offset="100%" stopColor="#3F6212" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="#1C2E1B" />
          {/* Pelitos laterales del Grinch */}
          <path
            d="M17,58 L10,51 L20,46 L13,38 L25,37 C28,22 40,16 50,16 C60,16 72,22 75,37 L87,38 L80,46 L90,51 L83,58 C86,67 80,79 70,84 C63,88 57,91 50,91 C43,91 37,88 30,84 C20,79 14,67 17,58 Z"
            fill="url(#grinch-fur)"
          />
          {/* Ojos amarillos traviesos */}
          <ellipse cx="37" cy="48" rx="8.5" ry="6" fill="#FDE047" />
          <ellipse cx="63" cy="48" rx="8.5" ry="6" fill="#FDE047" />
          <circle cx="38" cy="48" r="3" fill="#B91C1C" />
          <circle cx="62" cy="48" r="3" fill="#B91C1C" />
          {/* Cejas gruñonas en V */}
          <path
            d="M24,38 L45,45"
            stroke="#27400B"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d="M76,38 L55,45"
            stroke="#27400B"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          {/* Naricita pequeña */}
          <ellipse cx="50" cy="57" rx="3.2" ry="2.2" fill="#365314" />
          {/* Sonrisa maliciosa ancha */}
          <path
            d="M27,65 Q50,82 73,65"
            fill="none"
            stroke="#27400B"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path d="M25,63 L30,68" stroke="#27400B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M75,63 L70,68" stroke="#27400B" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* Gorro navideño chueco del Grinch */}
      <svg
        viewBox="0 0 110 62"
        aria-hidden="true"
        className="pointer-events-none absolute -top-4 -left-1.5 z-20 w-[124%] drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
      >
        <path
          d="M15,44 C20,16 44,5 67,10 C83,14 93,24 96,35 C87,32 79,28 73,26 C79,32 82,38 82,44 Z"
          fill="#B91C1C"
        />
        <rect x="10" y="38" width="76" height="13" rx="6.5" fill="#FAF5EC" />
        <circle cx="96" cy="36" r="8" fill="#FAF5EC" />
      </svg>
    </div>
  );
}

const createEmptyWindows = (): WindowSlot[] =>
  Array.from({ length: WINDOW_COUNT }, () => ({
    kind: 'empty',
    elf: null,
    feedback: null,
    token: 0,
  }));

export function SnowballFightGame({
  player,
  onFinish,
  onBackToHub,
}: SnowballFightGameProps) {
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<'PLAYING' | 'GAME_OVER'>('PLAYING');
  const [runId, setRunId] = useState(0);
  const [windows, setWindows] = useState<WindowSlot[]>(createEmptyWindows);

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
    setWindows(createEmptyWindows());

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

  // Aparición aleatoria de duendes y el Grinch en las ventanas del taller
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const spawn = () => {
      const token = tokenRef.current++;
      const spawnGrinch = Math.random() < 0.26;
      const randomElf =
        FAMILY_MEMBERS[Math.floor(Math.random() * FAMILY_MEMBERS.length)];

      setWindows((prev) => {
        const emptyIndices = prev
          .map((slot, idx) => (slot.kind === 'empty' && slot.feedback === null ? idx : -1))
          .filter((idx) => idx !== -1);
        if (emptyIndices.length === 0) return prev;
        const chosenIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        const next = [...prev];
        next[chosenIdx] = spawnGrinch
          ? { kind: 'grinch', elf: null, feedback: null, token }
          : { kind: 'elf', elf: randomElf, feedback: null, token };
        return next;
      });

      const visibleMs = spawnGrinch
        ? 1100 + Math.random() * 500
        : 950 + Math.random() * 550;
      const hideId = window.setTimeout(() => {
        setWindows((prev) =>
          prev.map((slot) =>
            slot.token === token && slot.feedback === null
              ? { kind: 'empty', elf: null, feedback: null, token: 0 }
              : slot
          )
        );
      }, visibleMs);
      timeoutsRef.current.push(hideId);
    };

    spawn();
    const spawnInterval = window.setInterval(spawn, 620);

    return () => {
      window.clearInterval(spawnInterval);
    };
  }, [phase, runId]);

  const handleThrowSnowball = (idx: number) => {
    if (phase !== 'PLAYING') return;
    const target = windows[idx];

    // Ignorar doble toque durante una animación ya disparada
    if (target.feedback !== null) return;

    // 1) Ventana vacía ("darle a la nada"): -5 puntos
    if (target.kind === 'empty') {
      const missToken = tokenRef.current++;
      audioEngine.playSnowMiss();
      scoreRef.current = Math.max(0, scoreRef.current - 5);
      setScore(scoreRef.current);

      setWindows((prev) =>
        prev.map((slot, i) =>
          i === idx
            ? { kind: 'empty', elf: null, feedback: 'miss', token: missToken }
            : slot
        )
      );

      const clearMissId = window.setTimeout(() => {
        setWindows((prev) =>
          prev.map((slot, i) =>
            i === idx && slot.token === missToken
              ? { kind: 'empty', elf: null, feedback: null, token: 0 }
              : slot
          )
        );
      }, 360);
      timeoutsRef.current.push(clearMissId);
      return;
    }

    // 2) Le diste al Grinch: -15 puntos
    if (target.kind === 'grinch') {
      const hitToken = target.token;
      audioEngine.playCoalHit();
      scoreRef.current = Math.max(0, scoreRef.current - 15);
      setScore(scoreRef.current);

      setWindows((prev) =>
        prev.map((slot, i) =>
          i === idx && slot.token === hitToken
            ? { ...slot, feedback: 'hit-grinch' }
            : slot
        )
      );

      const clearGrinchId = window.setTimeout(() => {
        setWindows((prev) =>
          prev.map((slot, i) =>
            i === idx && slot.token === hitToken
              ? { kind: 'empty', elf: null, feedback: null, token: 0 }
              : slot
          )
        );
      }, 460);
      timeoutsRef.current.push(clearGrinchId);
      return;
    }

    // 3) Le diste a un duende: +10 puntos
    const hitToken = target.token;
    audioEngine.playSnowSplat();
    scoreRef.current += 10;
    setScore(scoreRef.current);

    setWindows((prev) =>
      prev.map((slot, i) =>
        i === idx && slot.token === hitToken ? { ...slot, feedback: 'hit-elf' } : slot
      )
    );

    const clearId = window.setTimeout(() => {
      setWindows((prev) =>
        prev.map((slot, i) =>
          i === idx && slot.token === hitToken
            ? { kind: 'empty', elf: null, feedback: null, token: 0 }
            : slot
        )
      );
    }, 420);
    timeoutsRef.current.push(clearId);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#13233A] px-4 py-2.5 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[#D9CDB8]">Puntos:</span>
          <span className="font-mono tabular-nums text-lg font-bold text-[#F4C95D]">
            {score}
          </span>
        </div>
        <div className="text-[11px] font-medium text-[#D9CDB8] sm:text-xs">
          Duende <strong className="text-[#6EE7B7]">+10</strong> · Grinch{' '}
          <strong className="text-[#FCA5A5]">-15</strong> · Vacía{' '}
          <strong className="text-[#FDE68A]">-5</strong>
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
          {windows.map((slot, idx) => {
            const hasCharacter = slot.kind === 'elf' || slot.kind === 'grinch';
            return (
              <button
                key={idx}
                type="button"
                onPointerDown={() => handleThrowSnowball(idx)}
                aria-label={
                  slot.kind === 'grinch'
                    ? '¡Cuidado! Es el Grinch (-15 puntos)'
                    : slot.elf
                      ? `Lanzar bola de nieve a ${slot.elf.name}`
                      : `Ventana ${idx + 1} vacía (-5 puntos si fallas)`
                }
                className={`relative flex h-[96px] items-end justify-center overflow-hidden rounded-t-2xl rounded-b-lg border-[3px] shadow-inner transition-transform active:scale-[0.97] sm:h-[110px] ${
                  slot.feedback === 'hit-grinch'
                    ? 'border-[#EF4444] bg-gradient-to-b from-[#450A0A] via-[#7F1D1D] to-[#991B1B]'
                    : slot.feedback === 'miss'
                      ? 'border-[#F59E0B]/80 bg-gradient-to-b from-[#172840] via-[#273E5E] to-[#475569]/60'
                      : 'border-[#784A26] bg-gradient-to-b from-[#172840] via-[#273E5E] to-[#F3B85B]/35'
                }`}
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

                {/* Personaje asomándose (Duende o Grinch) */}
                <div
                  className={`relative z-10 pb-2 transition-transform duration-150 ${
                    hasCharacter ? 'translate-y-0 scale-100' : 'translate-y-24 scale-90'
                  }`}
                >
                  {slot.kind === 'elf' && slot.elf && (
                    <ElfAvatar member={slot.elf} size="sm" showHat />
                  )}
                  {slot.kind === 'grinch' && <GrinchPortrait />}
                </div>

                {/* Mancha blanca +10 al acertar a un duende */}
                {slot.feedback === 'hit-elf' && (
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

                {/* Alerta roja -15 al golpear al Grinch */}
                {slot.feedback === 'hit-grinch' && (
                  <div className="animate-splat pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center">
                    <span className="animate-score-pop font-mono text-xl font-extrabold text-[#FECACA] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                      -15
                    </span>
                    <span className="mt-0.5 text-[10px] font-bold text-[#FEF08A] drop-shadow">
                      ¡Era el Grinch!
                    </span>
                  </div>
                )}

                {/* Fallo -5 al golpear una ventana vacía */}
                {slot.feedback === 'miss' && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center">
                    <span className="animate-score-pop font-mono text-base font-extrabold text-[#FDE68A] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                      -5
                    </span>
                  </div>
                )}

                {/* Repisa nevada en la base de la ventana */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-2.5 rounded-t-md bg-[#EEF4FB] shadow-sm"
                />
              </button>
            );
          })}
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

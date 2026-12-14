import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FamilyMember } from '../../config/familyMembers';
import { audioEngine } from '../../services/audioEngine';
import { ElfAvatar } from '../ElfAvatar';

interface CatchGiftsGameProps {
  player: FamilyMember;
  onFinish: (points: number) => void;
  onBackToHub: () => void;
}

interface FallingItem {
  id: number;
  kind: 'gift' | 'coal';
  x: number; // porcentaje 8..92
  y: number; // porcentaje -8..105
  speed: number; // porcentaje por segundo
  variant: number;
}

interface ScorePopup {
  id: number;
  x: number;
  y: number;
  text: string;
  positive: boolean;
}

const GAME_DURATION = 30;

export function CatchGiftsGame({
  player,
  onFinish,
  onBackToHub,
}: CatchGiftsGameProps) {
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [playerX, setPlayerX] = useState(50);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [popups, setPopups] = useState<ScorePopup[]>([]);
  const [phase, setPhase] = useState<'PLAYING' | 'GAME_OVER'>('PLAYING');
  const [runId, setRunId] = useState(0);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const playerXRef = useRef(50);
  const scoreRef = useRef(0);
  const itemsRef = useRef<FallingItem[]>([]);
  const nextIdRef = useRef(1);
  const reportedRef = useRef(false);

  // Actualizar posición con dedo o mouse
  const movePlayerFromClientX = (clientX: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(10, Math.min(90, pct));
    playerXRef.current = clamped;
    setPlayerX(clamped);
  };

  // Soporte de flechas en teclado para escritorio
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        const next = Math.max(10, playerXRef.current - 8);
        playerXRef.current = next;
        setPlayerX(next);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        const next = Math.min(90, playerXRef.current + 8);
        playerXRef.current = next;
        setPlayerX(next);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

  // Temporizador principal de 30 segundos
  useEffect(() => {
    reportedRef.current = false;
    scoreRef.current = 0;
    itemsRef.current = [];
    setScore(0);
    setItems([]);
    setPopups([]);
    setTimeLeft(GAME_DURATION);
    setPhase('PLAYING');

    const startTime = performance.now();
    const interval = window.setInterval(() => {
      const elapsed = Math.floor((performance.now() - startTime) / 1000);
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        setPhase('GAME_OVER');
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [runId]);

  // Reportar puntaje al terminar
  useEffect(() => {
    if (phase === 'GAME_OVER' && !reportedRef.current) {
      reportedRef.current = true;
      audioEngine.playGameOver();
      onFinish(scoreRef.current);
    }
  }, [phase, onFinish]);

  // Bucle de física y generación de regalos/carbón
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    let rafId = 0;
    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const addPopup = (x: number, y: number, text: string, positive: boolean) => {
      const id = nextIdRef.current++;
      setPopups((prev) => [...prev.slice(-6), { id, x, y, text, positive }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 720);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      spawnAccumulator += dt;

      // Generar un nuevo objeto cada ~0.52s
      if (spawnAccumulator >= 0.52) {
        spawnAccumulator = 0;
        const isCoal = Math.random() < 0.28;
        itemsRef.current.push({
          id: nextIdRef.current++,
          kind: isCoal ? 'coal' : 'gift',
          x: 10 + Math.random() * 80,
          y: -6,
          speed: isCoal ? 44 + Math.random() * 20 : 38 + Math.random() * 22,
          variant: Math.floor(Math.random() * 3),
        });
      }

      const surviving: FallingItem[] = [];
      let scoreChanged = false;

      for (const item of itemsRef.current) {
        const nextY = item.y + item.speed * dt;
        const caughtVertically = nextY >= 74 && nextY <= 92;
        const caughtHorizontally = Math.abs(item.x - playerXRef.current) <= 13;

        if (caughtVertically && caughtHorizontally) {
          if (item.kind === 'gift') {
            scoreRef.current += 10;
            audioEngine.playGiftCatch();
            addPopup(item.x, 74, '+10', true);
          } else {
            scoreRef.current = Math.max(0, scoreRef.current - 15);
            audioEngine.playCoalHit();
            addPopup(item.x, 74, '-15', false);
          }
          scoreChanged = true;
          continue;
        }

        if (nextY < 104) {
          surviving.push({ ...item, y: nextY });
        }
      }

      itemsRef.current = surviving;
      setItems(surviving);
      if (scoreChanged) {
        setScore(scoreRef.current);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, runId]);

  const giftStyles = [
    'bg-[#C62828] border-[#F4C95D]',
    'bg-[#1E6B45] border-[#F4C95D]',
    'bg-[#1D5B79] border-[#FAF5EC]',
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* HUD limpio */}
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#13233A] px-4 py-2.5 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[#D9CDB8]">Puntos:</span>
          <span className="font-mono tabular-nums text-lg font-bold text-[#F4C95D]">
            {score}
          </span>
        </div>
        <div className="text-xs font-medium text-[#D9CDB8] hidden sm:block">
          Regalo +10 · Carbón -15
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

      {/* Arena táctil */}
      <div
        ref={arenaRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          movePlayerFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'mouse' || e.pointerType === 'touch') {
            movePlayerFromClientX(e.clientX);
          }
        }}
        className="relative h-[360px] w-full touch-none overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#0A1628] via-[#132743] to-[#1D3557] select-none sm:h-[400px]"
      >
        {/* Suelo nevado */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-14 bg-gradient-to-t from-[#E8EEF5] via-[#DCE6F2]/90 to-transparent"
        />

        {/* Objetos cayendo */}
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute"
          >
            {item.kind === 'gift' ? (
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 text-xl shadow-[0_4px_12px_rgba(0,0,0,0.45)] ${giftStyles[item.variant]}`}
              >
                🎁
              </div>
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-500/60 bg-stone-800 text-lg shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
                🪨
              </div>
            )}
          </div>
        ))}

        {/* Popups flotantes de puntaje */}
        {popups.map((popup) => (
          <div
            key={popup.id}
            style={{ left: `${popup.x}%`, top: `${popup.y}%` }}
            className={`animate-score-pop pointer-events-none absolute -translate-x-1/2 font-mono text-base font-extrabold drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] ${
              popup.positive ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
            }`}
          >
            {popup.text}
          </div>
        ))}

        {/* Duende controlado por el jugador */}
        <div
          style={{
            left: `${playerX}%`,
            transform: 'translateX(-50%)',
          }}
          className="pointer-events-none absolute bottom-3 flex flex-col items-center transition-transform duration-75"
        >
          <div className="relative">
            <ElfAvatar member={player} size="sm" showHat />
          </div>
          <div className="-mt-1 h-4 w-12 rounded-b-xl border-2 border-[#8C5A0B] bg-[#C98A2C] shadow-md" />
        </div>

        {/* Instrucción sutil inicial */}
        {timeLeft >= 27 && phase === 'PLAYING' && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-black/55 px-3 py-1.5 text-xs font-medium text-[#FAF5EC]">
            Desliza el dedo o mouse para mover a {player.name}
          </div>
        )}

        {/* Pantalla final */}
        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#091322]/85 p-6 text-center backdrop-blur-xs">
            <p className="text-xs font-semibold text-[#F4C95D]">¡Tiempo terminado!</p>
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

import { useEffect, useState } from 'react';
import { ChevronLeft, Gift, Grid2x2, Snowflake, Trophy, X } from 'lucide-react';
import { FAMILY_MEMBERS, FamilyMember } from '../config/familyMembers';
import { ElvesDataMap } from '../services/storageService';
import { ElfAvatar } from './ElfAvatar';
import { CatchGiftsGame } from './games/CatchGiftsGame';
import { SnowballFightGame } from './games/SnowballFightGame';
import { WorkshopMemoryGame } from './games/WorkshopMemoryGame';

interface GamesHubModalProps {
  elvesData: ElvesDataMap;
  topPlayers: Array<{ member: FamilyMember; score: number }>;
  onClose: () => void;
  onRecordScore: (elfId: string, points: number) => Promise<void>;
}

type ActiveGame = null | 'catch' | 'snowball' | 'memory';

export function GamesHubModal({
  elvesData,
  topPlayers,
  onClose,
  onRecordScore,
}: GamesHubModalProps) {
  const [selectedElfId, setSelectedElfId] = useState<string>(FAMILY_MEMBERS[0].id);
  const [activeGame, setActiveGame] = useState<ActiveGame>(null);

  const selectedElf =
    FAMILY_MEMBERS.find((m) => m.id === selectedElfId) ?? FAMILY_MEMBERS[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleGameFinish = (points: number) => {
    if (points > 0) {
      void onRecordScore(selectedElf.id, points);
    }
  };

  const gameTitles: Record<Exclude<ActiveGame, null>, string> = {
    catch: 'Atrapa Regalos',
    snowball: 'Guerra de Bolas de Nieve',
    memory: 'Memorama del Taller',
  };

  const medalStyles = [
    'text-[#F5BE41]', // 1ro Oro
    'text-[#D1D5DB]', // 2do Plata
    'text-[#D98E54]', // 3ro Bronce
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="games-hub-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#060E1A]/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#0F1E34] text-[#FAF5EC] shadow-[0_24px_64px_rgba(0,0,0,0.75)] sm:max-w-2xl sm:rounded-3xl">
        {/* Indicador móvil */}
        <div className="mx-auto mt-2.5 h-1.5 w-11 rounded-full bg-white/20 sm:hidden" />

        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {activeGame && (
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                aria-label="Volver a la Zona de Juegos"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#FAF5EC] hover:bg-white/15"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <div className="min-w-0">
              <h2
                id="games-hub-title"
                className="font-display truncate text-xl font-bold text-[#FAF5EC] sm:text-2xl"
              >
                {activeGame ? gameTitles[activeGame] : 'Zona de Juegos'}
              </h2>
              <p className="text-xs text-[#C8BBA4]">
                {activeGame
                  ? `Jugando como ${selectedElf.name}`
                  : 'Partidas de 30 segundos · Suma puntos para tu duende'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Zona de Juegos"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#D9CDB8] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="overflow-y-auto px-5 py-5">
          {activeGame === null ? (
            <div className="space-y-6">
              {/* Top 3 Duendes Jugadores */}
              <section aria-label="Top 3 Duendes Jugadores">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#F4D58D]">
                    <Trophy className="h-5 w-5 text-[#F5BE41]" />
                    Top 3 Duendes Jugadores
                  </h3>
                  <span className="text-xs text-[#C8BBA4]">Puntaje acumulado</span>
                </div>

                {topPlayers.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {topPlayers.slice(0, 3).map((entry, idx) => (
                      <div
                        key={entry.member.id}
                        className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 ${
                          idx === 0
                            ? 'border-[#F5BE41]/45 bg-[#1B2E4A]'
                            : 'border-white/10 bg-[#15253D]'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums text-lg font-extrabold ${medalStyles[idx]}`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="shrink-0 pt-1">
                          <ElfAvatar
                            member={entry.member}
                            size="sm"
                            showHat
                            isLeader={idx === 0}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#FAF5EC]">
                            {entry.member.name}
                          </p>
                          <p className="font-mono tabular-nums text-xs font-bold text-[#F4C95D]">
                            {entry.score} pts
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-[#15253D] px-4 py-4 text-center text-sm text-[#D9CDB8]">
                    Aún no hay puntajes registrados. ¡Sé el primer duende en estrenar el podio!
                  </div>
                )}
              </section>

              {/* Selector de duende jugador */}
              <section aria-label="Elige con qué duende jugar">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#FAF5EC]">
                    1. Elige con qué duende vas a jugar
                  </h3>
                  <span className="font-mono tabular-nums text-xs text-[#F4C95D]">
                    {elvesData[selectedElf.id]?.score || 0} pts actuales
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-4">
                  {FAMILY_MEMBERS.map((member) => {
                    const isSelected = member.id === selectedElfId;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => setSelectedElfId(member.id)}
                        className={`flex min-h-[44px] flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center transition-colors ${
                          isSelected
                            ? 'border-[#F4C95D] bg-[#213859] text-white'
                            : 'border-white/10 bg-[#15253D]/80 text-[#D9CDB8] hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <div className="pt-1">
                          <ElfAvatar member={member} size="sm" showHat={false} />
                        </div>
                        <span className="w-full truncate text-xs font-semibold">
                          {member.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Los 3 Minijuegos Navideños */}
              <section aria-label="Elige un minijuego">
                <h3 className="mb-2.5 text-sm font-semibold text-[#FAF5EC]">
                  2. Elige un minijuego (30 segundos)
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setActiveGame('catch')}
                    className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#162944] p-4 text-left transition-transform hover:-translate-y-0.5 hover:border-[#F4C95D]/50 active:scale-[0.98]"
                  >
                    <div>
                      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#C62828]/25 text-[#F87171]">
                        <Gift className="h-6 w-6" />
                      </div>
                      <h4 className="font-display text-lg font-bold text-[#FAF5EC]">
                        Atrapa Regalos
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#C8BBA4]">
                        Muévete para atrapar regalos (+10) y esquivar trozos de carbón (-15).
                      </p>
                    </div>
                    <span className="mt-4 inline-block text-xs font-semibold text-[#F4C95D] group-hover:underline">
                      Jugar ahora →
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveGame('snowball')}
                    className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#162944] p-4 text-left transition-transform hover:-translate-y-0.5 hover:border-[#F4C95D]/50 active:scale-[0.98]"
                  >
                    <div>
                      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#38BDF8]/20 text-[#7DD3FC]">
                        <Snowflake className="h-6 w-6" />
                      </div>
                      <h4 className="font-display text-lg font-bold text-[#FAF5EC]">
                        Guerra de Bolas de Nieve
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#C8BBA4]">
                        Dale a los duendes (+10), pero evita al Grinch (-15) y no dispares a ventanas vacías (-5).
                      </p>
                    </div>
                    <span className="mt-4 inline-block text-xs font-semibold text-[#F4C95D] group-hover:underline">
                      Jugar ahora →
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveGame('memory')}
                    className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#162944] p-4 text-left transition-transform hover:-translate-y-0.5 hover:border-[#F4C95D]/50 active:scale-[0.98]"
                  >
                    <div>
                      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E6B45]/35 text-[#6EE7B7]">
                        <Grid2x2 className="h-6 w-6" />
                      </div>
                      <h4 className="font-display text-lg font-bold text-[#FAF5EC]">
                        Memorama del Taller
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#C8BBA4]">
                        Tablero 4×3: encuentra los 6 pares lo más rápido posible para ganar bono.
                      </p>
                    </div>
                    <span className="mt-4 inline-block text-xs font-semibold text-[#F4C95D] group-hover:underline">
                      Jugar ahora →
                    </span>
                  </button>
                </div>
              </section>
            </div>
          ) : activeGame === 'catch' ? (
            <CatchGiftsGame
              player={selectedElf}
              onFinish={handleGameFinish}
              onBackToHub={() => setActiveGame(null)}
            />
          ) : activeGame === 'snowball' ? (
            <SnowballFightGame
              player={selectedElf}
              onFinish={handleGameFinish}
              onBackToHub={() => setActiveGame(null)}
            />
          ) : (
            <WorkshopMemoryGame
              player={selectedElf}
              onFinish={handleGameFinish}
              onBackToHub={() => setActiveGame(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Gamepad2, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  FAMILY_MEMBERS,
  FamilyMember,
  MAX_BUDGET_MXN,
  VILLAGE_BACKDROP_URL,
} from './config/familyMembers';
import {
  ElvesDataMap,
  addElfScore,
  saveElfWishlist,
  subscribeToElvesData,
} from './services/storageService';
import { audioEngine } from './services/audioEngine';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { ChristmasLights } from './components/ChristmasLights';
import { ElfCharacter } from './components/ElfCharacter';
import { ElfModal } from './components/ElfModal';
import { GamesHubModal } from './components/GamesHubModal';

export default function App() {
  const [elvesData, setElvesData] = useState<ElvesDataMap>({});
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [isGamesOpen, setIsGamesOpen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  // Suscripción en tiempo real (Firestore si está configurado, o localStorage automático)
  useEffect(() => {
    const unsubscribe = subscribeToElvesData((nextData) => {
      setElvesData(nextData);
    });
    return () => unsubscribe();
  }, []);

  // Top 3 Duendes Jugadores ordenados por puntaje acumulado
  const topPlayers = useMemo(() => {
    return FAMILY_MEMBERS.map((member) => ({
      member,
      score: elvesData[member.id]?.score ?? 0,
    }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [elvesData]);

  const leaderId = topPlayers.length > 0 ? topPlayers[0].member.id : null;

  const completedWishlistsCount = useMemo(() => {
    return FAMILY_MEMBERS.filter(
      (m) => (elvesData[m.id]?.wishes ?? []).some((w) => w.trim().length > 0)
    ).length;
  }, [elvesData]);

  const handleToggleAudio = () => {
    const nextState = audioEngine.toggle();
    setAudioEnabled(nextState);
  };

  const handleSaveWishes = async (elfId: string, nextWishes: string[]) => {
    await saveElfWishlist(elfId, nextWishes);
  };

  const handleRecordScore = async (elfId: string, points: number) => {
    await addElfScore(elfId, points);
  };

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#0E1B2E] text-[#FAF5EC]">
      {/* Fondo de la Aldea Navideña con cabañas iluminadas y nieve */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src={VILLAGE_BACKDROP_URL}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-70"
        />
        {/* Veladura nocturna calibrada para máximo contraste de los duendes y textos */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A1628]/80 via-[#0E1D33]/55 to-[#091322]/90" />
      </div>

      {/* Nieve continua en <canvas> */}
      <SnowfallCanvas />

      {/* Luces navideñas parpadeando en el borde superior */}
      <ChristmasLights />

      {/* Banner superior siempre visible del presupuesto máximo */}
      <div className="sticky top-0 z-30 pt-5">
        <div className="mx-auto max-w-6xl px-3 sm:px-6">
          <div className="flex items-center justify-center rounded-2xl border border-[#F4C95D]/40 bg-[#9E1B1B]/95 px-4 py-2 text-center shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md">
            <p className="text-xs font-bold tracking-tight text-[#FFF8E7] sm:text-sm">
              🎁 Presupuesto máximo del intercambio: ${MAX_BUDGET_MXN} MXN
            </p>
          </div>
        </div>
      </div>

      {/* Contenido principal de la Aldea */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-32">
        {/* Encabezado editorial limpio */}
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#FAF5EC] drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)] sm:text-5xl">
            El Taller de Duendes Navideños
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#E5D9C3] drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] sm:text-base">
            Toca a cualquier duende de la aldea para ver sus ideas de regalo o escribir tu carta a Santa.
          </p>

          {/* Resumen limpio sin cápsulas ni ruido */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#D9CDB8]">
            <span>
              <strong className="font-mono tabular-nums text-[#F4C95D]">
                {completedWishlistsCount}/{FAMILY_MEMBERS.length}
              </strong>{' '}
              cartas escritas
            </span>
            {topPlayers.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Líder actual:{' '}
                  <strong className="text-[#FAF5EC]">{topPlayers[0].member.name}</strong>{' '}
                  <span className="font-mono tabular-nums text-[#F4C95D]">
                    ({topPlayers[0].score} pts)
                  </span>
                </span>
              </>
            )}
          </div>
        </header>

        {/* Escena interactiva de los 8 Duendes Familiares */}
        <section
          aria-label="Duendes de la familia"
          className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-10 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4"
        >
          {FAMILY_MEMBERS.map((member) => {
            const record = elvesData[member.id];
            const hasWishes = (record?.wishes ?? []).some((w) => w.trim().length > 0);
            const score = record?.score ?? 0;
            const isLeader = leaderId === member.id;

            return (
              <ElfCharacter
                key={member.id}
                member={member}
                hasWishes={hasWishes}
                isLeader={isLeader}
                score={score}
                onSelect={setSelectedMember}
              />
            );
          })}
        </section>
      </main>

      {/* Barra flotante inferior en zona natural del pulgar: Zona de Juegos + Audio */}
      <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 pb-[max(0.85rem,env(safe-area-inset-bottom))] px-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          {/* Botón principal de Zona de Juegos */}
          <button
            type="button"
            onClick={() => setIsGamesOpen(true)}
            className="pointer-events-auto flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-2xl border border-[#F4C95D]/50 bg-[#1E6B45] px-5 text-sm font-bold text-[#FAF5EC] shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-transform hover:bg-[#185A39] active:scale-[0.98] sm:max-w-xs sm:text-base"
          >
            <Gamepad2 className="h-5 w-5 shrink-0 text-[#F4C95D]" />
            <span className="whitespace-nowrap">Zona de Juegos</span>
            {topPlayers.length > 0 && (
              <span className="hidden items-center gap-1 border-l border-white/20 pl-2.5 text-xs font-medium text-[#E5F4EB] sm:inline-flex">
                <Trophy className="h-3.5 w-3.5 text-[#F4C95D]" />
                Top 3
              </span>
            )}
          </button>

          {/* Botón flotante para activar/silenciar música instrumental Web Audio y SFX */}
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-pressed={audioEnabled}
            aria-label={
              audioEnabled
                ? 'Silenciar música navideña y efectos de sonido'
                : 'Activar música navideña y efectos de sonido'
            }
            title={audioEnabled ? 'Silenciar música y efectos' : 'Activar música navideña'}
            className={`pointer-events-auto flex h-[52px] min-w-[52px] items-center justify-center gap-2 rounded-2xl border px-3.5 text-xs font-semibold shadow-[0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-md transition-transform active:scale-[0.96] sm:px-4 ${
              audioEnabled
                ? 'border-[#F4C95D]/60 bg-[#16273F]/95 text-[#F4C95D]'
                : 'border-white/20 bg-[#101E33]/90 text-[#E5D9C3] hover:text-white'
            }`}
          >
            {audioEnabled ? (
              <>
                <Volume2 className="h-5 w-5 shrink-0" />
                <span className="hidden whitespace-nowrap sm:inline">Música activa</span>
              </>
            ) : (
              <>
                <VolumeX className="h-5 w-5 shrink-0" />
                <span className="hidden whitespace-nowrap sm:inline">Activar música</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Modal de Lista de Deseos / Edición */}
      {selectedMember && (
        <ElfModal
          member={selectedMember}
          wishes={elvesData[selectedMember.id]?.wishes ?? []}
          score={elvesData[selectedMember.id]?.score ?? 0}
          isLeader={leaderId === selectedMember.id}
          onClose={() => setSelectedMember(null)}
          onSaveWishes={handleSaveWishes}
        />
      )}

      {/* Modal de Zona de Juegos y Top 3 */}
      {isGamesOpen && (
        <GamesHubModal
          elvesData={elvesData}
          topPlayers={topPlayers}
          onClose={() => setIsGamesOpen(false)}
          onRecordScore={handleRecordScore}
        />
      )}
    </div>
  );
}

import { useRef, useState } from 'react';
import { FamilyMember } from '../config/familyMembers';
import { audioEngine } from '../services/audioEngine';
import { ElfAvatar } from './ElfAvatar';

interface ElfCharacterProps {
  member: FamilyMember;
  hasWishes: boolean;
  isLeader: boolean;
  score: number;
  onSelect: (member: FamilyMember) => void;
}

/**
 * Cuerpo de duende ilustrado en SVG con 4 poses variadas:
 * - carryingGift: cargando un regalo navideño envuelto
 * - dancing: brazos y piernas alegres bailando
 * - waving: saludando con una mano levantada
 * - candyCane: sosteniendo un bastón de caramelo festivo
 */
function ElfBodySvg({ member }: { member: FamilyMember }) {
  const { suitColor, suitDark, trimColor, pose } = member;

  return (
    <svg
      viewBox="0 0 120 112"
      aria-hidden="true"
      className="-mt-3 h-[92px] w-[104px] drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] sm:h-[100px] sm:w-[112px]"
    >
      {/* Sombra sobre la nieve */}
      <ellipse cx="60" cy="105" rx="33" ry="6" fill="#07111F" fillOpacity="0.45" />

      {/* Piernas con calcetas a rayas y zapatos curvos de duende */}
      {pose === 'dancing' ? (
        <g>
          {/* Pierna izquierda pateando alegre */}
          <path d="M47,74 L35,91" stroke="#FAF5EC" strokeWidth="9" strokeLinecap="round" />
          <path d="M47,74 L35,91" stroke={suitDark} strokeWidth="9" strokeDasharray="4 5" strokeLinecap="round" />
          <path d="M36,90 C28,92 22,87 24,82 C26,87 30,86 35,85 L41,93 Z" fill={suitDark} />
          {/* Pierna derecha apoyada */}
          <path d="M71,74 L77,95" stroke="#FAF5EC" strokeWidth="9" strokeLinecap="round" />
          <path d="M71,74 L77,95" stroke={suitDark} strokeWidth="9" strokeDasharray="4 5" strokeLinecap="round" />
          <path d="M74,94 L87,95 C92,94 94,89 91,87 C90,91 86,91 81,91 L74,99 Z" fill={suitDark} />
        </g>
      ) : (
        <g>
          {/* Pierna izquierda */}
          <path d="M49,74 L46,95" stroke="#FAF5EC" strokeWidth="9" strokeLinecap="round" />
          <path d="M49,74 L46,95" stroke={suitDark} strokeWidth="9" strokeDasharray="4 5" strokeLinecap="round" />
          <path d="M48,94 L35,96 C30,96 27,91 30,88 C32,92 36,92 41,91 L49,99 Z" fill={suitDark} />
          {/* Pierna derecha */}
          <path d="M71,74 L74,95" stroke="#FAF5EC" strokeWidth="9" strokeLinecap="round" />
          <path d="M71,74 L74,95" stroke={suitDark} strokeWidth="9" strokeDasharray="4 5" strokeLinecap="round" />
          <path d="M72,94 L85,96 C90,96 93,91 90,88 C88,92 84,92 79,91 L71,99 Z" fill={suitDark} />
        </g>
      )}

      {/* Brazos traseros según pose */}
      {pose === 'waving' && (
        <>
          {/* Brazo derecho levantado saludando */}
          <path d="M76,30 Q95,21 97,6" fill="none" stroke={suitColor} strokeWidth="11" strokeLinecap="round" />
          <circle cx="97" cy="6" r="6" fill="#F2C6A0" />
          {/* Brazo izquierdo en la cintura */}
          <path d="M44,32 Q28,45 39,57" fill="none" stroke={suitColor} strokeWidth="10.5" strokeLinecap="round" />
          <circle cx="40" cy="57" r="5.5" fill="#F2C6A0" />
        </>
      )}

      {pose === 'dancing' && (
        <>
          {/* Ambos brazos festivos arriba */}
          <path d="M43,31 Q25,24 22,10" fill="none" stroke={suitColor} strokeWidth="10.5" strokeLinecap="round" />
          <circle cx="22" cy="10" r="5.8" fill="#F2C6A0" />
          <path d="M77,31 Q95,22 98,11" fill="none" stroke={suitColor} strokeWidth="10.5" strokeLinecap="round" />
          <circle cx="98" cy="11" r="5.8" fill="#F2C6A0" />
        </>
      )}

      {pose === 'candyCane' && (
        <>
          <path d="M43,32 Q27,44 33,57" fill="none" stroke={suitColor} strokeWidth="10.5" strokeLinecap="round" />
          <circle cx="34" cy="57" r="5.5" fill="#F2C6A0" />
          <path d="M77,32 Q92,39 87,52" fill="none" stroke={suitColor} strokeWidth="10.5" strokeLinecap="round" />
          {/* Bastón de caramelo */}
          <path
            d="M89,78 L89,22 C89,12 103,12 103,21"
            fill="none"
            stroke="#FAF5EC"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M89,78 L89,22 C89,12 103,12 103,21"
            fill="none"
            stroke="#D63031"
            strokeWidth="6.5"
            strokeDasharray="5 6"
            strokeLinecap="round"
          />
          <circle cx="87" cy="51" r="5.6" fill="#F2C6A0" />
        </>
      )}

      {/* Túnica de duende */}
      <path
        d="M42,21 L78,21 L86,75 C78,79 70,73 60,77 C50,73 42,79 34,75 Z"
        fill={suitColor}
      />

      {/* Cuello zig-zag clásico de duende */}
      <path
        d="M39,20 L48,33 L54,24 L60,34 L66,24 L72,33 L81,20 Z"
        fill={trimColor}
      />
      <circle cx="48" cy="34" r="2.2" fill="#E8A838" />
      <circle cx="60" cy="35" r="2.4" fill="#E8A838" />
      <circle cx="72" cy="34" r="2.2" fill="#E8A838" />

      {/* Cinturón oscuro con hebilla dorada */}
      <rect x="37" y="53" width="46" height="9" rx="2.5" fill="#1C1917" />
      <rect x="52" y="51" width="16" height="13" rx="2.5" fill="none" stroke="#F4C95D" strokeWidth="3.2" />

      {/* Pose cargando regalo (brazos y caja al frente) */}
      {pose === 'carryingGift' && (
        <g>
          <path d="M43,32 Q31,45 42,54" fill="none" stroke={suitColor} strokeWidth="10.5" strokeLinecap="round" />
          <path d="M77,32 Q89,45 78,54" fill="none" stroke={suitColor} strokeWidth="10.5" strokeLinecap="round" />
          {/* Caja de regalo navideña */}
          <rect x="43" y="42" width="34" height="27" rx="4" fill="#E8A838" stroke="#9B6713" strokeWidth="1.5" />
          <rect x="57" y="42" width="6" height="27" fill="#C62828" />
          <rect x="43" y="53" width="34" height="5.5" fill="#C62828" />
          {/* Moño del regalo */}
          <path d="M60,42 C54,34 48,38 55,42 C66,42 72,38 66,34 C63,36 61,39 60,42 Z" fill="#C62828" />
          {/* Manitas sosteniendo el regalo */}
          <circle cx="43" cy="55" r="5.2" fill="#F2C6A0" />
          <circle cx="77" cy="55" r="5.2" fill="#F2C6A0" />
        </g>
      )}
    </svg>
  );
}

export function ElfCharacter({
  member,
  hasWishes,
  isLeader,
  score,
  onSelect,
}: ElfCharacterProps) {
  const [jumping, setJumping] = useState(false);
  const lastBellRef = useRef(0);

  const triggerBounceAndBell = () => {
    const now = Date.now();
    if (now - lastBellRef.current > 380) {
      audioEngine.playJingleBell();
      lastBellRef.current = now;
    }
    setJumping(false);
    window.requestAnimationFrame(() => setJumping(true));
  };

  return (
    <button
      type="button"
      onClick={() => {
        triggerBounceAndBell();
        onSelect(member);
      }}
      onMouseEnter={triggerBounceAndBell}
      onAnimationEnd={() => setJumping(false)}
      aria-label={`Abrir carta de deseos de ${member.name}`}
      className="group relative flex min-h-[234px] w-full flex-col items-center justify-end rounded-2xl px-2 pt-16 pb-3 text-center transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C95D] active:scale-[0.97]"
    >
      {/* Globo de texto para los duendes que ya escribieron su lista */}
      {hasWishes && (
        <div
          className={`animate-speech-float pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#E5D3B3] bg-[#FAF5EC] px-2.5 py-1 text-[11px] font-semibold text-[#2B1D14] shadow-[0_4px_12px_rgba(0,0,0,0.32)] ${
            isLeader ? '-top-1' : 'top-2'
          }`}
        >
          <span>¡Ya pedí mis deseos! 🎄</span>
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-[#E5D3B3] bg-[#FAF5EC]"
          />
        </div>
      )}

      {/* Contenedor completo del duende que salta al tocar o pasar cursor */}
      <div className={`relative flex flex-col items-center ${jumping ? 'animate-elf-jump' : ''}`}>
        {/* Cabeza con balanceo independiente (bobblehead) */}
        <div
          className="animate-elf-head relative z-20"
          style={{ animationDelay: member.swayDelay }}
        >
          <ElfAvatar member={member} size="md" showHat isLeader={isLeader} />
        </div>

        {/* Cuerpo con balanceo suave a destiempo */}
        <div
          className="animate-elf-body relative z-10"
          style={{ animationDelay: `calc(${member.swayDelay} - 0.55s)` }}
        >
          <ElfBodySvg member={member} />
        </div>
      </div>

      {/* Placa cálida de madera con el nombre y puntos discretos */}
      <div className="mt-1 flex flex-col items-center">
        <span className="font-display text-lg font-bold tracking-tight text-[#FAF5EC] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] group-hover:text-[#F6D776] transition-colors">
          {member.name}
        </span>
        <span className="mt-0.5 text-xs text-[#E5D9C3]/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
          {score > 0 ? (
            <span className="font-mono tabular-nums font-semibold text-[#F5C55B]">
              {score} pts
            </span>
          ) : (
            <span>Toca para ver carta</span>
          )}
        </span>
      </div>
    </button>
  );
}

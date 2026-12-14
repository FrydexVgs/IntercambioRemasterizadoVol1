import { useEffect, useState } from 'react';
import { FamilyMember } from '../config/familyMembers';

interface ElfAvatarProps {
  member: FamilyMember;
  size?: 'sm' | 'md' | 'lg';
  showHat?: boolean;
  isLeader?: boolean;
}

/**
 * Retratos ilustrados estilo cuento navideño (SVG con sombreado cálido)
 * utilizados para los integrantes sin imagen raster y como respaldo automático
 * si una ruta personalizada `./fotos/nombre.jpg` aún no existe.
 */
function StorybookPortraitFallback({ member }: { member: FamilyMember }) {
  const id = member.id;

  // Paleta de rasgos por integrante para que cada uno tenga personalidad única
  const presets: Record<
    string,
    {
      skin: string;
      skinShadow: string;
      hair: string;
      hairHighlight: string;
      sweater: string;
      scarf?: string;
      glasses?: boolean;
      beard?: boolean;
      mustache?: boolean;
      style: 'shortCurly' | 'wavyBob' | 'spikyYoung' | 'classic';
    }
  > = {
    mane: {
      skin: '#E8B591',
      skinShadow: '#CC916B',
      hair: '#382218',
      hairHighlight: '#614132',
      sweater: '#C62828',
      scarf: '#F4D58D',
      style: 'wavyBob',
    },
    arlen: {
      skin: '#ECC09F',
      skinShadow: '#D19975',
      hair: '#2B1B15',
      hairHighlight: '#52382E',
      sweater: '#9E2A4B',
      scarf: '#FAF5EC',
      style: 'wavyBob',
    },
    gus: {
      skin: '#E5AE87',
      skinShadow: '#C78A62',
      hair: '#241915',
      hairHighlight: '#47362E',
      sweater: '#1D5B79',
      scarf: '#E8A838',
      glasses: true,
      beard: true,
      style: 'shortCurly',
    },
    itza: {
      skin: '#EBB996',
      skinShadow: '#CF9570',
      hair: '#3E2318',
      hairHighlight: '#6B4230',
      sweater: '#1E6B45',
      scarf: '#C62828',
      style: 'wavyBob',
    },
    santi: {
      skin: '#EBBF9E',
      skinShadow: '#CE9874',
      hair: '#2E1F18',
      hairHighlight: '#543C30',
      sweater: '#C62828',
      scarf: '#1E6B45',
      style: 'spikyYoung',
    },
    esme: {
      skin: '#ECC1A1',
      skinShadow: '#D09A76',
      hair: '#4A291C',
      hairHighlight: '#7A4B38',
      sweater: '#1E6B45',
      scarf: '#F4D58D',
      glasses: true,
      style: 'wavyBob',
    },
    eber: {
      skin: '#E4AC85',
      skinShadow: '#C4875E',
      hair: '#1F1714',
      hairHighlight: '#41322C',
      sweater: '#1D5B79',
      scarf: '#C62828',
      beard: true,
      style: 'classic',
    },
    luna: {
      skin: '#EFC4A5',
      skinShadow: '#D39E7C',
      hair: '#241816',
      hairHighlight: '#4A3632',
      sweater: '#9E2A4B',
      scarf: '#F4C95D',
      style: 'wavyBob',
    },
    laus: {
      skin: '#EAB896',
      skinShadow: '#CE946E',
      hair: '#5A3422',
      hairHighlight: '#87543B',
      sweater: '#2B7A52',
      scarf: '#FAF5EC',
      style: 'wavyBob',
    },
    gil: {
      skin: '#E6AF89',
      skinShadow: '#C78C65',
      hair: '#291E19',
      hairHighlight: '#4F3D35',
      sweater: '#B5382A',
      scarf: '#E8A838',
      mustache: true,
      style: 'classic',
    },
    salatiel: {
      skin: '#E3AA83',
      skinShadow: '#C4855D',
      hair: '#231A16',
      hairHighlight: '#463730',
      sweater: '#255F6E',
      scarf: '#F4D58D',
      glasses: true,
      style: 'shortCurly',
    },
    'abuelo-pancho': {
      skin: '#E6B493',
      skinShadow: '#C8906C',
      hair: '#D6D9DF',
      hairHighlight: '#F4F6F8',
      sweater: '#7D2847',
      scarf: '#E8A838',
      glasses: true,
      mustache: true,
      style: 'classic',
    },
  };

  const p = presets[id] ?? {
    skin: '#EAB896',
    skinShadow: '#CF9570',
    hair: '#35241D',
    hairHighlight: '#5A4136',
    sweater: member.suitColor,
    scarf: member.trimColor,
    glasses: false,
    beard: false,
    mustache: false,
    style: 'classic' as const,
  };

  const gradId = `candle-bg-${id}`;
  const skinGradId = `skin-${id}`;

  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#FCE1A6" />
          <stop offset="55%" stopColor="#D99648" />
          <stop offset="100%" stopColor="#7C451C" />
        </radialGradient>
        <radialGradient id={skinGradId} cx="45%" cy="40%" r="62%">
          <stop offset="0%" stopColor="#F5CCB0" />
          <stop offset="65%" stopColor={p.skin} />
          <stop offset="100%" stopColor={p.skinShadow} />
        </radialGradient>
      </defs>

      {/* Fondo cálido estilo cuento con luces bokeh de vela */}
      <rect width="120" height="120" fill={`url(#${gradId})`} />
      <circle cx="24" cy="34" r="9" fill="#FFF1C9" fillOpacity="0.32" />
      <circle cx="96" cy="40" r="11" fill="#FFE7A8" fillOpacity="0.28" />
      <circle cx="88" cy="22" r="5" fill="#FFF7DF" fillOpacity="0.45" />
      <circle cx="20" cy="70" r="7" fill="#FFDD94" fillOpacity="0.24" />

      {/* Cabello trasero para estilo largo/ondulado (Tía Ana) */}
      {p.style === 'wavyBob' && (
        <path
          d="M27,54 C24,78 30,96 39,102 L81,102 C90,96 96,78 93,54 C91,30 78,21 60,21 C42,21 29,30 27,54 Z"
          fill={p.hair}
        />
      )}

      {/* Suéter tejido y bufanda */}
      <path
        d="M16,120 C20,97 36,90 60,90 C84,90 100,97 104,120 Z"
        fill={p.sweater}
      />
      <path
        d="M36,94 Q60,104 84,94"
        fill="none"
        stroke="#FAF5EC"
        strokeOpacity="0.32"
        strokeWidth="3"
        strokeDasharray="4 4"
      />
      {p.scarf && (
        <path
          d="M37,89 Q60,103 83,89 Q86,98 81,103 Q60,113 39,103 Q34,98 37,89 Z"
          fill={p.scarf}
        />
      )}

      {/* Cuello */}
      <rect x="51" y="79" width="18" height="15" rx="7" fill={p.skinShadow} />

      {/* Orejas */}
      <circle cx="34" cy="60" r="6.5" fill={p.skin} />
      <circle cx="86" cy="60" r="6.5" fill={p.skin} />
      {p.style === 'wavyBob' && (
        <>
          <circle cx="34" cy="66" r="2.5" fill="#F3C969" />
          <circle cx="86" cy="66" r="2.5" fill="#F3C969" />
        </>
      )}

      {/* Rostro cálido */}
      <ellipse cx="60" cy="59" rx="26" ry="29" fill={`url(#${skinGradId})`} />

      {/* Mejillas sonrojadas de invierno */}
      <ellipse cx="44" cy="66" rx="6.5" ry="4.2" fill="#E36D6D" fillOpacity="0.42" />
      <ellipse cx="76" cy="66" rx="6.5" ry="4.2" fill="#E36D6D" fillOpacity="0.42" />

      {/* Barba corta amigable (Emmanuel) */}
      {p.beard && (
        <path
          d="M37,65 C39,81 48,88 60,88 C72,88 81,81 83,65 C79,73 72,77 60,77 C48,77 41,73 37,65 Z"
          fill={p.hair}
          fillOpacity="0.72"
        />
      )}

      {/* Cejas expresivas */}
      <path d="M43,49 Q49,45.5 54,48.5" fill="none" stroke={p.hair} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M66,48.5 Q71,45.5 77,49" fill="none" stroke={p.hair} strokeWidth="2.4" strokeLinecap="round" />

      {/* Ojos brillantes */}
      <circle cx="49" cy="56" r="3.4" fill="#2A1C16" />
      <circle cx="71" cy="56" r="3.4" fill="#2A1C16" />
      <circle cx="50.2" cy="54.8" r="1.2" fill="#FFFFFF" />
      <circle cx="72.2" cy="54.8" r="1.2" fill="#FFFFFF" />

      {/* Lentes dorados opcionales */}
      {p.glasses && (
        <g stroke="#2C2623" strokeWidth="1.9" fill="#FFFFFF" fillOpacity="0.14">
          <rect x="40.5" y="50.5" width="16.5" height="12" rx="4.5" />
          <rect x="63" y="50.5" width="16.5" height="12" rx="4.5" />
          <line x1="57" y1="56" x2="63" y2="56" />
        </g>
      )}

      {/* Nariz suave */}
      <path d="M59,58 Q62,63 58.5,65" fill="none" stroke="#B77858" strokeWidth="2" strokeLinecap="round" />

      {/* Bigote cálido opcional (ej. Abuelo Pancho, Gil) */}
      {p.mustache && (
        <path
          d="M46,69 Q53,64 60,67.5 Q67,64 74,69 Q67,72 60,70 Q53,72 46,69 Z"
          fill={p.hair}
        />
      )}

      {/* Sonrisa cálida */}
      <path
        d="M50,71 Q60,79 70,71"
        fill="#FFFFFF"
        stroke="#8C3B3B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Cabello frontal por estilo */}
      {p.style === 'shortCurly' && (
        <path
          d="M33,54 C32,33 44,23 60,23 C76,23 88,33 87,54 C84,42 76,36 62,37 C48,38 38,42 33,54 Z"
          fill={p.hair}
        />
      )}
      {p.style === 'spikyYoung' && (
        <path
          d="M33,53 C32,35 41,24 55,23 C60,18 67,22 73,24 C84,28 88,39 87,53 C82,42 74,38 64,37 C53,36 42,40 33,53 Z"
          fill={p.hair}
        />
      )}
      {p.style === 'wavyBob' && (
        <path
          d="M33,55 C33,34 45,24 60,24 C75,24 87,34 87,55 C81,43 72,36 62,36 C51,36 41,42 33,55 Z"
          fill={p.hair}
        />
      )}
      {p.style === 'classic' && (
        <path
          d="M34,53 C34,33 45,24 60,24 C75,24 86,33 86,53 C80,41 72,37 60,37 C48,37 40,41 34,53 Z"
          fill={p.hair}
        />
      )}

      {/* Destello suave en el cabello */}
      <path
        d="M44,32 Q58,27 72,32"
        fill="none"
        stroke={p.hairHighlight}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function ElfAvatar({
  member,
  size = 'md',
  showHat = true,
  isLeader = false,
}: ElfAvatarProps) {
  const candidateUrls = [member.avatarUrl, ...(member.fallbackUrls ?? [])].filter(
    (url) => typeof url === 'string' && url.trim().length > 0
  );
  const [urlIndex, setUrlIndex] = useState(0);

  useEffect(() => {
    setUrlIndex(0);
  }, [member.id]);

  const dims =
    size === 'sm'
      ? 'h-12 w-12'
      : size === 'lg'
        ? 'h-24 w-24'
        : 'h-[76px] w-[76px] sm:h-[84px] sm:w-[84px]';

  const currentUrl = urlIndex < candidateUrls.length ? candidateUrls[urlIndex] : null;

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${dims}`}>
      {/* Corona flotante sobre el gorro para el líder #1 en minijuegos */}
      {isLeader && (
        <div
          aria-label="Líder de minijuegos"
          className={`animate-crown-float pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 drop-shadow-[0_3px_6px_rgba(0,0,0,0.5)] ${
            size === 'sm' ? '-top-6' : size === 'lg' ? '-top-10' : '-top-8'
          }`}
        >
          <svg
            viewBox="0 0 48 34"
            className={size === 'sm' ? 'h-5 w-7' : 'h-7 w-10'}
            aria-hidden="true"
          >
            <path
              d="M6,28 L3,10 L15,18 L24,4 L33,18 L45,10 L42,28 Z"
              fill="#F5BE41"
              stroke="#8C5A0B"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="6" y="26" width="36" height="5" rx="2.5" fill="#E29A1B" stroke="#8C5A0B" strokeWidth="1.6" />
            <circle cx="24" cy="18" r="2.8" fill="#D93838" />
            <circle cx="14" cy="21" r="2.1" fill="#2CA368" />
            <circle cx="34" cy="21" r="2.1" fill="#2CA368" />
          </svg>
        </div>
      )}

      {/* Marco circular para foto/retrato */}
      <div className="relative h-full w-full overflow-hidden rounded-full border-[3px] border-[#F4D58D] bg-[#241914] shadow-[0_6px_16px_rgba(0,0,0,0.45)]">
        {currentUrl ? (
          <img
            key={currentUrl}
            src={currentUrl}
            alt={`Retrato de ${member.name}`}
            referrerPolicy="no-referrer"
            onError={() => setUrlIndex((idx) => idx + 1)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <StorybookPortraitFallback member={member} />
        )}
      </div>

      {/* Gorro navideño superpuesto en el borde superior para disimular el recorte */}
      {showHat && (
        <svg
          viewBox="0 0 110 62"
          aria-hidden="true"
          className={`pointer-events-none absolute z-20 drop-shadow-[0_4px_5px_rgba(0,0,0,0.42)] ${
            size === 'sm'
              ? '-top-4 -left-1.5 w-[124%]'
              : size === 'lg'
                ? '-top-7 -left-3 w-[126%]'
                : '-top-6 -left-2.5 w-[126%]'
          }`}
        >
          {/* Cuerpo del gorro doblado con pompon */}
          <path
            d="M15,44 C20,16 44,5 67,10 C83,14 93,24 96,35 C87,32 79,28 73,26 C79,32 82,38 82,44 Z"
            fill={member.hatColor}
            stroke="#591111"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          {/* Sombra sutil del pliegue */}
          <path
            d="M28,39 C35,23 50,15 66,17"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Borde esponjoso blanco sobre la frente */}
          <rect
            x="10"
            y="38"
            width="76"
            height="14"
            rx="7"
            fill="#FAF5EC"
            stroke="#DFD3BE"
            strokeWidth="1.4"
          />
          {/* Hoja de acebo y frutitas decorativas en el gorro */}
          <g transform="translate(24, 44)">
            <ellipse cx="-3" cy="0" rx="5.5" ry="2.8" transform="rotate(-22)" fill="#1E6B45" />
            <ellipse cx="4" cy="0.5" rx="5.5" ry="2.8" transform="rotate(20)" fill="#278254" />
            <circle cx="0.5" cy="1" r="2.4" fill="#D42F2F" />
            <circle cx="3.2" cy="-1.2" r="1.9" fill="#E34747" />
          </g>
          {/* Pompón blanco colgando a la derecha */}
          <circle cx="96" cy="36" r="8.5" fill="#FAF5EC" stroke="#DFD3BE" strokeWidth="1.3" />
        </svg>
      )}
    </div>
  );
}

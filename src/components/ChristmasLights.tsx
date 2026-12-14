const BULB_COLORS = [
  '#F5B942', // Oro cálido
  '#E04F4F', // Rojo acebo
  '#42B883', // Verde pino luminoso
  '#F6D776', // Ámbar vela
  '#7CC6FE', // Escarcha invernal
];

export function ChristmasLights() {
  const bulbs = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    color: BULB_COLORS[i % BULB_COLORS.length],
    group: i % 2 === 0 ? 'animate-twinkle-a' : 'animate-twinkle-b',
    drop: i % 3 === 1 ? 11 : i % 3 === 2 ? 14 : 9,
  }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-30 h-7 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        {/* Cable principal con ligera caída festiva */}
        <path
          d="M0,4 Q100,14 200,5 T400,6 T600,5 T800,6 T1000,5 T1200,5"
          fill="none"
          stroke="#1A2E26"
          strokeWidth="2.5"
        />
        {bulbs.map((bulb, idx) => {
          const cx = 34 + idx * 66.5;
          const cy = bulb.drop;
          return (
            <g key={bulb.id} transform={`translate(${cx}, ${cy})`}>
              {/* Casquillo */}
              <rect x="-3" y="-5" width="6" height="5" rx="1.2" fill="#2A3B32" />
              {/* Foco brillante */}
              <ellipse
                cx="0"
                cy="4.5"
                rx="4.6"
                ry="6.6"
                fill={bulb.color}
                style={{ color: bulb.color }}
                className={bulb.group}
              />
              {/* Brillo interior */}
              <circle cx="-1.3" cy="2.5" r="1.3" fill="#FFFFFF" fillOpacity="0.65" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Pixel-art style face matching the OLED expressions, rendered in SVG
const FACES = {
  Happy: ({ s }) => (
    <>
      {/* eyes */}
      <circle cx={s*0.35} cy={s*0.38} r={s*0.09} fill="currentColor" />
      <circle cx={s*0.65} cy={s*0.38} r={s*0.09} fill="currentColor" />
      <circle cx={s*0.37} cy={s*0.41} r={s*0.04} fill="var(--cream)" />
      <circle cx={s*0.67} cy={s*0.41} r={s*0.04} fill="var(--cream)" />
      {/* smile arc */}
      <path d={`M ${s*0.3} ${s*0.62} Q ${s*0.5} ${s*0.82} ${s*0.7} ${s*0.62}`}
        fill="none" stroke="currentColor" strokeWidth={s*0.045} strokeLinecap="round" />
    </>
  ),

  Thirsty: ({ s }) => (
    <>
      {/* big sad eyes */}
      <circle cx={s*0.35} cy={s*0.38} r={s*0.10} fill="none" stroke="currentColor" strokeWidth={s*0.04} />
      <circle cx={s*0.35} cy={s*0.38} r={s*0.05} fill="currentColor" />
      <circle cx={s*0.65} cy={s*0.38} r={s*0.10} fill="none" stroke="currentColor" strokeWidth={s*0.04} />
      <circle cx={s*0.65} cy={s*0.38} r={s*0.05} fill="currentColor" />
      {/* teardrops */}
      <ellipse cx={s*0.32} cy={s*0.54} rx={s*0.03} ry={s*0.05} fill="#7ab4d4" />
      <ellipse cx={s*0.62} cy={s*0.54} rx={s*0.03} ry={s*0.05} fill="#7ab4d4" />
      {/* frown */}
      <path d={`M ${s*0.3} ${s*0.74} Q ${s*0.5} ${s*0.58} ${s*0.7} ${s*0.74}`}
        fill="none" stroke="currentColor" strokeWidth={s*0.045} strokeLinecap="round" />
    </>
  ),

  Stressed: ({ s }) => (
    <>
      {/* angry brows */}
      <line x1={s*0.22} y1={s*0.22} x2={s*0.44} y2={s*0.30} stroke="currentColor" strokeWidth={s*0.045} strokeLinecap="round" />
      <line x1={s*0.56} y1={s*0.30} x2={s*0.78} y2={s*0.22} stroke="currentColor" strokeWidth={s*0.045} strokeLinecap="round" />
      {/* eyes */}
      <circle cx={s*0.35} cy={s*0.42} r={s*0.08} fill="none" stroke="currentColor" strokeWidth={s*0.04} />
      <circle cx={s*0.35} cy={s*0.42} r={s*0.03} fill="currentColor" />
      <circle cx={s*0.65} cy={s*0.42} r={s*0.08} fill="none" stroke="currentColor" strokeWidth={s*0.04} />
      <circle cx={s*0.65} cy={s*0.42} r={s*0.03} fill="currentColor" />
      {/* wavy mouth */}
      <path d={`M ${s*0.28} ${s*0.72} L ${s*0.38} ${s*0.66} L ${s*0.5} ${s*0.72} L ${s*0.62} ${s*0.66} L ${s*0.72} ${s*0.72}`}
        fill="none" stroke="currentColor" strokeWidth={s*0.04} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  Critical: ({ s }) => {
    return (
      <>
        {/* angry brows */}
        <line x1={s*0.22} y1={s*0.22} x2={s*0.44} y2={s*0.30} stroke="currentColor" strokeWidth={s*0.05} strokeLinecap="round" />
        <line x1={s*0.56} y1={s*0.30} x2={s*0.78} y2={s*0.22} stroke="currentColor" strokeWidth={s*0.05} strokeLinecap="round" />
        {/* X eyes */}
        <line x1={s*0.27} y1={s*0.34} x2={s*0.43} y2={s*0.50} stroke="currentColor" strokeWidth={s*0.05} strokeLinecap="round" />
        <line x1={s*0.43} y1={s*0.34} x2={s*0.27} y2={s*0.50} stroke="currentColor" strokeWidth={s*0.05} strokeLinecap="round" />
        <line x1={s*0.57} y1={s*0.34} x2={s*0.73} y2={s*0.50} stroke="currentColor" strokeWidth={s*0.05} strokeLinecap="round" />
        <line x1={s*0.73} y1={s*0.34} x2={s*0.57} y2={s*0.50} stroke="currentColor" strokeWidth={s*0.05} strokeLinecap="round" />
        {/* wavy mouth */}
        <path d={`M ${s*0.28} ${s*0.72} L ${s*0.38} ${s*0.66} L ${s*0.5} ${s*0.72} L ${s*0.62} ${s*0.66} L ${s*0.72} ${s*0.72}`}
          fill="none" stroke="currentColor" strokeWidth={s*0.04} strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  },

  Thriving: ({ s }) => (
    <>
      {/* star eyes */}
      <text x={s*0.18} y={s*0.46} fontSize={s*0.22} fill="currentColor">✦</text>
      <text x={s*0.56} y={s*0.46} fontSize={s*0.22} fill="currentColor">✦</text>
      {/* rosy cheeks */}
      <circle cx={s*0.18} cy={s*0.60} r={s*0.07} fill="#e8a0a0" opacity="0.5" />
      <circle cx={s*0.82} cy={s*0.60} r={s*0.07} fill="#e8a0a0" opacity="0.5" />
      {/* big smile */}
      <path d={`M ${s*0.22} ${s*0.60} Q ${s*0.5} ${s*0.90} ${s*0.78} ${s*0.60}`}
        fill="none" stroke="currentColor" strokeWidth={s*0.05} strokeLinecap="round" />
    </>
  ),

  Sleepy: ({ s }) => (
    <>
      {/* half-closed eyes (rectangles) */}
      <rect x={s*0.22} y={s*0.36} width={s*0.22} height={s*0.06} rx={s*0.03} fill="currentColor" />
      <rect x={s*0.56} y={s*0.36} width={s*0.22} height={s*0.06} rx={s*0.03} fill="currentColor" />
      {/* ZZZ */}
      <text x={s*0.72} y={s*0.22} fontSize={s*0.12} fill="currentColor" opacity="0.6">z</text>
      <text x={s*0.80} y={s*0.14} fontSize={s*0.10} fill="currentColor" opacity="0.4">z</text>
      {/* gentle smile */}
      <path d={`M ${s*0.35} ${s*0.66} Q ${s*0.5} ${s*0.76} ${s*0.65} ${s*0.66}`}
        fill="none" stroke="currentColor" strokeWidth={s*0.04} strokeLinecap="round" />
    </>
  ),
};

const MOOD_COLORS = {
  Happy:    '#5a7a4a',
  Thirsty:  '#4a7ab5',
  Stressed: '#b5943a',
  Critical: '#b54a4a',
  Thriving: '#7a4ab5',
  Sleepy:   '#6b5344',
};

export default function PixelFace({ mood = 'Happy', size = 120 }) {
  const Face = FACES[mood] ?? FACES.Happy;
  const color = MOOD_COLORS[mood] ?? MOOD_COLORS.Happy;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ color, display: 'block' }}
    >
      {/* face bg circle */}
      <circle cx={size/2} cy={size/2} r={size/2 - 2} fill="var(--beige-mid)" stroke={color} strokeWidth="2" />
      <Face s={size} />
    </svg>
  );
}

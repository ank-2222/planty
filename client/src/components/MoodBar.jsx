import PixelFace from './PixelFace';

const MOOD_COLORS = {
  Happy:    { bg: '#d4e8c8', border: '#5a7a4a', text: '#3a5a2a' },
  Thirsty:  { bg: '#c8dce8', border: '#4a7ab5', text: '#2a4a7a' },
  Stressed: { bg: '#e8dcc8', border: '#b5943a', text: '#7a5a1a' },
  Critical: { bg: '#e8c8c8', border: '#b54a4a', text: '#7a2a2a' },
  Thriving: { bg: '#dcc8e8', border: '#7a4ab5', text: '#4a2a7a' },
  Sleepy:   { bg: '#e0dcd6', border: '#6b5344', text: '#3d2b1f' },
};

const MOOD_DESC = {
  Happy:    'Feeling good!',
  Thirsty:  'Need water...',
  Stressed: 'Too hot in here',
  Critical: 'HELP ME!!',
  Thriving: 'Absolutely thriving',
  Sleepy:   'Just chilling...',
};

export default function MoodBar({ mood, soilPct, lastSeen }) {
  const c = MOOD_COLORS[mood] ?? MOOD_COLORS.Happy;

  return (
    <div
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg border-2 transition-all duration-700"
      style={{ background: c.bg, borderColor: c.border }}
    >
      <PixelFace mood={mood} size={52} />

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-base tracking-wide" style={{ color: c.text }}>
            {mood}
          </span>
          <span className="text-xs opacity-60" style={{ color: c.text }}>
            {MOOD_DESC[mood]}
          </span>
        </div>

        {/* soil bar */}
        <div className="mt-1 flex items-center gap-2">
          <span className="text-xs opacity-50" style={{ color: c.text }}>soil</span>
          <div className="flex-1 h-2 rounded-full" style={{ background: c.border + '33' }}>
            <div
              className="h-2 rounded-full transition-all duration-700"
              style={{ width: `${soilPct ?? 0}%`, background: c.border }}
            />
          </div>
          <span className="text-xs font-bold" style={{ color: c.text }}>{soilPct ?? '--'}%</span>
        </div>
      </div>

      {lastSeen && (
        <span className="text-xs opacity-40 shrink-0" style={{ color: c.text }}>
          {lastSeen}
        </span>
      )}
    </div>
  );
}

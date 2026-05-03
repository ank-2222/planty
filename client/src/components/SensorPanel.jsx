import PixelFace from './PixelFace';

function StatRow({ label, value, unit, bar, barColor }) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-1 opacity-70">
        <span>{label}</span>
        <span className="font-bold" style={{ color: 'var(--soil)' }}>{value}{unit}</span>
      </div>
      {bar !== undefined && (
        <div className="h-1.5 rounded-full" style={{ background: 'var(--beige-dark)' }}>
          <div
            className="h-1.5 rounded-full transition-all duration-700"
            style={{ width: `${Math.min(bar, 100)}%`, background: barColor ?? 'var(--moss)' }}
          />
        </div>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-3 p-2.5 rounded-lg border" style={{ background: 'var(--cream)', borderColor: 'var(--beige-dark)' }}>
      <div className="text-xs uppercase tracking-widest opacity-50 mb-2">{title}</div>
      {children}
    </div>
  );
}

export default function SensorPanel({ data, loading }) {
  const soilPct  = data?.soil_raw != null ? Math.round(((4095 - data.soil_raw) / 4095) * 100) : null;
  const tempPct  = data?.temp_raw != null ? Math.round((data.temp_raw / 4095) * 100) : null;
  const mood     = data?.mood ?? 'Happy';

  return (
    <div className="flex flex-col h-full px-3 py-3 overflow-y-auto" style={{ background: 'var(--beige-mid)' }}>

      {/* big face */}
      <div className="flex flex-col items-center py-3 mb-2">
        <PixelFace mood={mood} size={90} />
        <div className="mt-2 text-sm font-bold tracking-wide" style={{ color: 'var(--bark)' }}>
          {mood}
        </div>
        {loading && <div className="text-xs opacity-40 mt-0.5">updating...</div>}
      </div>

      <Section title="Moisture">
        <StatRow label="Raw ADC"   value={data?.soil_raw ?? '--'} unit="" />
        <StatRow label="Moisture"  value={soilPct ?? '--'} unit="%" bar={soilPct} barColor="var(--moss)" />
        <StatRow label="Digital"   value={data?.soil_do === 1 ? 'DRY' : data?.soil_do === 0 ? 'OK' : '--'} unit="" />
      </Section>

      <Section title="Temperature">
        <StatRow label="Raw ADC"   value={data?.temp_raw ?? '--'} unit="" />
        <StatRow label="Temp"      value={data?.temp_celsius ?? '--'} unit="°C" bar={data?.temp_celsius != null ? Math.min(Math.max(((data.temp_celsius - 10) / 50) * 100, 0), 100) : undefined} barColor="#c47a4a" />
        <StatRow label="Digital"   value={data?.temp_do === 1 ? 'HIGH' : data?.temp_do === 0 ? 'OK' : '--'} unit="" />
      </Section>

      <Section title="Status">
        <div className="text-xs space-y-1">
          <div className="flex justify-between">
            <span className="opacity-50">Connection</span>
            <span style={{ color: data ? 'var(--moss)' : '#b54a4a' }}>
              {data ? '● live' : '○ no data'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="opacity-50">Mood</span>
            <span className="font-bold">{mood}</span>
          </div>
        </div>
      </Section>
    </div>
  );
}

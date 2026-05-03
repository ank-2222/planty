import { useEffect, useRef } from 'react';

const TYPE_STYLE = {
  info:    { color: 'var(--moss-light)', prefix: '[info]' },
  data:    { color: '#7ab4d4',           prefix: '[data]' },
  chat:    { color: '#c4a44a',           prefix: '[chat]' },
  error:   { color: '#c45a4a',           prefix: '[err] ' },
  system:  { color: 'var(--bark-light)', prefix: '[sys] ' },
};

export default function ConsoleLog({ logs }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div
      className="flex flex-col h-full overflow-y-auto p-3 text-xs"
      style={{ background: '#1e1a16', color: '#c8b89a', fontFamily: 'Courier New, monospace' }}
    >
      <div className="opacity-40 mb-2 border-b pb-1" style={{ borderColor: '#3a3028' }}>
        ── planty console ──
      </div>

      {logs.length === 0 && (
        <div className="opacity-30 italic">waiting for data...</div>
      )}

      {logs.map((log, i) => {
        const s = TYPE_STYLE[log.type] ?? TYPE_STYLE.info;
        return (
          <div key={i} className="flex gap-2 mb-0.5 leading-5">
            <span className="opacity-30 shrink-0">{log.time}</span>
            <span className="shrink-0" style={{ color: s.color }}>{s.prefix}</span>
            <span className="break-all opacity-80">{log.msg}</span>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}

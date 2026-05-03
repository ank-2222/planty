import { useState, useEffect, useCallback, useRef } from 'react';
import SensorPanel from './components/SensorPanel';
import ChatPanel from './components/ChatPanel';
import { fetchLatest } from './api';

const SESSION_ID = `planty-${Date.now()}`;
const POLL_MS = 5000;

function now() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function App() {
  const [sensorData, setSensorData] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [logs, setLogs]             = useState([]);
  const prevMood = useRef(null);

  const addLog = useCallback((type, msg) => {
    setLogs(prev => [...prev.slice(-199), { type, msg, time: now() }]);
  }, []);

  const poll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchLatest();
      if (data && Object.keys(data).length > 0) {
        setSensorData(data);
        if (data.mood !== prevMood.current) {
          addLog('data', `mood → ${data.mood} | soil ${data.soil_raw} | temp ${data.temp_celsius != null ? `${data.temp_celsius}°C` : data.temp_raw}`);
          prevMood.current = data.mood;
        }
      }
    } catch (err) {
      addLog('error', `poll failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [addLog]);

  useEffect(() => {
    addLog('system', `session started — ${SESSION_ID}`);
    addLog('system', `polling every ${POLL_MS / 1000}s`);
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => clearInterval(id);
  }, [poll, addLog]);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--beige)' }}>

      {/* ── LEFT: sensor panel + console ── */}
      <div className="flex flex-col w-64 shrink-0 border-r" style={{ borderColor: 'var(--beige-dark)' }}>

        {/* header */}
        <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: 'var(--beige-dark)' }}>
          <span className="text-lg">🪴</span>
          <span className="font-bold tracking-widest text-sm" style={{ color: 'var(--bark)' }}>PLANTY</span>
          <span
            className="ml-auto w-2 h-2 rounded-full"
            style={{ background: sensorData ? 'var(--moss)' : 'var(--beige-dark)' }}
            title={sensorData ? 'live' : 'no data'}
          />
        </div>

        {/* sensor panel */}
        <div className="flex-1 overflow-hidden">
          <SensorPanel data={sensorData} loading={loading} />
        </div>
      </div>

      {/* ── RIGHT: chat ── */}
      <div className="flex-1 overflow-hidden">
        <ChatPanel
          sensorData={sensorData}
          sessionId={SESSION_ID}
          addLog={addLog}
        />
      </div>
    </div>
  );
}

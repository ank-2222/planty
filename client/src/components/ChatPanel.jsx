import { useState, useRef, useEffect } from 'react';
import MoodBar from './MoodBar';
import { sendChat } from '../api';
import ReactMarkdown from 'react-markdown';

function ChatBubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="text-lg mr-2 self-end mb-1">🌿</div>
      )}
      <div
        className="max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed"
        style={isUser
          ? { background: 'var(--moss)', color: 'var(--cream)', borderBottomRightRadius: '4px' }
          : { background: 'var(--cream)', color: 'var(--soil)', border: '1px solid var(--beige-dark)', borderBottomLeftRadius: '4px' }
        }
      >
        {isUser
          ? msg.content
          : <div className="prose-planty"><ReactMarkdown>{msg.content}</ReactMarkdown></div>
        }
        <div className="text-xs opacity-40 mt-1 text-right">
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex mb-2 justify-start">
      <div className="text-lg mr-2 self-end mb-1">🌿</div>
      <div className="px-4 py-3 rounded-2xl text-sm" style={{ background: 'var(--cream)', border: '1px solid var(--beige-dark)', borderBottomLeftRadius: '4px' }}>
        <span className="inline-flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: 'var(--moss)', animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: 'var(--moss)', animationDelay: '150ms' }} />
          <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: 'var(--moss)', animationDelay: '300ms' }} />
        </span>
      </div>
    </div>
  );
}

export default function ChatPanel({ sensorData, sessionId, addLog }) {
  const [messages, setMessages] = useState([
    { role: 'model', content: "Hey there! I'm Planty 🌿 Ask me how I'm feeling, or anything about my health!", timestamp: new Date().toISOString() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const mood    = sensorData?.mood ?? 'Happy';
  const soilPct = sensorData?.soil_raw != null
    ? Math.round(((4095 - sensorData.soil_raw) / 4095) * 100)
    : null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    addLog('chat', `you: ${text}`);

    try {
      const data = await sendChat(sessionId, text);
      const botMsg = { role: 'model', content: data.response, timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, botMsg]);
      addLog('chat', `planty: ${data.response.slice(0, 60)}${data.response.length > 60 ? '…' : ''}`);
    } catch (err) {
      addLog('error', `chat failed: ${err.message}`);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "Oops, my roots are tangled... try again?",
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex flex-col h-full">

      {/* mood bar at top */}
      <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--beige-dark)' }}>
        <MoodBar mood={mood} soilPct={soilPct} lastSeen={sensorData ? 'live' : null} />
      </div>

      {/* messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {messages.map((msg, i) => (
          <ChatBubble key={i} msg={msg} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* input */}
      <div className="px-3 py-2 border-t flex gap-2" style={{ borderColor: 'var(--beige-dark)', background: 'var(--cream)' }}>
        <input
          className="flex-1 px-3 py-2 rounded-xl text-sm outline-none border focus:border-current transition-colors"
          style={{
            background: 'var(--beige)',
            border: '1.5px solid var(--beige-dark)',
            color: 'var(--soil)',
            fontFamily: 'inherit',
          }}
          placeholder="Talk to Planty..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="px-4 py-2 rounded-xl text-sm font-bold transition-opacity disabled:opacity-40 "
          style={{ background: 'var(--moss)', color: 'var(--cream)', fontFamily: 'inherit' }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

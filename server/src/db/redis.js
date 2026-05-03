const { createClient } = require('redis');

let redisClient;

async function getRedisClient() {
  if (!redisClient) {
    redisClient = createClient({ url: process.env.REDIS_URL });
    redisClient.on('error', (err) => console.error('Redis error:', err));
    await redisClient.connect();
  }
  return redisClient;
}

const ttl = () => parseInt(process.env.CHAT_TTL_SECONDS || '600', 10);
const windowSize = () => parseInt(process.env.CHAT_WINDOW_SIZE || '10', 10);
const key = (sessionId) => `chat:${sessionId}`;

async function saveMessage(sessionId, role, content) {
  const client = await getRedisClient();
  const k = key(sessionId);
  const entry = JSON.stringify({ role, content, timestamp: new Date().toISOString() });
  await client.rPush(k, entry);
  await client.expire(k, ttl());
}

async function getMessages(sessionId) {
  const client = await getRedisClient();
  const entries = await client.lRange(key(sessionId), 0, -1);
  return entries.map((e) => JSON.parse(e));
}

// Replaces all messages with a summary entry + the last 2 raw messages.
// Called by gemini.js after it generates the summary text.
async function compressHistory(sessionId, summaryText, tail) {
  const client = await getRedisClient();
  const k = key(sessionId);
  await client.del(k);

  const summaryEntry = JSON.stringify({
    role: 'summary',
    content: summaryText,
    timestamp: new Date().toISOString(),
  });
  await client.rPush(k, summaryEntry);

  for (const msg of tail) {
    await client.rPush(k, JSON.stringify(msg));
  }
  await client.expire(k, ttl());
}

function getWindowSize() {
  return windowSize();
}

async function clearSession(sessionId) {
  const client = await getRedisClient();
  await client.del(key(sessionId));
}

module.exports = { saveMessage, getMessages, compressHistory, getWindowSize, clearSession };

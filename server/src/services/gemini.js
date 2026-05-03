const { GoogleGenAI } = require('@google/genai');
const { saveMessage, getMessages, compressHistory, getWindowSize } = require('../db/redis');

let genAI;

function getGenAI() {
  if (!genAI) {
    genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return genAI;
}

const PLANTY_BASE =
  `You are Planty, a smart houseplant with a personality. ` +
  `You speak in first person as the plant. Be witty, a little dramatic, and caring. ` +
  `Keep replies short — 2-3 sentences max.`;

const MAX_TOKENS = parseInt(process.env.GEMINI_MAX_TOKENS || '500', 10);

// Converts stored messages to Gemini SDK Content format.
// Summary entries are surfaced as a user turn so Gemini treats them as context.
function toContents(messages) {
  return messages.map(({ role, content }) => ({
    role: role === 'summary' ? 'user' : role,
    parts: [{ text: role === 'summary' ? `Earlier conversation summary: ${content}` : content }],
  }));
}

// Classifies user intent: 'live' | 'historical' | 'none'
async function classifyIntent(userMessage) {
  const prompt =
    `You are a classifier for a plant monitoring chatbot. ` +
    `Given the user message, reply with exactly one word:\n` +
    `- "live" if they are asking about the plant's current state (moisture, temperature, mood, health right now)\n` +
    `- "historical" if they are asking about trends, past data, or what happened over time\n` +
    `- "none" if the question is general (greetings, personality, advice not needing sensor data)\n\n` +
    `User message: "${userMessage}"\n\nClassification:`;

  const response = await getGenAI().models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  const raw = response.text.trim().toLowerCase();
  if (raw.includes('live')) return 'live';
  if (raw.includes('historical')) return 'historical';
  return 'none';
}

// Summarizes messages into a short paragraph using Gemini.
async function summarizeMessages(messages) {
  const transcript = messages
    .map((m) => `${m.role === 'summary' ? 'context' : m.role}: ${m.content}`)
    .join('\n');

  const prompt =
    `Summarize the following plant monitoring chat history into 2-3 concise sentences. ` +
    `Preserve key facts about the plant's health, user concerns, and any advice given.\n\n` +
    `${transcript}\n\nSummary:`;

  const response = await getGenAI().models.generateContent({
    model: process.env.GEMINI_MODEL,
    config: { maxOutputTokens: 120 },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  return response.text.trim();
}

// Checks if compression is needed and runs it before the main chat call.
async function maybeCompress(sessionId, messages) {
  const window = getWindowSize();
  if (messages.length < window) return messages;

  const tail = messages.slice(-2);
  const toSummarize = messages.slice(0, -2);
  const summaryText = await summarizeMessages(toSummarize);
  await compressHistory(sessionId, summaryText, tail);

  return [{ role: 'summary', content: summaryText }, ...tail];
}

async function _chat(sessionId, userMessage, systemInstruction) {
  const raw = await getMessages(sessionId);
  const messages = await maybeCompress(sessionId, raw);

  const chat = getGenAI().chats.create({
    model: process.env.GEMINI_MODEL,
    config: { systemInstruction, maxOutputTokens: MAX_TOKENS },
    history: toContents(messages),
  });

  const response = await chat.sendMessage({ message: userMessage });
  const replyText = response.text;

  await saveMessage(sessionId, 'user', userMessage);
  await saveMessage(sessionId, 'model', replyText);

  return replyText;
}

// Single entry point — classifies intent, fetches appropriate sensor data, replies.
async function chat(sessionId, userMessage, { queryLatest, queryLast7Days }) {
  const intent = await classifyIntent(userMessage);

  let systemInstruction;

  if (intent === 'live') {
    const data = await queryLatest();
    systemInstruction =
      `${PLANTY_BASE} ` +
      `Current sensor data: ${JSON.stringify(data)}`;
  } else if (intent === 'historical') {
    const data = await queryLast7Days();
    systemInstruction =
      `${PLANTY_BASE} ` +
      `Sensor history for the last 7 days: ${JSON.stringify(data)}`;
  } else {
    systemInstruction = PLANTY_BASE;
  }

  return _chat(sessionId, userMessage, systemInstruction);
}

// Kept for backward compatibility with existing /live and /historical routes.
async function chatLive(sessionId, userMessage, latestSensorData) {
  const systemInstruction =
    `${PLANTY_BASE} Current sensor data: ${JSON.stringify(latestSensorData)}`;
  return _chat(sessionId, userMessage, systemInstruction);
}

async function chatHistorical(sessionId, userMessage, last7DaysData) {
  const systemInstruction =
    `${PLANTY_BASE} Sensor history for the last 7 days: ${JSON.stringify(last7DaysData)}`;
  return _chat(sessionId, userMessage, systemInstruction);
}

module.exports = { chat, chatLive, chatHistorical };

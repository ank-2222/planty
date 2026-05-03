const { Router } = require('express');
const { queryLatest, queryLast7Days } = require('../db/influx');
const { chat, chatLive, chatHistorical } = require('../services/gemini');
const { getMessages } = require('../db/redis');

const router = Router();

router.post('/', async (req, res) => {
  const { sessionId, message } = req.body;

  try {
    const response = await chat(sessionId, message, { queryLatest, queryLast7Days });
    res.json({ response });
  } catch (err) {
    console.error('chat error:', err);
    res.status(500).json({ error: 'Failed to get response' });
  }
});

router.post('/live', async (req, res) => {
  const { sessionId, message } = req.body;

  try {
    const latestSensorData = await queryLatest();
    const response = await chatLive(sessionId, message, latestSensorData);
    res.json({ response });
  } catch (err) {
    console.error('chatLive error:', err);
    res.status(500).json({ error: 'Failed to get live response' });
  }
});

router.post('/historical', async (req, res) => {
  const { sessionId, message } = req.body;

  try {
    const last7DaysData = await queryLast7Days();
    const response = await chatHistorical(sessionId, message, last7DaysData);
    res.json({ response });
  } catch (err) {
    console.error('chatHistorical error:', err);
    res.status(500).json({ error: 'Failed to get historical response' });
  }
});

router.get('/history/:sessionId', async (req, res) => {
  const { sessionId } = req.params;

  try {
    const messages = await getMessages(sessionId);
    res.json({ messages });
  } catch (err) {
    console.error('getMessages error:', err);
    res.status(500).json({ error: 'Failed to retrieve history' });
  }
});

module.exports = router;

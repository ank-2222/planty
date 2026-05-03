const { Router } = require('express');
const { writeSensorData, queryLatest } = require('../db/influx');

const router = Router();

router.get('/latest', async (req, res) => {
  try {
    const data = await queryLatest();
    res.json(data || {});
  } catch (err) {
    console.error('[DATA] queryLatest error:', err.message);
    res.status(500).json({ error: 'Failed to fetch latest data' });
  }
});

router.post('/', async (req, res) => {
  const { soil_raw, soil_do, temp_raw, temp_do, mood } = req.body;

  const soilPct = soil_raw != null
    ? Math.round(((4095 - soil_raw) / 4095) * 100)
    : null;

  let temp_celsius = null;
  if (temp_raw != null && temp_raw > 0) {
    // Linear calibration: empirically derived from KY-028 readings
    // anchor: temp_raw ~495 = ~27°C; slope tuned to ~0.05°C per ADC unit
    temp_celsius = Math.round((27 + (495 - temp_raw) * 0.05) * 10) / 10;
  }

  console.log(
    `[DATA] ${new Date().toISOString()} | ` +
    `mood=${mood} | ` +
    `soil_raw=${soil_raw} (${soilPct}%) soil_do=${soil_do} | ` +
    `temp_raw=${temp_raw} temp_celsius=${temp_celsius}°C temp_do=${temp_do}`
  );

  if (soil_raw == null || temp_raw == null || mood == null) {
    console.warn('[DATA] Missing required fields in payload:', req.body);
    return res.status(400).json({ error: 'Missing required fields: soil_raw, temp_raw, mood' });
  }

  try {
    await writeSensorData({ soil_raw, soil_do, temp_raw, temp_do, temp_celsius, mood });
    console.log('[DATA] Written to InfluxDB OK');
    res.json({ status: 'ok' });
  } catch (err) {
    console.error('[DATA] InfluxDB write error:', err.message);
    res.status(500).json({ error: 'Failed to write sensor data' });
  }
});

module.exports = router;

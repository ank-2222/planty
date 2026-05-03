 const { InfluxDBClient, Point } = require('@influxdata/influxdb3-client');

let client;

function getInfluxClient() {
  if (!client) {
    client = new InfluxDBClient({
      host: process.env.INFLUX_URL,
      token: process.env.INFLUX_TOKEN,
      database: process.env.INFLUX_DATABASE,
    });
  }
  return client;
}

async function writeSensorData({ soil_raw, soil_do, temp_raw, temp_do, temp_celsius, mood }) {
  const point = Point.measurement('sensor_data')
    .setTag('mood', mood)
    .setFloatField('soil_raw', soil_raw)
    .setFloatField('soil_do', soil_do)
    .setFloatField('temp_raw', temp_raw)
    .setFloatField('temp_do', temp_do);

  if (temp_celsius != null) point.setFloatField('temp_celsius', temp_celsius);

  await getInfluxClient().write(point);
}

async function queryLast7Days() {
  const sql = `
    SELECT *
    FROM sensor_data
    WHERE time >= now() - INTERVAL '7 days'
    ORDER BY time ASC
  `;
  const rows = [];
  for await (const row of getInfluxClient().query(sql)) {
    rows.push(row);
  }
  return rows;
}

async function queryLatest() {
  const sql = `
    SELECT *
    FROM sensor_data
    ORDER BY time DESC
    LIMIT 1
  `;
  for await (const row of getInfluxClient().query(sql)) {
    return row;
  }
  return null;
}

module.exports = { writeSensorData, queryLast7Days, queryLatest };

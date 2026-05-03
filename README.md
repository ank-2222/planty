# Planty 🌱

A full-stack IoT smart plant monitoring system. An ESP32 reads soil moisture and temperature sensors, displays a mood-reactive emoji face on an OLED screen, and sends data to a backend where **Planty** — an AI plant personality powered by Google Gemini — answers questions about the plant's health in real time.

---

## Features

- **Live sensor monitoring** — soil moisture and temperature polled every 5 seconds
- **Mood system** — 6 moods (Happy, Thriving, Thirsty, Stressed, Critical, Sleepy) shown on OLED + RGB LED + web dashboard
- **AI chat** — talk to Planty; it auto-decides whether to use live data, 7-day history, or answer generally
- **Conversational memory** — Redis-backed sliding window with automatic compression
- **Time-series storage** — InfluxDB for historical sensor trends

---

## Architecture

```
ESP32 (sensors + OLED)
    │
    │  POST /data every 5s
    ▼
Node.js / Express  ──── InfluxDB (sensor history)
    │                └── Redis    (chat sessions)
    │  REST API
    ▼
React + Vite (dashboard + chat UI)
```

---

## Project Structure

```
planty/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatPanel.jsx
│   │   │   ├── ConsoleLog.jsx
│   │   │   ├── MoodBar.jsx
│   │   │   ├── PixelFace.jsx
│   │   │   └── SensorPanel.jsx
│   │   ├── App.jsx
│   │   └── api.js
│   └── package.json
│
└── server/                  # Node.js / Express backend
    ├── src/
    │   ├── routes/
    │   │   ├── data.js      # Sensor ingestion
    │   │   └── chat.js      # Chat endpoints
    │   ├── services/
    │   │   └── gemini.js    # AI logic + intent classification
    │   ├── db/
    │   │   ├── influx.js    # InfluxDB client
    │   │   └── redis.js     # Redis client
    │   └── index.js         # Express entry point
    ├── planty_esp32.ino     # Arduino ESP32 firmware
    ├── .env.example         # Environment variable template
    └── package.json
```

---

## Hardware

| Component | Detail |
|-----------|--------|
| Microcontroller | ESP32 |
| Soil sensor | Analog (pin 34) + digital dry threshold (pin 33) |
| Temperature sensor | KY-028 analog (pin 32) + digital (pin 35) |
| Display | SSD1306 128×64 OLED (I2C, address 0x3C) |
| Indicator | RGB LED (pins 25, 26, 27) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- InfluxDB 3 running on port 8181
- Redis running on port 6379
- Google Gemini API key ([get one here](https://aistudio.google.com/))
- Arduino IDE with ESP32 board support (for firmware)

### Backend Setup

```bash
cd server
cp .env.example .env
# Fill in your API keys and DB credentials in .env
npm install
npm run dev
```

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

The client dev server proxies `/api` requests to `http://localhost:3000`.

### Arduino Firmware

Open `server/planty_esp32.ino` in Arduino IDE. Update the following before flashing:

```cpp
const char* ssid     = "your_wifi_ssid";
const char* password = "your_wifi_password";
const char* serverUrl = "http://<your-server-ip>:3000/data";
```

Flash to your ESP32 and the device will start sending data automatically.

---

## API Reference

| Method | Path | Body | Description |
|--------|------|------|-------------|
| GET | `/` | — | Health check |
| GET | `/data/latest` | — | Latest sensor snapshot |
| POST | `/data` | `{soil_raw, soil_do, temp_raw, temp_do, mood}` | Ingest sensor data from Arduino |
| POST | `/chat` | `{sessionId, message}` | Chat with Planty (auto-routes context) |
| GET | `/chat/history/:sessionId` | — | Retrieve stored session messages |

---

## Environment Variables

Copy `server/.env.example` to `server/.env` and fill in:

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 3000) |
| `INFLUX_URL` | InfluxDB base URL |
| `INFLUX_TOKEN` | InfluxDB auth token |
| `INFLUX_DATABASE` | InfluxDB database name |
| `REDIS_URL` | Redis connection URL |
| `CHAT_TTL_SECONDS` | Chat session expiry in seconds |
| `CHAT_WINDOW_SIZE` | Max messages before history compression |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model ID |
| `GEMINI_MAX_TOKENS` | Max tokens per Gemini response |

---

## Mood System

| Mood | Trigger | LED Color |
|------|---------|-----------|
| Thriving | Soil > 50%, cool temp | Purple |
| Happy | Soil 20–50%, good temp | Green |
| Thirsty | Soil < 20% or dry pin high | Blue |
| Stressed | Temp > 30°C | Yellow/Orange |
| Critical | Soil < 20% AND temp > 35°C | Red |
| Sleepy | Default / low activity | Gray |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Firmware | C++ (Arduino / ESP32) |
| Backend | Node.js, Express 5, dotenv |
| AI | Google Gemini (`@google/genai`) |
| Time-series DB | InfluxDB 3 |
| Cache | Redis 5 |
| Frontend | React 19, Vite, Tailwind CSS 4 |

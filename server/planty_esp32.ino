#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi
const char* ssid     = "act-6091_EXT";
const char* password = "72200012";
const char* serverURL = "http://192.168.0.102:3000/data";

// Pins
#define SOIL_AO 34
#define SOIL_DO 33
#define TEMP_AO 32
#define TEMP_DO 35
#define RGB_R   25
#define RGB_G   26
#define RGB_B   27

// OLED
#define SCREEN_WIDTH  128
#define SCREEN_HEIGHT 64
#define OLED_RESET    -1
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

String currentMood = "Happy";

// ─── SETUP ────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);

  pinMode(RGB_R, OUTPUT);
  pinMode(RGB_G, OUTPUT);
  pinMode(RGB_B, OUTPUT);
  pinMode(SOIL_DO, INPUT);
  pinMode(TEMP_DO, INPUT);

  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("OLED not found!");
    while (true);
  }
  display.clearDisplay();
  display.display();

  // Splash
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(20, 10);
  display.println("Planty");
  display.setTextSize(1);
  display.setCursor(28, 36);
  display.println("Waking up...");
  display.display();

  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected! IP: " + WiFi.localIP().toString());

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(10, 24);
  display.println("WiFi connected!");
  display.setCursor(10, 36);
  display.println(WiFi.localIP().toString());
  display.display();
  delay(1500);
}

// ─── MOOD ─────────────────────────────────────────────────
// temp_raw ~495 = 27°C; lower raw = higher temp (inverse relationship)
// 35°C → raw ~335, 30°C → raw ~435
String determineMood(int soilRaw, bool soilDry, int tempRaw) {
  int pct      = map(soilRaw, 4095, 0, 0, 100);
  bool tooHot  = (tempRaw < 335);  // > 35°C
  bool warm    = (tempRaw < 435);  // > 30°C

  if (tooHot && pct < 20) return "Critical";
  if (tooHot)             return "Stressed";
  if (pct < 20 || soilDry) return "Thirsty";
  if (!warm && pct > 80)  return "Thriving";
  if (pct > 50)           return "Happy";
  return "Sleepy";
}

// ─── RGB ──────────────────────────────────────────────────
void setRGB(int r, int g, int b) {
  analogWrite(RGB_R, r);
  analogWrite(RGB_G, g);
  analogWrite(RGB_B, b);
}

void setMoodColor(String mood) {
  static bool blink = false;
  if      (mood == "Happy")    setRGB(0, 200, 0);
  else if (mood == "Thirsty")  setRGB(0, 80, 255);
  else if (mood == "Stressed") setRGB(255, 200, 0);
  else if (mood == "Thriving") setRGB(100, 0, 200);
  else if (mood == "Sleepy")   setRGB(40, 40, 60);
  else if (mood == "Critical") {
    blink = !blink;
    blink ? setRGB(255, 0, 0) : setRGB(0, 0, 0);
  }
}

// ─── OLED HELPERS ─────────────────────────────────────────
// Draws a filled rounded eye at (cx, cy) with given radius
void drawEye(int cx, int cy, int r) {
  display.fillCircle(cx, cy, r, SSD1306_WHITE);
  display.fillCircle(cx + 1, cy + 1, r / 2, SSD1306_BLACK); // pupil offset
}

// Draws a simple arc smile (happy) or frown (sad) using pixels
void drawMouth(bool smile) {
  int cx = 64, cy = smile ? 46 : 50, r = 14;
  for (int x = -r; x <= r; x++) {
    int y = (int)sqrt((float)(r * r - x * x));
    if (smile) {
      display.drawPixel(cx + x, cy + y, SSD1306_WHITE);
    } else {
      display.drawPixel(cx + x, cy - y + 6, SSD1306_WHITE);
    }
  }
}

void drawWavyMouth() {
  // ﹏ wavy mouth
  for (int x = 44; x < 84; x += 10) {
    display.drawLine(x,     50, x + 5, 45, SSD1306_WHITE);
    display.drawLine(x + 5, 45, x + 10, 50, SSD1306_WHITE);
  }
}

// ─── OLED FACES ───────────────────────────────────────────
void drawFace(String mood, int soilPct, int tempRaw) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  if (mood == "Happy") {
    drawEye(38, 26, 7);
    drawEye(90, 26, 7);
    drawMouth(true);
  }

  else if (mood == "Thirsty") {
    // Big sad eyes with tear drop
    drawEye(38, 26, 8);
    drawEye(90, 26, 8);
    drawMouth(false);
    // Tear drops
    display.fillCircle(34, 38, 2, SSD1306_WHITE);
    display.fillCircle(86, 38, 2, SSD1306_WHITE);
  }

  else if (mood == "Stressed") {
    // Angled eyebrows + round eyes
    display.drawLine(28, 16, 48, 20, SSD1306_WHITE);
    display.drawLine(80, 20, 100, 16, SSD1306_WHITE);
    drawEye(38, 27, 6);
    drawEye(90, 27, 6);
    drawWavyMouth();
  }

  else if (mood == "Critical") {
    static bool blink = false;
    blink = !blink;
    // Angry brows
    display.drawLine(28, 18, 50, 24, SSD1306_WHITE);
    display.drawLine(78, 24, 100, 18, SSD1306_WHITE);
    if (blink) {
      // X eyes
      display.drawLine(30, 20, 46, 36, SSD1306_WHITE);
      display.drawLine(46, 20, 30, 36, SSD1306_WHITE);
      display.drawLine(82, 20, 98, 36, SSD1306_WHITE);
      display.drawLine(98, 20, 82, 36, SSD1306_WHITE);
    } else {
      drawEye(38, 28, 6);
      drawEye(90, 28, 6);
    }
    drawWavyMouth();
  }

  else if (mood == "Thriving") {
    // Star eyes
    display.setTextSize(2);
    display.setCursor(24, 18);
    display.print("* *");
    display.setTextSize(1);
    // Big smile
    for (int x = -18; x <= 18; x++) {
      int y = (int)sqrt((float)(18 * 18 - x * x));
      display.drawPixel(64 + x, 50 + y - 18, SSD1306_WHITE);
    }
    // Rosy cheeks
    display.drawCircle(22, 34, 4, SSD1306_WHITE);
    display.drawCircle(106, 34, 4, SSD1306_WHITE);
  }

  else if (mood == "Sleepy") {
    // Half-closed eyes (just lines)
    display.fillRect(28, 26, 20, 5, SSD1306_WHITE);
    display.fillRect(80, 26, 20, 5, SSD1306_WHITE);
    // ZZZ
    display.setTextSize(1);
    display.setCursor(98, 10);
    display.print("z");
    display.setCursor(104, 4);
    display.print("z");
    // Gentle smile
    drawMouth(true);
  }

  // ── Status bar at bottom ──
  display.drawLine(0, 55, 128, 55, SSD1306_WHITE);
  display.setTextSize(1);

  // Mood label left
  display.setCursor(2, 57);
  display.print(mood);

  // Soil % right
  String soilStr = "S:" + String(soilPct) + "%";
  display.setCursor(128 - soilStr.length() * 6, 57);
  display.print(soilStr);

  display.display();
}

// ─── SEND DATA ────────────────────────────────────────────
void sendData(int soilRaw, int soilDO, int tempRaw, int tempDO, String mood) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi lost, skipping send");
    return;
  }

  HTTPClient http;
  http.begin(serverURL);
  http.addHeader("Content-Type", "application/json");

  StaticJsonDocument<256> doc;
  // Send as floats to match InfluxDB schema
  doc["soil_raw"] = (float)soilRaw;
  doc["soil_do"]  = (float)soilDO;
  doc["temp_raw"] = (float)tempRaw;
  doc["temp_do"]  = (float)tempDO;
  doc["mood"]     = mood;

  String body;
  serializeJson(doc, body);

  int code = http.POST(body);
  Serial.println("POST " + String(code) + " | " + body);
  http.end();
}

// ─── LOOP ─────────────────────────────────────────────────
void loop() {
  int soilRaw = analogRead(SOIL_AO);
  int soilDO  = digitalRead(SOIL_DO);
  int tempRaw = analogRead(TEMP_AO);
  int tempDO  = digitalRead(TEMP_DO);

  bool soilDry = (soilDO == HIGH);
  int  soilPct = map(soilRaw, 4095, 0, 0, 100);

  currentMood = determineMood(soilRaw, soilDry, tempRaw);

  Serial.printf("Soil: %d (%d%%) | Temp: %d | Mood: %s\n",
                soilRaw, soilPct, tempRaw, currentMood.c_str());

  setMoodColor(currentMood);
  drawFace(currentMood, soilPct, tempRaw);
  sendData(soilRaw, soilDO, tempRaw, tempDO, currentMood);

  delay(5000);
}

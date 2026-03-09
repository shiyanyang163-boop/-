import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import multer from "multer";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Setup SQLite database
const dbPath = path.join(process.cwd(), "journal.db");
const db = new Database(dbPath);

// Initialize database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS daily_records (
    date TEXT PRIMARY KEY,
    sleep_minutes INTEGER,
    weight REAL
  );

  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    time TEXT,
    type TEXT,
    description TEXT,
    calories INTEGER,
    image_url TEXT
  );
`);

app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// API Routes

// Get daily record and meals
app.get("/api/daily/:date", (req, res) => {
  const { date } = req.params;
  
  const record = db.prepare("SELECT * FROM daily_records WHERE date = ?").get(date) || {
    date,
    sleep_minutes: null,
    weight: null,
  };
  
  const meals = db.prepare("SELECT * FROM meals WHERE date = ? ORDER BY time ASC").all(date);
  
  res.json({ record, meals });
});

// Update daily record (sleep/weight)
app.post("/api/daily/:date", (req, res) => {
  const { date } = req.params;
  const { sleep_minutes, weight } = req.body;
  
  const existing = db.prepare("SELECT * FROM daily_records WHERE date = ?").get(date);
  
  if (existing) {
    db.prepare("UPDATE daily_records SET sleep_minutes = COALESCE(?, sleep_minutes), weight = COALESCE(?, weight) WHERE date = ?").run(sleep_minutes, weight, date);
  } else {
    db.prepare("INSERT INTO daily_records (date, sleep_minutes, weight) VALUES (?, ?, ?)").run(date, sleep_minutes, weight);
  }
  
  res.json({ success: true });
});

// Add a meal
app.post("/api/meals", upload.single("image"), (req, res) => {
  const { date, time, type, description, calories } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;
  
  const stmt = db.prepare("INSERT INTO meals (date, time, type, description, calories, image_url) VALUES (?, ?, ?, ?, ?, ?)");
  const info = stmt.run(date, time, type, description, calories ? parseInt(calories) : 0, image_url);
  
  res.json({ success: true, id: info.lastInsertRowid, image_url });
});

// Delete a meal
app.delete("/api/meals/:id", (req, res) => {
  const { id } = req.params;
  db.prepare("DELETE FROM meals WHERE id = ?").run(id);
  res.json({ success: true });
});

// Analyze meal image with Gemini
app.post("/api/analyze-meal", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image provided" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Read file as base64
    const fileData = fs.readFileSync(req.file.path);
    const base64Data = fileData.toString("base64");
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: req.file.mimetype,
            },
          },
          {
            text: "Analyze this food image. Provide a short, friendly description of the food (like a journal entry, max 2 sentences) and estimate the calories. Return ONLY a JSON object with 'description' (string) and 'calories' (number). Example: {\"description\": \"A healthy looking salad with some grilled chicken.\", \"calories\": 350}",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI");
    }

    const result = JSON.parse(resultText);
    
    // Return the analysis and the image url so the client can submit the final meal
    res.json({
      description: result.description,
      calories: result.calories,
      image_url: `/uploads/${req.file.filename}`,
      filename: req.file.filename
    });
  } catch (error) {
    console.error("Error analyzing meal:", error);
    res.status(500).json({ error: "Failed to analyze meal" });
  }
});

// Get trends data
app.get("/api/trends", (req, res) => {
  const records = db.prepare("SELECT * FROM daily_records ORDER BY date ASC LIMIT 30").all();
  res.json(records);
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

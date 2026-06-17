import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
const port = process.env.PORT || 3000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://pitch-lab-genius.lovable.app",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin not allowed by CORS: ${origin}`));
  }
}));

app.use(express.json({ limit: "1mb" }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (_req, res) => {
  res.json({
    name: "PitchLab API",
    status: "ok",
    endpoints: ["GET /health", "POST /api/generate-pitch"]
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/generate-pitch", async (req, res) => {
  try {
    const {
      projectName,
      problem,
      audience,
      solution,
      technologies,
      stage
    } = req.body;

    const missingFields = [
      ["projectName", projectName],
      ["problem", problem],
      ["audience", audience],
      ["solution", solution],
      ["technologies", technologies],
      ["stage", stage]
    ]
      .filter(([, value]) => !value || String(value).trim().length === 0)
      .map(([key]) => key);

    if (missingFields.length > 0) {
      res.status(400).json({
        error: "Missing required fields",
        missingFields
      });
      return;
    }

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: "Eres un mentor experto de hackathons. Responde solo con JSON valido, sin markdown ni texto adicional."
        },
        {
          role: "user",
          content: `Genera una evaluacion de pitch para este proyecto:

Nombre del proyecto: ${projectName}
Problema: ${problem}
Publico objetivo: ${audience}
Solucion propuesta: ${solution}
Tecnologias usadas: ${technologies}
Estado actual del prototipo: ${stage}

Devuelve exactamente este formato JSON:
{
  "pitch": "Pitch de 60 segundos, claro y convincente.",
  "valueProposition": "Propuesta de valor en una frase.",
  "risks": ["Riesgo 1", "Riesgo 2", "Riesgo 3"],
  "improvements": ["Mejora 1", "Mejora 2", "Mejora 3"],
  "nextSteps": ["Paso 1", "Paso 2", "Paso 3"]
}`
        }
      ],
      temperature: 0.7
    });

    const text = response.output_text.trim();
    const pitchResult = JSON.parse(text);

    res.json(pitchResult);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Could not generate pitch",
      detail: process.env.NODE_ENV === "production" ? undefined : error.message
    });
  }
});

app.listen(port, () => {
  console.log(`PitchLab API running on http://localhost:${port}`);
});

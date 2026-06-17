# PitchLab API

Backend para el taller de hackathon: recibe los datos de un proyecto y genera un pitch usando IA.

## Ejecutar localmente

```bash
npm install
cp .env.example .env
npm run dev
```

En Windows PowerShell:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Edita `.env` y agrega tu `OPENAI_API_KEY`.

## Probar el health check

```bash
curl http://localhost:3000/health
```

## Probar el endpoint de IA

```bash
curl -X POST http://localhost:3000/api/generate-pitch \
  -H "Content-Type: application/json" \
  -d '{
    "projectName": "EcoRuta",
    "problem": "Los turistas no encuentran rutas sostenibles ni negocios locales responsables.",
    "audience": "Viajeros jovenes y turistas conscientes del medio ambiente.",
    "solution": "Una app que recomienda rutas personalizadas con transporte sostenible y actividades ecologicas.",
    "technologies": "React, mapas interactivos, Node.js e inteligencia artificial.",
    "stage": "Primera version funcional con recomendaciones simuladas."
  }'
```

## Variables de entorno para Render

```text
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4.1-mini
FRONTEND_URL=https://pitch-lab-genius.lovable.app
```

## Configuracion en Render

- Build command: `npm install`
- Start command: `npm start`
- Environment: Node

Cuando Render despliegue el backend, usa la URL publica para conectar Lovable:

```text
https://tu-backend.onrender.com/api/generate-pitch
```

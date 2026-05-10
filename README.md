# Lector de Instrumentos con IA

App web para leer instrumentos industriales con IA (Claude).

## Instalación local

```bash
npm install
ANTHROPIC_API_KEY=tu_api_key node server.js
```

Abre http://localhost:3000

## Deploy en Railway

1. Sube este proyecto a GitHub
2. En Railway: New Project → Deploy from GitHub
3. Agrega variable de entorno: `ANTHROPIC_API_KEY = tu_clave`
4. Railway detecta automáticamente Node.js y hace el deploy

## Estructura
```
instrument-reader/
├── server.js        ← Servidor Node.js + endpoint /analizar
├── package.json
└── public/
    └── index.html   ← App web (foto + análisis)
```

## Variables de entorno requeridas
| Variable | Descripción |
|---|---|
| `ANTHROPIC_API_KEY` | Clave de API de Anthropic (console.anthropic.com) |
| `PORT` | Puerto (Railway lo asigna automáticamente) |

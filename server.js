const express = require('express');
const multer = require('multer');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(express.static('public'));

app.post('/analizar', upload.single('imagen'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No se recibió imagen' });

  const tipo = req.body.tipo || 'instrumento';
  const rangoMin = parseFloat(req.body.rangoMin) || 0;
  const rangoMax = parseFloat(req.body.rangoMax) || 100;
  const instrId = req.body.instrId || 'INSTR-01';

  const base64 = req.file.buffer.toString('base64');
  const mediaType = req.file.mimetype;

  const prompt = `Eres un experto en instrumentación industrial. Analiza esta imagen de un ${tipo} y extrae la lectura actual de la aguja o indicador.

IMPORTANTE: Si el instrumento tiene dos puntas (punta gruesa y punta delgada), lee siempre el valor indicado por la punta delgada.

Responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional, sin backticks, sin markdown:
{
  "valor": <número con decimales si aplica>,
  "unidad": "<unidad de medida visible en el instrumento>",
  "confianza": "<alta|media|baja>",
  "nota": "<observación breve de máximo 15 palabras>",
  "marca": "<marca del instrumento si es visible, si no: Desconocida>"
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
          { type: 'text', text: prompt }
        ]
      }]
    });

    const raw = response.content.map(b => b.text || '').join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    const valor = parseFloat(parsed.valor);
    const enRango = valor >= rangoMin && valor <= rangoMax;

    res.json({
      ok: true,
      instrId,
      tipo,
      valor: valor.toFixed(2),
      unidad: parsed.unidad,
      confianza: parsed.confianza,
      nota: parsed.nota,
      marca: parsed.marca,
      enRango,
      rangoMin,
      rangoMax,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al analizar la imagen: ' + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));

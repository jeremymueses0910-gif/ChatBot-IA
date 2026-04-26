const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// IMPORTANTE: Esto permite que el navegador encuentre el CSS y el JS
app.use(express.static('public')); 

app.post('/api/chat', async (req, res) => {
    try {
        const { text, imageData, mimeType } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;
        
        // URL corregida para máxima compatibilidad
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

        const parts = [];
        if (text) parts.push({ text: text });
        if (imageData) {
            parts.push({
                inline_data: {
                    mime_type: mimeType,
                    data: imageData
                }
            });
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts }] })
        });

        const data = await response.json();

        if (data.error) {
            console.error("Error de Google:", data.error.message);
            return res.status(500).json({ error: data.error.message });
        }

        if (data.candidates && data.candidates[0].content) {
            res.json({ response: data.candidates[0].content.parts[0].text });
        } else {
            res.status(500).json({ error: "Respuesta incompleta de la IA." });
        }
    } catch (error) {
        res.status(500).json({ error: "Fallo de conexión interno." });
    }
});

app.listen(PORT, () => {
    console.log(`\n>>> SERVIDOR CORRIENDO EN: http://localhost:${PORT}`);
});
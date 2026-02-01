
const http = require('http');
const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// Base de datos en memoria para almacenar el historial de conversaciones por usuario.
// Para persistencia real en GitHub Actions, esto debería ser un archivo, una base de datos o un artefacto.
const conversations = {};

async function getGroqChatCompletion(messages) {
    return groq.chat.completions.create({
        messages,
        model: 'llama-3.1-8b-instant'
    });
}

const server = http.createServer(async (req, res) => {
    if (req.url === '/chat' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const { userId, prompt } = JSON.parse(body);

                if (!userId || !prompt) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Se requiere userId y prompt' }));
                    return;
                }

                // Inicializar el historial para un nuevo usuario
                if (!conversations[userId]) {
                    conversations[userId] = [{
                        role: "system",
                        content: "Eres un útil asistente de IA."
                    }];
                }

                // Añadir el mensaje del usuario al historial
                conversations[userId].push({
                    role: "user",
                    content: prompt
                });

                const chatCompletion = await getGroqChatCompletion(conversations[userId]);
                const aiResponse = chatCompletion.choices[0]?.message?.content || "No he podido procesar tu petición.";

                // Añadir la respuesta de la IA al historial
                conversations[userId].push({
                    role: "assistant",
                    content: aiResponse
                });

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ response: aiResponse }));

            } catch (error) {
                console.error('Ha ocurrido un error:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Error interno del servidor' }));
            }
        });

    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Ruta no encontrada. Usa el endpoint /chat con POST.' }));
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
    console.log('Usa el endpoint /chat para interactuar con el bot.');
});


const readline = require('readline');
const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("🤖 Chatbot listo. Escribe 'exit' para salir.");

async function getGroqChatCompletion(messages) {
    return groq.chat.completions.create({
        messages,
        model: 'llama-3.1-8b-instant'
    });
}

const conversationHistory = [{
    role: "system",
    content: "Eres un útil asistente de IA."
}];

function askQuestion() {
    rl.question('Tú: ', async (userInput) => {
        if (userInput.toLowerCase() === 'exit') {
            rl.close();
            return;
        }

        conversationHistory.push({
            role: "user",
            content: userInput
        });

        try {
            const chatCompletion = await getGroqChatCompletion(conversationHistory);
            const aiResponse = chatCompletion.choices[0]?.message?.content || "No he podido procesar tu petición.";
            
            console.log(`🤖 IA: ${aiResponse}`);

            conversationHistory.push({
                role: "assistant",
                content: aiResponse
            });

        } catch (error) {
            console.error('Ha ocurrido un error:', error);
        }

        askQuestion();
    });
}

askQuestion();

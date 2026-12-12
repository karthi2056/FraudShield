const getAiProviderConfig = () => {
    if (process.env.GROQ_API_KEY) {
        return {
            name: 'Groq',
            apiKey: process.env.GROQ_API_KEY,
            url: 'https://api.groq.com/openai/v1/chat/completions',
            model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
        };
    }

    if (process.env.OPENAI_API_KEY) {
        return {
            name: 'OpenAI',
            apiKey: process.env.OPENAI_API_KEY,
            url: 'https://api.openai.com/v1/chat/completions',
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
        };
    }

    return null;
};

module.exports = getAiProviderConfig;

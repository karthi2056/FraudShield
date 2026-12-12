const clientOrigins = (
    process.env.CLIENT_ORIGINS
    || process.env.CLIENT_URL
    || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

module.exports = clientOrigins;

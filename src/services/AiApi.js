import api from './api';

export const askForHelp = (messages) => api.post('/ai/help', { messages });

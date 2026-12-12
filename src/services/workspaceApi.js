import api from './api';

export const getWorkspaceActivity = () => api.get('/workspace/activity');
export const getWorkspaceMessages = () => api.get('/workspace/messages');

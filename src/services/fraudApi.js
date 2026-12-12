import api from './api';

export const getFraudAlerts = () => api.get('/fraud/alerts');
export const getFraudAlert = (id) => api.get(`/fraud/alerts/${id}`);
export const reviewFraudAlert = (id, data) =>
    api.patch(`/fraud/alerts/${id}/review`, data);
export const setBankAccountStatus = (id, data) =>
    api.patch(`/fraud/accounts/${id}/status`, data);
export const getAuditLogs = () => api.get('/fraud/audit-logs');

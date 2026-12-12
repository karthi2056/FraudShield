import api from './api';

export const getAdminDashboard = () => api.get('/admin/dashboard');
export const getAdminCustomers = () => api.get('/admin/customers');
export const getAdminAccounts = () => api.get('/admin/accounts');
export const getAdminTransactions = (params = {}) => api.get('/admin/transactions', { params });

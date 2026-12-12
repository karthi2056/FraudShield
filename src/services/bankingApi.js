import api from './api';

export const getBankAccount = () => api.get('/banking/account');
export const getBankBalance = () => api.get('/banking/balance');
export const getOwnUpi = () => api.get('/banking/upi');
export const verifyRecipient = (upiId) =>
    api.get(`/banking/recipients/verify/${encodeURIComponent(upiId)}`);
export const addBeneficiary = (data) => api.post('/banking/beneficiaries', data);
export const getBeneficiaries = () => api.get('/banking/beneficiaries');
export const removeBeneficiary = (id) => api.delete(`/banking/beneficiaries/${id}`);

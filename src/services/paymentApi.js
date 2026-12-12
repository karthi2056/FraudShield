import api from './api';

export const sendMoney = (data, idempotencyKey) =>
    api.post('/payments/send', data, {
        headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}
    });

export const verifyQrPayment = (payload) =>
    api.post('/payments/qr/verify', { payload });

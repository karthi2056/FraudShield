
import api from './api';

export const registerUser = (data) => {
    return api.post('/auth/register', data);
};

export const loginUser = (data) => {
    return api.post('/auth/login', data);
};

export const loginStaff = (data) => {
    return api.post('/auth/staff/login', data);
};

export const loginAdmin = (data) => {
    return api.post('/auth/admin/login', data);
};

export const logoutUser = () => {
    return api.post('/auth/logout');
};

export const getProfile = () => {
    return api.get('/auth/me');
};

export const getEmployeeDashboard = () => {
    return api.get('/staff/employee/dashboard');
};

export const getManagerDashboard = () => {
    return api.get('/staff/manager/dashboard');
};

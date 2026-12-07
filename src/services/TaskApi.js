
import api from './api';

export const getTasks = () => api.get('/tasks');

export const addTask = (data) => api.post('/tasks', data);

export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);

export const deleteTask = (id) => api.delete(`/tasks/${id}`);

export const summarizeTask = (id) => api.post(`/tasks/${id}/summarize`);

export const uploadTaskAttachment = (taskId, file) => {
    const formData = new FormData();

    formData.append('attachment', file);

    return api.post(
        `/tasks/${taskId}/attachment`,
        formData
    );
};

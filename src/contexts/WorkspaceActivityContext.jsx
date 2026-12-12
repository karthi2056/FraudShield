import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';
import { getWorkspaceActivity, getWorkspaceMessages } from '../services/workspaceApi';
import { WorkspaceActivityContext } from './WorkspaceActivityContext.js';

const mergeById = (current, incoming, newestFirst = false) => {
    const records = new Map();
    [...current, ...incoming].forEach((item) => records.set(item._id, item));
    const merged = [...records.values()].sort(
        (left, right) => new Date(left.createdAt) - new Date(right.createdAt)
    );
    return newestFirst ? merged.reverse().slice(0, 50) : merged.slice(-100);
};

export function WorkspaceActivityProvider({ user, children }) {
    const [activity, setActivity] = useState([]);
    const [messages, setMessages] = useState([]);
    const [connectionStatus, setConnectionStatus] = useState('connecting');
    const [unreadCount, setUnreadCount] = useState(0);
    const [error, setError] = useState('');
    const socketRef = useRef(null);
    const userId = user?._id || user?.id;

    useEffect(() => {
        if (!userId) return undefined;

        let mounted = true;
        const socket = io(new URL(api.defaults.baseURL, window.location.origin).origin, {
            withCredentials: true
        });
        socketRef.current = socket;

        Promise.all([getWorkspaceActivity(), getWorkspaceMessages()])
            .then(([activityResponse, messagesResponse]) => {
                if (!mounted) return;
                setActivity((current) => mergeById(
                    current,
                    activityResponse.data,
                    true
                ));
                setMessages((current) => mergeById(
                    current,
                    messagesResponse.data
                ));
                setError('');
            })
            .catch((requestError) => {
                if (mounted) {
                    setError(
                        requestError.response?.data?.message
                        || 'Unable to load workspace history'
                    );
                }
            });

        socket.on('connect', () => {
            if (mounted) {
                console.info('Workspace authentication successful');
                setConnectionStatus('connected');
                setError('');
            }
        });
        socket.on('disconnect', () => {
            if (mounted) setConnectionStatus('disconnected');
        });
        socket.on('connect_error', () => {
            if (mounted) {
                setConnectionStatus('disconnected');
                setError('Live workspace connection unavailable');
            }
        });
        socket.on('workspace:activity', (item) => {
            if (!mounted) return;
            setActivity((current) => mergeById(current, [item], true));
            if (window.location.pathname !== '/activity') {
                setUnreadCount((count) => count + 1);
            }
        });
        socket.on('workspace:message', (message) => {
            if (!mounted) return;
            setMessages((current) => mergeById(current, [message]));
            if (window.location.pathname !== '/activity') {
                setUnreadCount((count) => count + 1);
            }
        });

        return () => {
            mounted = false;
            socket.disconnect();
            if (socketRef.current === socket) socketRef.current = null;
        };
    }, [userId]);

    const sendMessage = useCallback((text) => new Promise((resolve, reject) => {
        const socket = socketRef.current;
        if (!socket?.connected) {
            reject(new Error('Connect to the workspace before sending a message'));
            return;
        }

        socket.timeout(5000).emit('workspace:message:send', { text }, (timeoutError, response) => {
            if (timeoutError) {
                reject(new Error('Message delivery timed out. Please try again.'));
                return;
            }
            if (!response?.ok) {
                reject(new Error(response?.error || 'Unable to send message'));
                return;
            }
            resolve();
        });
    }), []);

    const markRead = useCallback(() => setUnreadCount(0), []);

    return (
        <WorkspaceActivityContext.Provider value={{
            activity,
            messages,
            connectionStatus,
            unreadCount,
            error,
            sendMessage,
            markRead
        }}>
            {children}
        </WorkspaceActivityContext.Provider>
    );
}

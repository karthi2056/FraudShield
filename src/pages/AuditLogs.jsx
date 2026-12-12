import { useEffect, useState } from 'react';
import { getAuditLogs } from '../services/fraudApi';

function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        getAuditLogs()
            .then((response) => setLogs(response.data.logs))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load audit logs'));
    }, []);

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Audit Logs</h1>
            {error && <p role="alert" className="mt-4 text-red-400">{error}</p>}
            <div className="mt-6 space-y-3">
                {logs.map((log) => (
                    <article key={log._id} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                        <p className="font-semibold">{log.action}</p>
                        <p className="text-sm text-slate-400">{log.actor?.name || 'System'} · {log.entityType} · {new Date(log.createdAt).toLocaleString()}</p>
                    </article>
                ))}
                {logs.length === 0 && <p className="text-slate-400">No audit entries found.</p>}
            </div>
        </main>
    );
}

export default AuditLogs;

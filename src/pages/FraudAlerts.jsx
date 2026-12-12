import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getFraudAlerts, reviewFraudAlert } from '../services/fraudApi';

function FraudAlerts() {
    const { user } = useOutletContext();
    const isAdmin = user?.role === 'admin';
    const [alerts, setAlerts] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const loadAlerts = useCallback(() => {
        getFraudAlerts()
            .then((response) => setAlerts(response.data.alerts || []))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load fraud alerts'))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        void loadAlerts();
    }, [loadAlerts]);

    const review = async (alert, action) => {
        const remarks = window.prompt('Investigation remarks (optional):', '') || '';
        try {
            await reviewFraudAlert(alert._id, { action, remarks });
            await loadAlerts();
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to review fraud alert');
        }
    };

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Fraud Alerts</h1>
            <p className="mt-1 mb-6 text-slate-400">Risk alerts associated with your demo transactions.</p>
            {error && <p role="alert" className="text-red-400">{error}</p>}
            {loading ? <p className="text-slate-400">Loading…</p> : alerts.length === 0 ? (
                <p className="rounded-xl border border-slate-700 bg-slate-800 p-5 text-slate-400">No fraud alerts found.</p>
            ) : (
                <div className="space-y-4">
                    {alerts.map((alert) => (
                        <article key={alert._id} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div><p className="font-semibold">{alert.alertId}</p><p className="text-sm text-slate-400">{alert.riskLevel} risk · Score {alert.riskScore}</p></div>
                                <span className="rounded-full bg-red-500/20 px-3 py-1 text-sm text-red-300">{alert.status}</span>
                            </div>
                            <p className="mt-4 text-slate-300">{alert.explanation}</p>
                            {alert.triggeredRules?.length > 0 && <p className="mt-3 text-sm text-slate-400">Rules: {alert.triggeredRules.join(', ')}</p>}
                            {isAdmin && ['New', 'Under Review'].includes(alert.status) && (
                                <div className="mt-4 flex gap-3">
                                    <button type="button" onClick={() => void review(alert, 'approve')} className="rounded-lg bg-green-700 px-4 py-2">Approve held payment</button>
                                    <button type="button" onClick={() => void review(alert, 'reject')} className="rounded-lg bg-red-700 px-4 py-2">Reject held payment</button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}

export default FraudAlerts;

import { useEffect, useState } from 'react';
import { getAdminDashboard, getAdminTransactions } from '../services/adminApi';

function RiskAnalytics() {
    const [dashboard, setDashboard] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([getAdminDashboard(), getAdminTransactions({ riskMin: 30 })])
            .then(([dashboardResponse, transactionResponse]) => {
                setDashboard(dashboardResponse.data.analytics);
                setTransactions(transactionResponse.data.transactions);
            })
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load risk analytics'));
    }, []);

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Risk Analytics</h1>
            {error && <p role="alert" className="mt-4 text-red-400">{error}</p>}
            {dashboard && (
                <section className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <article className="rounded-xl border border-slate-700 bg-slate-800 p-5"><p className="text-slate-400">Suspicious alerts</p><p className="mt-2 text-2xl font-bold text-red-400">{dashboard.suspiciousAlerts}</p></article>
                    <article className="rounded-xl border border-slate-700 bg-slate-800 p-5"><p className="text-slate-400">Critical alerts</p><p className="mt-2 text-2xl font-bold text-red-500">{dashboard.criticalAlerts}</p></article>
                    <article className="rounded-xl border border-slate-700 bg-slate-800 p-5"><p className="text-slate-400">Medium+ risk transactions</p><p className="mt-2 text-2xl font-bold text-yellow-400">{transactions.length}</p></article>
                </section>
            )}
        </main>
    );
}

export default RiskAnalytics;

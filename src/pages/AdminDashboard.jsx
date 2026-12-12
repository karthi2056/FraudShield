import { useEffect, useState } from 'react';
import { getAdminDashboard } from '../services/adminApi';

function AdminDashboard() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        getAdminDashboard()
            .then((response) => setData(response.data.analytics))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load admin dashboard'));
    }, []);

    if (error) return <main className="p-6 text-red-400"><p role="alert">{error}</p></main>;
    if (!data) return <main className="p-6 text-slate-400">Loading admin dashboard…</main>;

    const cards = [
        ['Customers', data.totalCustomers],
        ['Active accounts', data.activeAccounts],
        ['Transactions', data.totalTransactions],
        ['Transaction value', `₹${(data.transactionValuePaise / 100).toLocaleString('en-IN')}`],
        ['Completed', data.completedTransactions],
        ['Held', data.heldTransactions],
        ['Suspicious alerts', data.suspiciousAlerts],
        ['Critical alerts', data.criticalAlerts]
    ];

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Fraud Monitoring Dashboard</h1>
            <p className="mt-1 mb-6 text-slate-400">Live statistics from the FraudShield database.</p>
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map(([label, value]) => (
                    <article key={label} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                        <p className="text-sm text-slate-400">{label}</p>
                        <p className="mt-2 text-2xl font-bold">{value}</p>
                    </article>
                ))}
            </section>
            <section className="mt-6 rounded-xl border border-slate-700 bg-slate-800 p-5">
                <h2 className="text-xl font-semibold">Recent fraud incidents</h2>
                {data.recentAlerts.length === 0 ? <p className="mt-4 text-slate-400">No recent fraud incidents.</p> : (
                    <div className="mt-4 space-y-3">
                        {data.recentAlerts.map((alert) => (
                            <article key={alert._id} className="border-b border-slate-700 pb-3">
                                <p className="font-semibold">{alert.alertId} · {alert.riskLevel} · {alert.riskScore}</p>
                                <p className="mt-1 text-sm text-slate-400">{alert.explanation}</p>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default AdminDashboard;

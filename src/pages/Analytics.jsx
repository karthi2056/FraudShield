import { useEffect, useState } from 'react';
import { getTransactions } from '../services/transactionApi';
import { getFraudAlerts } from '../services/fraudApi';

function Analytics() {
    const [transactions, setTransactions] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([getTransactions(), getFraudAlerts()])
            .then(([transactionResponse, alertResponse]) => {
                setTransactions(Array.isArray(transactionResponse.data) ? transactionResponse.data : []);
                setAlerts(alertResponse.data.alerts || []);
            })
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load analytics'));
    }, []);

    const completed = transactions.filter((item) => item.status === 'Completed');
    const held = transactions.filter((item) => item.status === 'On Hold');
    const failed = transactions.filter((item) => ['Failed', 'Rejected'].includes(item.status));
    const totalPaise = completed.reduce((sum, item) => sum + (item.amountPaise || Math.round((item.amount || 0) * 100)), 0);

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Spending Analytics</h1>
            <p className="mt-1 mb-6 text-slate-400">Statistics calculated from your demo transaction history.</p>
            {error && <p role="alert" className="text-red-400">{error}</p>}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <article className="rounded-xl border border-slate-700 bg-slate-800 p-5"><p className="text-slate-400">Completed value</p><p className="mt-2 text-2xl font-bold text-green-400">₹{(totalPaise / 100).toLocaleString('en-IN')}</p></article>
                <article className="rounded-xl border border-slate-700 bg-slate-800 p-5"><p className="text-slate-400">Completed</p><p className="mt-2 text-2xl font-bold">{completed.length}</p></article>
                <article className="rounded-xl border border-slate-700 bg-slate-800 p-5"><p className="text-slate-400">On hold / Rejected</p><p className="mt-2 text-2xl font-bold text-yellow-400">{held.length + failed.length}</p></article>
                <article className="rounded-xl border border-slate-700 bg-slate-800 p-5"><p className="text-slate-400">Fraud alerts</p><p className="mt-2 text-2xl font-bold text-red-400">{alerts.length}</p></article>
            </section>
        </main>
    );
}

export default Analytics;

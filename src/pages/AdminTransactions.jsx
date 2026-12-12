import { useCallback, useEffect, useState } from 'react';
import { getAdminTransactions } from '../services/adminApi';

function AdminTransactions() {
    const [transactions, setTransactions] = useState([]);
    const [status, setStatus] = useState('');
    const [referenceId, setReferenceId] = useState('');
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const response = await getAdminTransactions({
                ...(status ? { status } : {}),
                ...(referenceId ? { referenceId } : {})
            });
            setTransactions(response.data.transactions);
            setError('');
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to load transactions');
        }
    }, [status, referenceId]);

    useEffect(() => {
        getAdminTransactions({})
            .then((response) => setTransactions(response.data.transactions))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load transactions'));
    }, []);

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Transaction Monitoring</h1>
            <div className="mt-5 flex flex-wrap gap-3">
                <input value={referenceId} onChange={(event) => setReferenceId(event.target.value)} placeholder="Reference ID" className="rounded-lg border border-slate-700 bg-slate-800 p-3" />
                <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-800 p-3">
                    <option value="">All statuses</option>
                    {['Completed', 'Failed', 'On Hold', 'Rejected', 'Processing', 'Reversed'].map((item) => <option key={item}>{item}</option>)}
                </select>
                <button type="button" onClick={() => void load()} className="rounded-lg bg-blue-600 px-5 py-3 font-semibold">Filter</button>
            </div>
            {error && <p role="alert" className="mt-4 text-red-400">{error}</p>}
            <div className="mt-6 overflow-x-auto rounded-xl border border-slate-700 bg-slate-800">
                <table className="w-full text-left text-sm">
                    <thead className="text-slate-400"><tr><th className="p-3">Reference</th><th className="p-3">Sender</th><th className="p-3">Recipient</th><th className="p-3">Amount</th><th className="p-3">Risk</th><th className="p-3">Status</th></tr></thead>
                    <tbody>
                        {transactions.map((item) => (
                            <tr key={item._id} className="border-t border-slate-700">
                                <td className="p-3">{item.referenceId || '—'}</td>
                                <td className="p-3">{item.senderUser?.name || '—'}</td>
                                <td className="p-3">{item.recipientUser?.name || '—'}</td>
                                <td className="p-3">₹{((item.amountPaise || Math.round((item.amount || 0) * 100)) / 100).toLocaleString('en-IN')}</td>
                                <td className="p-3">{item.riskScore || 0}</td>
                                <td className="p-3">{item.status}</td>
                            </tr>
                        ))}
                        {transactions.length === 0 && <tr><td colSpan="6" className="p-5 text-center text-slate-400">No transactions found.</td></tr>}
                    </tbody>
                </table>
            </div>
        </main>
    );
}

export default AdminTransactions;

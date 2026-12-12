import { useEffect, useState } from 'react';
import { getAdminAccounts } from '../services/adminApi';
import { setBankAccountStatus } from '../services/fraudApi';

function AdminAccounts() {
    const [accounts, setAccounts] = useState([]);
    const [error, setError] = useState('');

    const load = () => {
        getAdminAccounts()
            .then((response) => setAccounts(response.data.accounts))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load accounts'));
    };

    useEffect(load, []);

    const changeStatus = async (account, status) => {
        try {
            await setBankAccountStatus(account._id, { status });
            await load();
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to update account');
        }
    };

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Bank Accounts</h1>
            {error && <p role="alert" className="mt-4 text-red-400">{error}</p>}
            <div className="mt-6 space-y-3">
                {accounts.map((account) => (
                    <article key={account._id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-slate-800 p-4">
                        <div>
                            <p className="font-semibold">{account.user?.name || 'Unknown customer'} · {account.upiId}</p>
                            <p className="text-sm text-slate-400">{account.accountNumber} · ₹{(account.balancePaise / 100).toLocaleString('en-IN')} · {account.status}</p>
                        </div>
                        <div className="flex gap-2">
                            {account.status !== 'Active' && <button type="button" onClick={() => void changeStatus(account, 'Active')} className="rounded bg-green-700 px-3 py-2 text-sm">Activate</button>}
                            {account.status !== 'Frozen' && <button type="button" onClick={() => void changeStatus(account, 'Frozen')} className="rounded bg-yellow-700 px-3 py-2 text-sm">Freeze</button>}
                            {account.status !== 'Closed' && <button type="button" onClick={() => void changeStatus(account, 'Closed')} className="rounded bg-red-700 px-3 py-2 text-sm">Close</button>}
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}

export default AdminAccounts;

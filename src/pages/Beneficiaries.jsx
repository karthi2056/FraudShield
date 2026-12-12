import { useCallback, useEffect, useState } from 'react';
import { addBeneficiary, getBeneficiaries, removeBeneficiary } from '../services/bankingApi';

function Beneficiaries() {
    const [items, setItems] = useState([]);
    const [upiId, setUpiId] = useState('');
    const [nickname, setNickname] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getBeneficiaries();
            setItems(response.data.beneficiaries);
            setError('');
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to load beneficiaries');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        getBeneficiaries()
            .then((response) => setItems(response.data.beneficiaries))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load beneficiaries'))
            .finally(() => setLoading(false));
    }, []);

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        try {
            await addBeneficiary({ upiId, nickname });
            setUpiId('');
            setNickname('');
            await load();
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to add beneficiary');
        }
    };

    const remove = async (id) => {
        try {
            await removeBeneficiary(id);
            await load();
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to remove beneficiary');
        }
    };

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Beneficiaries</h1>
            <p className="mt-1 mb-6 text-slate-400">Add and manage verified demo UPI recipients.</p>
            <form onSubmit={submit} className="mb-6 grid max-w-3xl grid-cols-1 gap-3 rounded-xl border border-slate-700 bg-slate-800 p-5 md:grid-cols-[1fr_1fr_auto]">
                <input value={upiId} onChange={(event) => setUpiId(event.target.value)} placeholder="UPI ID" className="rounded-lg border border-slate-700 bg-slate-950 p-3" required />
                <input value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="Nickname (optional)" maxLength={80} className="rounded-lg border border-slate-700 bg-slate-950 p-3" />
                <button type="submit" className="rounded-lg bg-blue-600 px-5 py-3 font-semibold">Add</button>
            </form>
            {error && <p role="alert" className="mb-4 text-red-400">{error}</p>}
            {loading ? <p className="text-slate-400">Loading…</p> : (
                <div className="max-w-3xl overflow-x-auto rounded-xl border border-slate-700 bg-slate-800">
                    {items.length === 0 ? <p className="p-5 text-slate-400">No beneficiaries yet.</p> : items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between border-b border-slate-700 p-4 last:border-0">
                            <div><p className="font-semibold">{item.nickname || item.displayName}</p><p className="text-sm text-slate-400">{item.displayName} · {item.upiId}</p></div>
                            <button type="button" onClick={() => void remove(item.id)} className="text-red-400">Remove</button>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
}

export default Beneficiaries;

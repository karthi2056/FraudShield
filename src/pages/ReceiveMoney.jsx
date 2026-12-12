import { useEffect, useState } from 'react';
import { getOwnUpi } from '../services/bankingApi';

function ReceiveMoney() {
    const [upiId, setUpiId] = useState('');
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        getOwnUpi().then((response) => setUpiId(response.data.upiId))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load UPI ID'));
    }, []);

    const copyUpi = async () => {
        await navigator.clipboard?.writeText(upiId);
        setCopied(true);
    };

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Receive Money</h1>
            <p className="mt-1 mb-6 text-slate-400">Share your simulated UPI ID or payment QR.</p>
            {error && <p role="alert" className="text-red-400">{error}</p>}
            {upiId && (
                <section className="max-w-md rounded-xl border border-slate-700 bg-slate-800 p-6 text-center">
                    <div className="mx-auto grid h-52 w-52 grid-cols-12 grid-rows-12 gap-[2px] rounded-lg bg-white p-4" aria-label="Simulated QR code">
                        {Array.from({ length: 144 }, (_, index) => (
                            <span key={index} className={`${(index * 7 + index / 12) % 3 < 1 ? 'bg-slate-900' : 'bg-white'}`} />
                        ))}
                    </div>
                    <p className="mt-5 text-sm text-slate-400">Your demo UPI ID</p>
                    <p className="mt-1 text-xl font-bold text-blue-300">{upiId}</p>
                    <button type="button" onClick={() => void copyUpi()} className="mt-5 rounded-lg bg-blue-600 px-5 py-3 font-semibold">
                        {copied ? 'Copied' : 'Copy UPI ID'}
                    </button>
                    <p className="mt-4 text-xs text-slate-500">Simulated payment QR — no real bank or UPI account is connected.</p>
                </section>
            )}
        </main>
    );
}

export default ReceiveMoney;

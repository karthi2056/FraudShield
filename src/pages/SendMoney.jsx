import { useState } from 'react';
import { verifyRecipient } from '../services/bankingApi';
import { sendMoney } from '../services/paymentApi';

const makeIdempotencyKey = () => (
    globalThis.crypto?.randomUUID?.()
    || `pay-${Date.now()}-${Math.random().toString(16).slice(2)}`
);

function SendMoney() {
    const [upiId, setUpiId] = useState('');
    const [recipient, setRecipient] = useState(null);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const verify = async (event) => {
        event.preventDefault();
        setError('');
        setRecipient(null);
        try {
            const response = await verifyRecipient(upiId);
            setRecipient(response.data.recipient);
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to verify UPI ID');
        }
    };

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        if (!recipient) {
            setError('Verify the recipient before sending money');
            return;
        }
        setLoading(true);
        try {
            const response = await sendMoney({
                recipientUpiId: recipient.upiId,
                amount,
                description
            }, makeIdempotencyKey());
            const transaction = response.data.transaction;
            setSuccess(`${response.data.message}. Reference: ${transaction.referenceId}`);
            setAmount('');
            setDescription('');
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Payment could not be submitted');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Send Money</h1>
            <p className="mt-1 mb-6 text-slate-400">Transfer simulated demo money to a verified FraudShield UPI ID.</p>

            <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
                <form onSubmit={verify} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                    <label className="text-sm text-slate-300" htmlFor="recipient-upi">Recipient UPI ID</label>
                    <input id="recipient-upi" value={upiId} onChange={(event) => setUpiId(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" placeholder="name@fraudshield" required />
                    <button type="submit" className="mt-4 w-full rounded-lg bg-blue-600 p-3 font-semibold">Verify recipient</button>
                </form>

                {recipient && (
                    <form onSubmit={submit} className="rounded-xl border border-green-800 bg-slate-800 p-5">
                        <p className="text-sm text-slate-400">Verified recipient</p>
                        <p className="mt-1 text-xl font-semibold text-green-400">{recipient.displayName}</p>
                        <p className="text-sm text-slate-300">{recipient.upiId}</p>

                        <label className="mt-5 block text-sm text-slate-300" htmlFor="send-amount">Amount (₹)</label>
                        <input id="send-amount" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" required />

                        <label className="mt-4 block text-sm text-slate-300" htmlFor="send-description">Description</label>
                        <input id="send-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" />

                        <button type="submit" disabled={loading} className="mt-5 w-full rounded-lg bg-green-600 p-3 font-semibold disabled:opacity-60">
                            {loading ? 'Processing…' : 'Confirm payment'}
                        </button>
                    </form>
                )}
            </div>
            {error && <p role="alert" className="mt-5 text-red-400">{error}</p>}
            {success && <p role="status" className="mt-5 text-green-400">{success}</p>}
        </main>
    );
}

export default SendMoney;

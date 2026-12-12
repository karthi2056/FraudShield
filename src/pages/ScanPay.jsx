import { useState } from 'react';
import { verifyQrPayment, sendMoney } from '../services/paymentApi';

function ScanPay() {
    const [payload, setPayload] = useState('');
    const [recipient, setRecipient] = useState(null);
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const verify = async (event) => {
        event.preventDefault();
        setError('');
        setRecipient(null);
        try {
            const response = await verifyQrPayment(payload);
            setRecipient(response.data.recipient);
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Invalid QR payment payload');
        }
    };

    const pay = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        try {
            const response = await sendMoney({
                recipientUpiId: recipient.upiId,
                amount,
                paymentType: 'QR'
            }, `qr-${Date.now()}-${Math.random().toString(16).slice(2)}`);
            setSuccess(`${response.data.message}. Reference: ${response.data.transaction.referenceId}`);
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'QR payment failed');
        }
    };

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Scan &amp; Pay</h1>
            <p className="mt-1 mb-6 text-slate-400">Paste or scan a FraudShield QR payload for backend verification.</p>
            <div className="max-w-xl space-y-4">
                <form onSubmit={verify} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                    <label htmlFor="qr-payload" className="text-sm text-slate-300">QR payload or UPI ID</label>
                    <input id="qr-payload" value={payload} onChange={(event) => setPayload(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" placeholder="fraudshield://pay/name@fraudshield" required />
                    <button type="submit" className="mt-4 rounded-lg bg-blue-600 px-5 py-3 font-semibold">Verify QR</button>
                </form>
                {recipient && (
                    <form onSubmit={pay} className="rounded-xl border border-green-800 bg-slate-800 p-5">
                        <p className="font-semibold text-green-400">Verified: {recipient.displayName}</p>
                        <p className="text-sm text-slate-300">{recipient.upiId}</p>
                        <label htmlFor="qr-amount" className="mt-4 block text-sm">Amount (₹)</label>
                        <input id="qr-amount" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 p-3" required />
                        <button type="submit" className="mt-4 rounded-lg bg-green-600 px-5 py-3 font-semibold">Pay</button>
                    </form>
                )}
            </div>
            {error && <p role="alert" className="mt-5 text-red-400">{error}</p>}
            {success && <p role="status" className="mt-5 text-green-400">{success}</p>}
        </main>
    );
}

export default ScanPay;

import { useEffect, useState } from 'react';
import { getAdminCustomers } from '../services/adminApi';

function AdminCustomers() {
    const [customers, setCustomers] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        getAdminCustomers()
            .then((response) => setCustomers(response.data.customers))
            .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load customers'));
    }, []);

    return (
        <main className="p-6 text-white">
            <h1 className="text-2xl font-bold">Customers</h1>
            {error && <p role="alert" className="mt-4 text-red-400">{error}</p>}
            <div className="mt-6 overflow-x-auto rounded-xl border border-slate-700 bg-slate-800">
                <table className="w-full text-left text-sm">
                    <thead className="text-slate-400"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Mobile</th><th className="p-3">UPI ID</th><th className="p-3">Account status</th></tr></thead>
                    <tbody>
                        {customers.map((customer) => (
                            <tr key={customer._id} className="border-t border-slate-700">
                                <td className="p-3">{customer.name}</td>
                                <td className="p-3">{customer.email}</td>
                                <td className="p-3">{customer.mobile || '—'}</td>
                                <td className="p-3">{customer.account?.upiId || '—'}</td>
                                <td className="p-3">{customer.account?.status || 'Missing account'}</td>
                            </tr>
                        ))}
                        {customers.length === 0 && <tr><td colSpan="5" className="p-5 text-center text-slate-400">No customers found.</td></tr>}
                    </tbody>
                </table>
            </div>
        </main>
    );
}

export default AdminCustomers;

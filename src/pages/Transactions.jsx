
import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction
} from '../services/transactionApi';

function Transactions() {
    const { user } = useOutletContext();
    const isAdmin = user?.role === 'admin';
    const [transactions, setTransactions] = useState([]);
    const [customerName, setCustomerName] = useState('');
    const [amount, setAmount] = useState('');
    const [location, setLocation] = useState('');
    const [transactionType, setTransactionType] = useState('UPI');
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');

    const loadTransactions = async () => {
        try {
            const response = await getTransactions();
            setTransactions(response.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load transactions');
        }
    };

    useEffect(() => {
        let ignore = false;

        getTransactions()
            .then((response) => {
                if (!ignore) {
                    setTransactions(response.data);
                    setError('');
                }
            })
            .catch((err) => {
                if (!ignore) {
                    setError(err.response?.data?.message || 'Unable to load transactions');
                }
            });

        return () => {
            ignore = true;
        };
    }, []);

    const resetForm = () => {
        setCustomerName('');
        setAmount('');
        setLocation('');
        setTransactionType('UPI');
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = {
            customerName,
            amount: Number(amount),
            location,
            transactionType
        };

        try {
            if (editingId) {
                await updateTransaction(editingId, data);
            } else {
                await addTransaction(data);
            }

            resetForm();
            await loadTransactions();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to save transaction');
        }
    };

    const handleEdit = (transaction) => {
        setCustomerName(transaction.customerName);
        setAmount(String(transaction.amount));
        setLocation(transaction.location);
        setTransactionType(transaction.transactionType);
        setEditingId(transaction._id);
    };

    const handleDelete = async (id) => {
        try {
            await deleteTransaction(id);
            await loadTransactions();

            if (editingId === id) {
                resetForm();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to delete transaction');
        }
    };

    return (
        <div className="p-6 text-white">
            <h1 className="text-2xl font-bold">Transactions</h1>
            <p className="text-gray-400 mt-1 mb-6">
                {isAdmin ? 'Add and manage customer transactions' : 'View customer transactions'}
            </p>

            {isAdmin && <div className="bg-slate-800 p-6 rounded-xl mb-6">
                <h2 className="text-xl font-semibold mb-5">
                    {editingId ? 'Update Transaction' : 'Add New Transaction'}
                </h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="Customer Name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="p-3 rounded-lg bg-slate-900 border border-slate-700"
                        required
                    />

                    <input
                        type="number"
                        placeholder="Amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="p-3 rounded-lg bg-slate-900 border border-slate-700"
                        min="1"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="p-3 rounded-lg bg-slate-900 border border-slate-700"
                        required
                    />

                    <select
                        value={transactionType}
                        onChange={(e) => setTransactionType(e.target.value)}
                        className="p-3 rounded-lg bg-slate-900 border border-slate-700"
                    >
                        <option value="UPI">UPI</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Debit Card">Debit Card</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash</option>
                    </select>

                    <div className="md:col-span-2 flex gap-3">
                        <button
                            type="submit"
                            className="bg-blue-600 px-5 py-3 rounded-lg hover:bg-blue-700"
                        >
                            {editingId ? 'Update Transaction' : 'Add Transaction'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="bg-slate-600 px-5 py-3 rounded-lg"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>}

            {error && (
                <p className="text-red-400 mb-4">{error}</p>
            )}

            <div className="bg-slate-800 p-5 rounded-xl overflow-x-auto">
                <h2 className="text-xl font-semibold mb-4">All Transactions</h2>

                <table className="w-full text-left">
                    <thead>
                        <tr className="text-gray-400 border-b border-slate-700">
                            <th className="p-3">Customer</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Location</th>
                            <th className="p-3">Type</th>
                            <th className="p-3">Status</th>
                            {isAdmin && <th className="p-3">Actions</th>}
                        </tr>
                    </thead>

                    <tbody>
                        {transactions.map((transaction) => (
                            <tr key={transaction._id} className="border-b border-slate-700">
                                <td className="p-3">{transaction.customerName}</td>
                                <td className="p-3">
                                    ₹{Number(transaction.amount).toLocaleString('en-IN')}
                                </td>
                                <td className="p-3">{transaction.location}</td>
                                <td className="p-3">{transaction.transactionType}</td>
                                <td className="p-3">
                                    <span className={transaction.status === 'Fraud' ? 'text-red-400' : 'text-green-400'}>
                                        {transaction.status}
                                    </span>
                                </td>
                                {isAdmin && <td className="p-3">
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleEdit(transaction)}
                                            className="text-blue-400"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(transaction._id)}
                                            className="text-red-400"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>}
                            </tr>
                        ))}

                        {transactions.length === 0 && (
                            <tr>
                                <td colSpan={isAdmin ? 6 : 5} className="p-5 text-center text-gray-400">
                                    No transactions found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Transactions;

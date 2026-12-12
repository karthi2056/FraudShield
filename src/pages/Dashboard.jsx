import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBankAccount } from '../services/bankingApi';
import { getTransactions } from '../services/transactionApi';
import { getFraudAlerts } from '../services/fraudApi';

function Dashboard() {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    Promise.all([
      getBankAccount(),
      getTransactions(),
      getFraudAlerts()
    ]).then(([accountResponse, transactionResponse, alertResponse]) => {
      if (ignore) return;
      setAccount(accountResponse.data.account);
      setTransactions(Array.isArray(transactionResponse.data) ? transactionResponse.data : []);
      setAlerts(alertResponse.data.alerts || []);
    }).catch((requestError) => {
      if (!ignore) {
        setError(requestError.response?.data?.message || 'Unable to load dashboard');
      }
    }).finally(() => {
      if (!ignore) setLoading(false);
    });

    return () => { ignore = true; };
  }, []);

  const completed = transactions.filter((item) => item.status === 'Completed');
  const spent = completed
    .filter((item) => String(item.senderAccount) && String(item.senderAccount) !== '')
    .reduce((sum, item) => sum + (item.amountPaise || Math.round((item.amount || 0) * 100)), 0);
  const maskAccount = (value) => value ? `•••• ${value.slice(-4)}` : 'Unavailable';

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Demo Banking Dashboard</h1>
      <p className="text-gray-400 mt-1 mb-6">Real balances and activity from your FraudShield account.</p>

      {loading && <p className="text-slate-400">Loading account…</p>}
      {error && <p role="alert" className="text-red-400">{error}</p>}

      {!loading && account && (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <article className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <p className="text-sm text-slate-400">Available demo balance</p>
              <p className="mt-2 text-2xl font-bold text-green-400">₹{(account.balancePaise / 100).toLocaleString('en-IN')}</p>
              <p className="mt-2 text-xs text-slate-500">{account.status}</p>
            </article>
            <article className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <p className="text-sm text-slate-400">UPI ID</p>
              <p className="mt-2 font-semibold text-blue-300">{account.upiId}</p>
            </article>
            <article className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <p className="text-sm text-slate-400">Account number</p>
              <p className="mt-2 font-semibold">{maskAccount(account.accountNumber)}</p>
            </article>
            <article className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <p className="text-sm text-slate-400">Fraud alerts</p>
              <p className="mt-2 text-2xl font-bold text-red-400">{alerts.length}</p>
            </article>
          </section>

          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link className="rounded-lg bg-blue-600 p-3 text-center font-semibold" to="/send-money">Send Money</Link>
            <Link className="rounded-lg bg-slate-700 p-3 text-center font-semibold" to="/receive-money">Receive Money</Link>
            <Link className="rounded-lg bg-slate-700 p-3 text-center font-semibold" to="/scan-pay">Scan &amp; Pay</Link>
            <Link className="rounded-lg bg-slate-700 p-3 text-center font-semibold" to="/beneficiaries">Beneficiaries</Link>
          </div>

          <section className="mt-6 rounded-xl border border-slate-700 bg-slate-800 p-5">
            <h2 className="text-xl font-semibold">Recent transactions</h2>
            {transactions.length === 0 ? (
              <p className="mt-4 text-slate-400">No transactions yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-400"><tr><th className="p-3">Reference</th><th className="p-3">Amount</th><th className="p-3">Status</th></tr></thead>
                  <tbody>
                    {transactions.slice(0, 8).map((item) => (
                      <tr key={item._id} className="border-t border-slate-700">
                        <td className="p-3">{item.referenceId || item._id}</td>
                        <td className="p-3">₹{((item.amountPaise || Math.round((item.amount || 0) * 100)) / 100).toLocaleString('en-IN')}</td>
                        <td className="p-3">{item.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-4 text-xs text-slate-500">Monitored completed transfer amount: ₹{(spent / 100).toLocaleString('en-IN')}</p>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
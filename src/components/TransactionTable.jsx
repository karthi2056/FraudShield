function TransactionTable({ transactions }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 overflow-x-auto">
      <h2 className="text-xl font-semibold mb-4 text-white">
        Recent Transactions
      </h2>

      <table className="w-full text-left text-sm">
        <thead className="text-gray-400 border-b border-slate-700">
          <tr>
            <th className="p-3">Customer</th>
            <th className="p-3">Amount</th>
            <th className="p-3">Location</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((t) => (
            <tr key={t.id} className="border-b border-slate-700 text-white">
              <td className="p-3">{t.customer}</td>
              <td className="p-3">₹{t.amount.toLocaleString("en-IN")}</td>
              <td className="p-3">{t.location}</td>
              <td className="p-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs ${
                    t.status === "Safe"
                      ? "bg-green-500/20 text-green-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {t.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;
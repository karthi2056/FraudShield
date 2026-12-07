import { useState } from "react";
import StatCard from "../components/StatCard";
import TransactionTable from "../components/TransactionTable";
import RiskCard from "../components/RiskCard";

function Dashboard() {
  const [transactions] = useState([
    { id: 1, customer: "Arun Kumar", amount: 2500, location: "Chennai", status: "Safe" },
    { id: 2, customer: "Rahul Sharma", amount: 75000, location: "Mumbai", status: "Fraud" },
    { id: 3, customer: "Priya", amount: 1200, location: "Bangalore", status: "Safe" },
    { id: 4, customer: "Karthik", amount: 55000, location: "Delhi", status: "Fraud" },
    { id: 5, customer: "Vijay", amount: 3200, location: "Coimbatore", status: "Safe" },
  ]);
  const [search, setSearch] = useState("");

  const filteredTransactions = transactions.filter((t) =>
    t.customer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">
        Dashboard
      </h1>

      <p className="text-gray-400 mt-1 mb-6">
        Welcome to FraudShield Transaction Monitoring
      </p>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Transactions"
          value="12,480"
          icon="💳"
          color="text-blue-400"
        />

        <StatCard
          title="Safe Transactions"
          value="11,926"
          icon="✅"
          color="text-green-400"
        />

        <StatCard
          title="Fraud Alerts"
          value="384"
          icon="🚨"
          color="text-red-400"
        />

        <StatCard
          title="Amount Monitored"
          value="₹84.2 L"
          icon="💰"
          color="text-yellow-400"
        />
      </div>

      {/* Search */}
      <div className="mt-8 mb-5">
        <input
          type="text"
          placeholder="Search customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 p-3 rounded-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-blue-500"
        />
      </div>

      {/* Transaction Table */}
      <TransactionTable transactions={filteredTransactions} />

      {/* Risk Card */}
      <div className="mt-6">
        <RiskCard />
      </div>
    </div>
  );
}

export default Dashboard;
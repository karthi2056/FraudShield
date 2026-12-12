
import { NavLink } from 'react-router-dom';

function Sidebar({ user }) {
  const isAdmin = user?.role === 'admin';

  if (isAdmin) {
    return (
      <aside className="sidebar">
        <h2>FraudShield Admin</h2>
        <nav>
          <NavLink to="/admin">📊 Admin Dashboard</NavLink>
          <NavLink to="/admin/customers">👥 Customers</NavLink>
          <NavLink to="/admin/accounts">🏦 Bank Accounts</NavLink>
          <NavLink to="/admin/transactions">💳 Transactions</NavLink>
          <NavLink to="/fraud-alerts">🚨 Fraud Alerts</NavLink>
          <NavLink to="/admin/risk">📈 Risk Analytics</NavLink>
          <NavLink to="/admin/audit">🧾 Audit Logs</NavLink>
          <NavLink to="/settings">⚙️ Settings</NavLink>
        </nav>
      </aside>
    );
  }

  return (
    <aside className="sidebar">
      <h2>FraudShield</h2>
      <nav>
        <NavLink to="/">📊 Dashboard</NavLink>
        <NavLink to="/send-money">📤 Send Money</NavLink>
        <NavLink to="/receive-money">📥 Receive Money</NavLink>
        <NavLink to="/scan-pay">📷 Scan &amp; Pay</NavLink>
        <NavLink to="/beneficiaries">👥 Beneficiaries</NavLink>
        <NavLink to="/transactions">💳 Transactions</NavLink>
        <NavLink to="/tasks">✅ Tasks</NavLink>
        <NavLink to="/activity">🔔 Activity &amp; Chat</NavLink>
        <NavLink to="/fraud-alerts">🚨 Fraud Alerts</NavLink>
        <NavLink to="/analytics">📈 Analytics</NavLink>
        <NavLink to="/settings">⚙️ Settings</NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;

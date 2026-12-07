
import { NavLink } from 'react-router-dom';

function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>FraudShield</h2>
      <nav>
        <NavLink to="/">📊 Dashboard</NavLink>
        <NavLink to="/transactions">💳 Transactions</NavLink>
        <NavLink to="/tasks">✅ Tasks</NavLink>
        <NavLink to="/fraud-alerts">🚨 Fraud Alerts</NavLink>
        <NavLink to="/analytics">📈 Analytics</NavLink>
        <NavLink to="/settings">⚙️ Settings</NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;

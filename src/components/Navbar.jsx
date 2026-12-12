import { NavLink, useNavigate } from 'react-router-dom';
import { logoutUser } from '../services/AuthApi';
import { useWorkspaceActivity } from '../contexts/WorkspaceActivityContext.js';

function Navbar({ user }) {
  const navigate = useNavigate();
  const { unreadCount, connectionStatus } = useWorkspaceActivity();

  const handleLogout = async () => {
    try {
      await logoutUser();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <nav className="flex justify-between items-center bg-slate-900 text-white p-4">
      <h1 className="text-xl font-bold text-blue-400">FraudShield</h1>
      <div className="flex items-center gap-4">
        <NavLink
          to="/activity"
          className="relative rounded border border-slate-700 px-3 py-1 text-sm hover:border-blue-400"
          aria-label={`Workspace activity${unreadCount ? `, ${unreadCount} unread updates` : ''}`}
        >
          🔔 Activity
          {unreadCount > 0 && (
            <span className="ml-2 rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </NavLink>
        <span className="hidden text-xs text-slate-400 sm:inline">
          {connectionStatus === 'connected' ? 'Live' : 'Offline'}
        </span>
        <span>{user?.name} ({user?.role || 'member'})</span>
        <button type="button" onClick={handleLogout} className="border rounded px-3 py-1">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
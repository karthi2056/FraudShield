import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../services/AuthApi';

function Navbar({ user }) {
  const navigate = useNavigate();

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
        <span>🔔</span>
        <span>{user?.name} ({user?.role || 'member'})</span>
        <button type="button" onClick={handleLogout} className="border rounded px-3 py-1">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
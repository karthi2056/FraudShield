
import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useOutletContext } from 'react-router-dom';
import Login from './pages/Login';
import CustomerLogin from './pages/CustomerLogin';
import StaffLogin from './pages/StaffLogin';
import StaffDashboard from './pages/StaffDashboard';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Tasks from './pages/Tasks';
import Settings from './pages/Settings';
import Activity from './pages/Activity';
import SendMoney from './pages/SendMoney';
import ReceiveMoney from './pages/ReceiveMoney';
import ScanPay from './pages/ScanPay';
import Beneficiaries from './pages/Beneficiaries';
import FraudAlerts from './pages/FraudAlerts';
import Analytics from './pages/Analytics';
import AdminDashboard from './pages/AdminDashboard';
import AdminCustomers from './pages/AdminCustomers';
import AdminAccounts from './pages/AdminAccounts';
import AdminTransactions from './pages/AdminTransactions';
import RiskAnalytics from './pages/RiskAnalytics';
import AuditLogs from './pages/AuditLogs';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { WorkspaceActivityProvider } from './contexts/WorkspaceActivityContext.jsx';
import { getProfile } from './services/AuthApi';
import './App.css';

const dashboardForRole = (role) => {
    if (role === 'admin') return '/admin';
    if (role === 'employee') return '/employee/dashboard';
    if (role === 'manager') return '/manager/dashboard';
    if (role === 'customer' || role === 'member') return '/dashboard';
    return '/login';
};

function ProtectedRoute({ allowedRoles }) {
    const [status, setStatus] = useState('loading');
    const [user, setUser] = useState(null);

    useEffect(() => {
        let ignore = false;

        getProfile()
            .then((response) => {
                if (!ignore) {
                    setUser(response.data.user);
                    setStatus('authenticated');
                }
            })
            .catch(() => {
                if (!ignore) setStatus('unauthenticated');
            });

        return () => {
            ignore = true;
        };
    }, []);

    if (status === 'loading') {
        return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
    }

    if (status === 'unauthenticated') {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        return <Navigate to={dashboardForRole(user.role)} replace />;
    }

    return <Outlet context={{ user }} />;
}

function AppLayout() {
    const { user } = useOutletContext();

    return (
        <WorkspaceActivityProvider user={user}>
            <div className="app-layout">
                <Sidebar user={user} />
                <div className="main-content">
                    <Navbar user={user} />
                    <Outlet context={{ user }} />
                </div>
            </div>
        </WorkspaceActivityProvider>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/login/customer" element={<CustomerLogin />} />
                <Route path="/login/staff" element={<StaffLogin />} />
                <Route path="/login/admin" element={<StaffLogin adminOnly />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute allowedRoles={['customer', 'member']} />}>
                    <Route element={<AppLayout />}>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/transactions" element={<Transactions />} />
                        <Route path="/send-money" element={<SendMoney />} />
                        <Route path="/receive-money" element={<ReceiveMoney />} />
                        <Route path="/scan-pay" element={<ScanPay />} />
                        <Route path="/beneficiaries" element={<Beneficiaries />} />
                        <Route path="/fraud-alerts" element={<FraudAlerts />} />
                        <Route path="/analytics" element={<Analytics />} />
                        <Route path="/tasks" element={<Tasks />} />
                    </Route>
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                    <Route element={<AppLayout />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/customers" element={<AdminCustomers />} />
                        <Route path="/admin/accounts" element={<AdminAccounts />} />
                        <Route path="/admin/transactions" element={<AdminTransactions />} />
                        <Route path="/admin/risk" element={<RiskAnalytics />} />
                        <Route path="/admin/audit" element={<AuditLogs />} />
                    </Route>
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['customer', 'member', 'admin']} />}>
                    <Route element={<AppLayout />}>
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/activity" element={<Activity />} />
                    </Route>
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
                    <Route path="/employee/dashboard" element={<StaffDashboard role="employee" />} />
                </Route>
                <Route element={<ProtectedRoute allowedRoles={['manager']} />}>
                    <Route path="/manager/dashboard" element={<StaffDashboard role="manager" />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;


import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useOutletContext } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Tasks from './pages/Tasks';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { getProfile } from './services/AuthApi';
import './App.css';

function ProtectedRoute() {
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

    return <Outlet context={{ user }} />;
}

function AppLayout() {
    const { user } = useOutletContext();

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="main-content">
                <Navbar user={user} />
                <Outlet context={{ user }} />
            </div>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/transactions" element={<Transactions />} />
                        <Route path="/tasks" element={<Tasks />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;

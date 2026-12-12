import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { getEmployeeDashboard, getManagerDashboard, logoutUser } from '../services/AuthApi';

function StaffDashboard({ role }) {
    const { user } = useOutletContext();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        let ignore = false;
        const getDashboard = role === 'manager' ? getManagerDashboard : getEmployeeDashboard;

        getDashboard()
            .catch((requestError) => {
                if (!ignore) {
                    setError(requestError.response?.data?.message || 'Unable to load your dashboard.');
                }
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [role]);

    const handleLogout = async () => {
        try {
            await logoutUser();
        } finally {
            navigate('/login', { replace: true });
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
            <section className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-300">FraudShield</p>
                        <h1 className="mt-3 text-2xl font-bold capitalize">{role} dashboard</h1>
                    </div>
                    <button type="button" onClick={handleLogout} className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:border-blue-400">
                        Log out
                    </button>
                </div>
                {loading && <p className="mt-6 text-slate-400">Loading your secure workspace…</p>}
                {error && <p role="alert" className="mt-6 rounded-lg border border-red-900 bg-red-950/60 p-3 text-sm text-red-300">{error}</p>}
                {!loading && !error && (
                    <p className="mt-6 text-slate-300">
                        Signed in as <span className="font-medium text-white">{user.name}</span>.
                    </p>
                )}
            </section>
        </main>
    );
}

export default StaffDashboard;

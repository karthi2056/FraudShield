import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginAdmin, loginStaff } from '../services/AuthApi';

function StaffLogin({ adminOnly = false }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const authenticate = adminOnly ? loginAdmin : loginStaff;
            const response = await authenticate({ email: email.trim(), password });
            const role = response.data.user.role;
            const destination = role === 'admin'
                ? '/admin'
                : role === 'manager'
                    ? '/manager/dashboard'
                    : '/employee/dashboard';
            navigate(destination, { replace: true });
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to sign in. Check your details and try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
            <section className="w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl md:grid md:grid-cols-2">
                <div className="hidden flex-col justify-between bg-gradient-to-br from-slate-800 to-blue-950 p-10 md:flex">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">FraudShield</p>
                        <h1 className="mt-8 text-3xl font-bold leading-tight">Staff workspace</h1>
                        <p className="mt-4 leading-7 text-slate-300">
                            Authorized employee and manager accounts only.
                        </p>
                    </div>
                    <p className="text-sm text-slate-400">Protected access · Secure session</p>
                </div>

                <div className="p-7 sm:p-10">
                    <Link to="/login" className="text-sm text-blue-300 hover:underline">← All sign-in options</Link>
                    <h2 className="mt-8 text-2xl font-bold">{adminOnly ? 'Administrator sign in' : 'Staff sign in'}</h2>
                    <p className="mt-2 text-sm text-slate-400">
                        {adminOnly ? 'Sign in with your administrator credentials.' : 'Sign in with your employee email and password.'}
                    </p>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                        {error && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-sm text-red-300">{error}</p>}

                        <label className="block text-sm font-medium text-slate-200">
                            {adminOnly ? 'Administrator email' : 'Employee email'}
                            <input
                                type="email"
                                name="email"
                                autoComplete="username"
                                required
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                            />
                        </label>

                        <label className="block text-sm font-medium text-slate-200">
                            Password
                            <input
                                type="password"
                                name="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-lg bg-slate-700 px-4 py-3 font-semibold transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? 'Verifying access…' : 'Sign in securely'}
                        </button>
                    </form>
                    {!adminOnly && (
                        <p className="mt-6 text-center text-sm text-slate-500">
                            Administrator? <Link to="/login/admin" className="text-blue-300 hover:underline">Sign in here</Link>
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}

export default StaffLogin;

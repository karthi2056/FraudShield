import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/AuthApi';

function CustomerLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            await loginUser({ email: email.trim(), password });
            navigate('/dashboard', { replace: true });
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to sign in. Check your details and try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
            <section className="w-full max-w-md rounded-3xl border border-blue-950 bg-slate-900 p-7 shadow-2xl sm:p-9">
                <Link to="/login" className="text-sm text-blue-300 hover:underline">← All sign-in options</Link>
                <div className="mt-8 text-center">
                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blue-600 text-2xl font-bold">F</div>
                    <p className="mt-4 text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">FraudShield</p>
                    <h1 className="mt-2 text-2xl font-bold">Customer sign in</h1>
                    <p className="mt-2 text-sm text-slate-400">Use your customer email and password.</p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                    {location.state?.registrationSuccess && (
                        <p role="status" className="rounded-lg border border-emerald-900 bg-emerald-950/60 p-3 text-sm text-emerald-300">
                            Your account was created. Sign in with your new credentials.
                        </p>
                    )}
                    {error && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-sm text-red-300">{error}</p>}

                    <label className="block text-sm font-medium text-slate-200">
                        Email
                        <input
                            type="email"
                            name="email"
                            autoComplete="email"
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
                        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-400">
                    Don’t have an account?{' '}
                    <Link to="/register" className="font-medium text-blue-300 hover:underline">Register</Link>
                </p>
            </section>
        </main>
    );
}

export default CustomerLogin;

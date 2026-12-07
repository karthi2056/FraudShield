
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/AuthApi';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await loginUser({ email, password });
            navigate('/', { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message || 'Login failed'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center">
            <form
                onSubmit={handleLogin}
                className="w-full max-w-sm space-y-4 rounded-lg border border-slate-700 bg-slate-900 p-6 text-white shadow-xl"
            >
                <h1 className="text-2xl font-semibold text-center">
                    FraudShield Login
                </h1>

                {error && (
                    <p role="alert" className="text-red-400">{error}</p>
                )}

                <input
                    type="email"
                    placeholder="Email"
                    className="w-full rounded border border-slate-700 bg-slate-950 p-3 text-white placeholder:text-slate-400"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    className="w-full rounded border border-slate-700 bg-slate-950 p-3 text-white placeholder:text-slate-400"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded bg-blue-600 p-3 font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? 'Logging in...' : 'Login'}
                </button>

                <p className="text-center">
                    No account? <Link className="text-blue-400 hover:underline" to="/register">Register</Link>
                </p>
            </form>
        </div>
    );
}

export default Login;

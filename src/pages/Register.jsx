import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/AuthApi';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (event) => {
        event.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            await registerUser({ name, email, mobile, password, confirmPassword });
            navigate('/login/customer', {
                replace: true,
                state: { registrationSuccess: true }
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
            <section className="w-full max-w-lg rounded-3xl border border-blue-950 bg-slate-900 p-6 shadow-2xl sm:p-9">
                <Link to="/login/customer" className="text-sm text-blue-300 hover:underline">
                    ← Customer Login
                </Link>
                <header className="mt-7 text-center">
                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blue-600 text-2xl font-bold">
                        F
                    </div>
                    <p className="mt-4 text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">
                        FraudShield
                    </p>
                    <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Create your account</h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Register as a customer to get started.
                    </p>
                </header>

                <form onSubmit={handleRegister} className="mt-8 space-y-5">
                    {error && (
                        <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-sm text-red-300">
                            {error}
                        </p>
                    )}

                    <label className="block text-sm font-medium text-slate-200">
                        Full Name
                        <input
                            type="text"
                            name="name"
                            autoComplete="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                            maxLength={100}
                            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />
                    </label>

                    <label className="block text-sm font-medium text-slate-200">
                        Email Address
                        <input
                            type="email"
                            name="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />
                    </label>

                    <label className="block text-sm font-medium text-slate-200">
                        Mobile Number
                        <input
                            type="tel"
                            name="mobile"
                            autoComplete="tel"
                            inputMode="tel"
                            pattern="[+]?[0-9][0-9 -]{8,13}"
                            value={mobile}
                            onChange={(event) => setMobile(event.target.value)}
                            required
                            aria-describedby="mobile-hint"
                            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />
                        <span id="mobile-hint" className="mt-1 block text-xs text-slate-500">
                            Enter 10–15 digits; spaces, hyphens, and a leading + are allowed.
                        </span>
                    </label>

                    <label className="block text-sm font-medium text-slate-200">
                        Password
                        <span className="relative mt-2 block">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                                minLength={6}
                                aria-describedby="password-hint"
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-white"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </span>
                        <span id="password-hint" className="mt-1 block text-xs text-slate-500">
                            Use at least 6 characters.
                        </span>
                    </label>

                    <label className="block text-sm font-medium text-slate-200">
                        Confirm Password
                        <span className="relative mt-2 block">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="confirmPassword"
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                required
                                minLength={6}
                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword((visible) => !visible)}
                                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-white"
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </span>
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Creating account...' : 'Register'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-400">
                    Already registered?{' '}
                    <Link className="font-medium text-blue-300 hover:underline" to="/login/customer">
                        Customer Login
                    </Link>
                </p>
            </section>
        </main>
    );
}

export default Register;

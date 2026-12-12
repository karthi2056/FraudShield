import { Link } from 'react-router-dom';

function Login() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
            <section className="w-full max-w-3xl">
                <header className="mb-10 text-center">
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">FraudShield</p>
                    <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Welcome back</h1>
                    <p className="mt-3 text-slate-400">Choose the sign-in experience for your account.</p>
                </header>

                <div className="grid gap-5 sm:grid-cols-2">
                    <article className="rounded-2xl border border-blue-900 bg-slate-900 p-6 shadow-xl">
                        <div className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-blue-950 text-xl font-bold text-blue-300">
                            F
                        </div>
                        <h2 className="text-xl font-semibold">Customer Login</h2>
                        <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                            Sign in to your personal FraudShield account.
                        </p>
                        <Link
                            to="/login/customer"
                            className="mt-6 block rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-blue-500"
                        >
                            Continue as customer
                        </Link>
                        <p className="mt-4 text-center text-sm text-slate-400">
                            New to FraudShield?{' '}
                            <Link className="font-medium text-blue-300 hover:underline" to="/register">
                                Create account
                            </Link>
                        </p>
                    </article>

                    <article className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-xl">
                        <div className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-slate-800 text-xl font-bold text-slate-200">
                            S
                        </div>
                        <h2 className="text-xl font-semibold">Staff Login</h2>
                        <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                            Secure access for authorized employees and managers.
                        </p>
                        <Link
                            to="/login/staff"
                            className="mt-6 block rounded-lg border border-slate-600 px-4 py-3 text-center font-semibold text-white transition hover:border-blue-400 hover:bg-slate-800"
                        >
                            Continue as staff
                        </Link>
                    </article>
                </div>
            </section>
        </main>
    );
}

export default Login;

import axios from "axios";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { login } from "../api/authApi";
import { saveAccessToken } from "../app/auth";

const DEMO_EMAIL = "admin@example.com";
const DEMO_PASSWORD = "admin123";

function getAuthErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail;

        if (typeof detail === "string") {
            return detail;
        }

        return "Login failed. Check email and password.";
    }

    return "Login failed. Try again.";
}

export function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const state = location.state as { message?: string } | null;

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    function useDemoCredentials() {
        setEmail(DEMO_EMAIL);
        setPassword(DEMO_PASSWORD);
        setError(null);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!email.trim()) {
            setError("Email is required.");
            return;
        }

        if (!password) {
            setError("Password is required.");
            return;
        }

        setError(null);
        setIsLoading(true);

        try {
            const response = await login({ email: email.trim(), password });
            
            if (response.requires_biometric_enrollment) {
                sessionStorage.setItem(
                    "biometric_enrollment_token",
                    response.biometric_enrollment_token ?? "",
                );

                sessionStorage.setItem("biometric_mfa_method", response.mfa_method);

                navigate("/biometric-enroll");
                return;
            }

            if (response.requires_biometric_verification) {
                sessionStorage.setItem(
                    "biometric_challenge_token",
                    response.biometric_challenge_token ?? "",
                );

                sessionStorage.setItem("biometric_mfa_method", response.mfa_method);

                navigate("/biometric-login");
                return;
            }

            if (!response.access_token) {
                setError("Login failed. Missing access token.");
                return;
            }

            saveAccessToken(response.access_token);
            navigate("/");

        } catch (requestError) {
            setError(getAuthErrorMessage(requestError));
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-2xl shadow-black/30">
                <div>
                    <p className="text-sm text-cyan-400">ThreatLens AI</p>
                    <h1 className="mt-2 text-2xl font-semibold">
                        Security Dashboard Login
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Sign in to access the SOC/SIEM monitoring panel.
                    </p>
                </div>

                {state?.message && (
                    <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                        {state.message}
                    </div>
                )}

                <div className="mt-6 rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-4">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-sm font-medium text-cyan-200">
                                Local demo account
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                                Use this account for Docker portfolio demo only.
                            </p>
                        </div>

                        <button
                            onClick={useDemoCredentials}
                            className="shrink-0 rounded-lg border border-cyan-400/30 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/10"
                            type="button"
                        >
                            Fill demo
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                    <div>
                        <label className="text-sm text-slate-300">Email</label>
                        <input
                            className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            type="email"
                            autoComplete="email"
                            placeholder={DEMO_EMAIL}
                        />
                    </div>

                    <div>
                        <label className="text-sm text-slate-300">Password</label>
                        <input
                            className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-500"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            type="password"
                            autoComplete="current-password"
                            placeholder="••••••••"
                        />
                    </div>

                    {error && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                            {error}
                        </div>
                    )}

                    <button
                        disabled={isLoading}
                        className="w-full rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                        type="submit"
                    >
                        {isLoading ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-400">
                    New to ThreatLens AI?{" "}
                    <Link
                        className="font-medium text-cyan-300 hover:text-cyan-200"
                        to="/register"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
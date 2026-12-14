import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../api/client";
import { authApi } from "../../api/authApi";
import { useAuth } from "../../auth/useAuth";
import { PATHS } from "../../routes/paths";

export default function LoginPage() {
    const navigate = useNavigate();
    const { startSession, logout } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting) return;

        if (!username.trim() || !password) {
            setErrors(["Username and password are required."]);
            return;
        }

        setSubmitting(true);
        setErrors([]);
        logout();

        try {
            const result = await authApi.login({ username: username.trim(), password });
            const ok = await startSession(result.token);
            if (ok) {
                navigate(PATHS.cashier, { replace: true });
            } else {
                setErrors(["Could not load your account. Please try again."]);
                setPassword("");
            }
        } catch (error) {
            if (error instanceof ApiError) {
                const details = error.data?.errors ?? [];
                setErrors(details.length > 0 ? details : [error.message]);
            } else {
                setErrors(["Something went wrong. Please try again."]);
            }
            setPassword("");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <h2 className="text-center text-lg font-medium text-gray-900">Sign in</h2>

            {errors.length > 0 && (
                <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {errors.map((message) => (
                        <p key={message}>{message}</p>
                    ))}
                </div>
            )}

            <div className="space-y-1">
                <label htmlFor="username" className="text-sm font-medium text-gray-700">
                    Username
                </label>
                <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    disabled={submitting}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-600 focus:outline-none"
                />
            </div>

            <div className="space-y-1">
                <label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={submitting}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-600 focus:outline-none"
                />
            </div>

            <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60"
            >
                {submitting ? "Signing in..." : "Sign in"}
            </button>
        </form>
    );
}
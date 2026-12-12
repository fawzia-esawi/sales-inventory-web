import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, LoaderCircle, Lock, User } from "lucide-react";
import { ApiError } from "../../api/client";
import { authApi } from "../../api/authApi";
import { useAuth } from "../../auth/useAuth";
import Loading from "../../components/common/Loading";
import { primaryButton } from "../../components/common/buttonStyles";
import { PATHS } from "../../routes/paths";

const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/10 disabled:bg-gray-50";

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { status, startSession, logout } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    // The page the user tried to open before being sent to the login page.
    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
    const target = from && from !== PATHS.login ? from : "/";

    if (!submitting && status === "loading") {
        return <Loading message="Checking your session..." />;
    }

    if (!submitting && status === "authenticated") {
        return <Navigate to="/" replace />;
    }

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
                navigate(target, { replace: true });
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
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="text-center">
                <h2 className="text-xl font-semibold tracking-tight text-gray-900">Welcome back</h2>
                <p className="mt-1 text-sm text-gray-500">Sign in to continue to your workspace</p>
            </div>

            {errors.length > 0 && (
                <div
                    role="alert"
                    className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="space-y-1">
                        {errors.map((message) => (
                            <p key={message}>{message}</p>
                        ))}
                    </div>
                </div>
            )}

            <div className="space-y-1.5">
                <label htmlFor="username" className="text-sm font-medium text-gray-700">
                    Username
                </label>
                <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        id="username"
                        type="text"
                        autoComplete="username"
                        placeholder="Enter your username"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        disabled={submitting}
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="space-y-1.5">
                <label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                </label>
                <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        disabled={submitting}
                        className={`${inputClass} pr-10`}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 hover:text-gray-600"
                    >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                </div>
            </div>

            <button type="submit" disabled={submitting} className={`${primaryButton} w-full`}>
                {submitting ? (
                    <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Signing in...
                    </>
                ) : (
                    "Sign in"
                )}
            </button>
        </form>
    );
}
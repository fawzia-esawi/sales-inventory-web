import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AlertCircle, LogOut, RefreshCw } from "lucide-react";
import { useAuth } from "../auth/useAuth";
import PageLoader from "../components/common/PageLoader";
import StatusPanel from "../components/common/StatusPanel";
import { primaryButton, secondaryButton } from "../components/common/buttonStyles";
import { PATHS } from "./paths";

// Lets only logged-in users through. Everyone else is sent to /login.
export default function RequireAuth() {
    const { status, errorMessage, reload, logout } = useAuth();
    const location = useLocation();

    if (status === "loading") {
        return <PageLoader />;
    }

    if (status === "error") {
        return (
            <StatusPanel
                fullScreen
                tone="danger"
                icon={AlertCircle}
                title="We couldn't load your account"
                message={errorMessage ?? "Something went wrong. Please try again."}
            >
                <button type="button" className={primaryButton} onClick={() => void reload()}>
                    <RefreshCw className="h-4 w-4" />
                    Try again
                </button>
                <button type="button" className={secondaryButton} onClick={logout}>
                    <LogOut className="h-4 w-4" />
                    Sign out
                </button>
            </StatusPanel>
        );
    }

    if (status === "unauthenticated") {
        return <Navigate to={PATHS.login} replace state={{ from: location }} />;
    }

    return <Outlet />;
}
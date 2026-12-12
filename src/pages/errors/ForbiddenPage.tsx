import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Home, LogOut, ShieldAlert } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import StatusPanel from "../../components/common/StatusPanel";
import { primaryButton, secondaryButton } from "../../components/common/buttonStyles";
import { getHomePath } from "../../routes/homePath";
import { PATHS } from "../../routes/paths";

export default function ForbiddenPage() {
    const navigate = useNavigate();
    const { permissions, logout } = useAuth();

    const homePath = getHomePath(permissions);
    const hasNoAccess = homePath === PATHS.forbidden;

    const handleSignOut = () => {
        logout();
        navigate(PATHS.login, { replace: true });
    };

    return (
        <StatusPanel
            tone="warning"
            icon={ShieldAlert}
            title="Access denied"
            message={
                hasNoAccess
                    ? "Your account doesn't have any permissions yet. Please contact an administrator."
                    : "You don't have permission to view this page. If you think this is a mistake, contact an administrator."
            }
        >
            {hasNoAccess ? (
                <button type="button" className={primaryButton} onClick={handleSignOut}>
                    <LogOut className="h-4 w-4" />
                    Sign out
                </button>
            ) : (
                <>
                    <button type="button" className={secondaryButton} onClick={() => navigate(-1)}>
                        <ArrowLeft className="h-4 w-4" />
                        Go back
                    </button>
                    <Link to={homePath} className={primaryButton}>
                        <Home className="h-4 w-4" />
                        Go to my page
                    </Link>
                </>
            )}
        </StatusPanel>
    );
}
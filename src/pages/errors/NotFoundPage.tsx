import { Link } from "react-router-dom";
import { FileQuestion, Home } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import StatusPanel from "../../components/common/StatusPanel";
import { primaryButton } from "../../components/common/buttonStyles";
import { getHomePath } from "../../routes/homePath";

export default function NotFoundPage() {
    const { permissions } = useAuth();

    return (
        <StatusPanel
            icon={FileQuestion}
            title="Page not found"
            message="The page you are looking for doesn't exist or has been moved."
        >
            <Link to={getHomePath(permissions)} className={primaryButton}>
                <Home className="h-4 w-4" />
                Back to home
            </Link>
        </StatusPanel>
    );
}
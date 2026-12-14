import { Outlet } from "react-router-dom";
import { checkPermissions } from "../auth/checkPermissions";
import { useAuth } from "../auth/useAuth";
import ForbiddenPage from "../pages/errors/ForbiddenPage";

type RequirePermissionProps = {
    /** The user needs at least ONE of these permissions. */
    anyOf?: readonly string[];
    /** The user needs ALL of these permissions. */
    allOf?: readonly string[];
};

export default function RequirePermission({ anyOf, allOf }: RequirePermissionProps) {
    const { hasPermission } = useAuth();
    return checkPermissions(hasPermission, anyOf, allOf) ? <Outlet /> : <ForbiddenPage />;
}

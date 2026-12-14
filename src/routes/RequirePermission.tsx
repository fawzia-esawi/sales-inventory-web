import { Outlet } from "react-router-dom";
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

    const passesAny = !anyOf || anyOf.length === 0 || anyOf.some((code) => hasPermission(code));
    const passesAll = !allOf || allOf.every((code) => hasPermission(code));

    return passesAny && passesAll ? <Outlet /> : <ForbiddenPage />;
}
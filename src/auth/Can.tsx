import type { ReactNode } from "react";
import { checkPermissions } from "./checkPermissions";
import { useAuth } from "./useAuth";

type CanProps = {
    /** The user needs at least ONE of these permissions. */
    anyOf?: readonly string[];
    /** The user needs ALL of these permissions. */
    allOf?: readonly string[];
    /** Shown when the user does not have the permission (nothing by default). */
    fallback?: ReactNode;
    children: ReactNode;
};

// UI only: hides parts of the screen. The real protection is on the API.
export default function Can({ anyOf, allOf, fallback = null, children }: CanProps) {
    const { hasPermission } = useAuth();
    return <>{checkPermissions(hasPermission, anyOf, allOf) ? children : fallback}</>;
}
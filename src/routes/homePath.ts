import { checkPermissions } from "../auth/checkPermissions";
import { PATHS } from "./paths";
import { ROUTE_ACCESS, type Access } from "./routeAccess";

type HomeOption = { path: string; access: Access };

// The order matters: the first page the user is allowed to open becomes their home page.
const HOME_OPTIONS: HomeOption[] = [
    { path: PATHS.cashier, access: ROUTE_ACCESS.cashier },
    { path: PATHS.shift, access: ROUTE_ACCESS.shift },
    { path: PATHS.invoices, access: ROUTE_ACCESS.invoices },
    { path: PATHS.categories, access: ROUTE_ACCESS.categories },
    { path: PATHS.shiftsLog, access: ROUTE_ACCESS.shiftsLog },
    { path: PATHS.users, access: ROUTE_ACCESS.users },
    { path: PATHS.permissions, access: ROUTE_ACCESS.permissions },
    { path: PATHS.activityLog, access: ROUTE_ACCESS.activityLog },
];

// Returns the first page the user is allowed to open, or the forbidden page if there is none.
export function getHomePath(permissions: readonly string[]): string {
    const hasPermission = (code: string) => permissions.includes(code);

    const option = HOME_OPTIONS.find((item) =>
        checkPermissions(hasPermission, item.access.anyOf, item.access.allOf),
    );

    return option?.path ?? PATHS.forbidden;
}
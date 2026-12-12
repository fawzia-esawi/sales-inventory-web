import { PATHS } from "./paths";
import { PERMISSIONS } from "./permissions";

type HomeOption = { path: string; anyOf: readonly string[] };

const HOME_OPTIONS: HomeOption[] = [
    { path: PATHS.cashier, anyOf: [PERMISSIONS.cashierAccess] },
    { path: PATHS.shift, anyOf: [PERMISSIONS.shiftManageOwn] },
    { path: PATHS.invoices, anyOf: [PERMISSIONS.invoiceViewOwn, PERMISSIONS.invoiceViewAll] },
    { path: PATHS.categories, anyOf: [PERMISSIONS.inventoryAccess] },
    { path: PATHS.shiftsLog, anyOf: [PERMISSIONS.shiftViewAll] },
    { path: PATHS.users, anyOf: [PERMISSIONS.userView] },
    { path: PATHS.permissions, anyOf: [PERMISSIONS.permissionManage] },
    { path: PATHS.activityLog, anyOf: [PERMISSIONS.activityLogView] },
];

// Returns the first page the user is allowed to open, or the forbidden page if there is none.
export function getHomePath(permissions: readonly string[]): string {
    const option = HOME_OPTIONS.find((item) =>
        item.anyOf.some((code) => permissions.includes(code)),
    );
    return option?.path ?? PATHS.forbidden;
}
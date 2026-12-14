import { PERMISSIONS } from "./permissions";

export type Access = {
    /** The user needs at least ONE of these permissions. */
    anyOf?: readonly string[];
    /** The user needs ALL of these permissions. */
    allOf?: readonly string[];
};

export const ROUTE_ACCESS = {
    cashier: { anyOf: [PERMISSIONS.cashierAccess] },
    shift: { anyOf: [PERMISSIONS.shiftManageOwn] },
    invoices: { anyOf: [PERMISSIONS.invoiceViewOwn, PERMISSIONS.invoiceViewAll] },
    inventory: { allOf: [PERMISSIONS.inventoryAccess, PERMISSIONS.lowStockAlertView] },
    categories: { anyOf: [PERMISSIONS.inventoryAccess] },
    shiftsLog: { anyOf: [PERMISSIONS.shiftViewAll] },
    users: { anyOf: [PERMISSIONS.userView] },
    permissions: { anyOf: [PERMISSIONS.permissionManage] },
    activityLog: { anyOf: [PERMISSIONS.activityLogView] },
} as const satisfies Record<string, Access>;
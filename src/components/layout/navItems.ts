import type { LucideIcon } from 'lucide-react'
import {
    Boxes,
    CalendarClock,
    Clock,
    History,
    Receipt,
    ShieldCheck,
    ShoppingCart,
    Tags,
    Users,
} from 'lucide-react'
import { checkPermissions } from '../../auth/checkPermissions'
import { PATHS } from '../../routes/paths'
import { ROUTE_ACCESS, type Access } from '../../routes/routeAccess'

export type NavItem = {
    label: string
    to: string
    icon: LucideIcon
    access: Access
    end?: boolean
}

export type NavSection = { title: string; items: NavItem[] }

export const navSections: NavSection[] = [
    {
        title: 'Operations',
        items: [
            { label: 'Cashier', to: PATHS.cashier, icon: ShoppingCart, access: ROUTE_ACCESS.cashier },
            { label: 'Current Shift', to: PATHS.shift, icon: Clock, access: ROUTE_ACCESS.shift },
            { label: 'Invoices', to: PATHS.invoices, icon: Receipt, access: ROUTE_ACCESS.invoices },
        ],
    },
    {
        title: 'Inventory',
        items: [
            { label: 'Stock & Alerts', to: PATHS.inventory, icon: Boxes, access: ROUTE_ACCESS.inventory, end: true },
            { label: 'Categories & Products', to: PATHS.categories, icon: Tags, access: ROUTE_ACCESS.categories },
        ],
    },
    {
        title: 'Administration',
        items: [
            { label: 'Shifts Log', to: PATHS.shiftsLog, icon: CalendarClock, access: ROUTE_ACCESS.shiftsLog },
            { label: 'Employees', to: PATHS.users, icon: Users, access: ROUTE_ACCESS.users },
            { label: 'Permissions', to: PATHS.permissions, icon: ShieldCheck, access: ROUTE_ACCESS.permissions },
            { label: 'Activity Log', to: PATHS.activityLog, icon: History, access: ROUTE_ACCESS.activityLog },
        ],
    },
]

// Keeps only the items the user can open, and drops the sections that end up empty.
export function getVisibleSections(hasPermission: (code: string) => boolean): NavSection[] {
    return navSections
        .map((section) => ({
            ...section,
            items: section.items.filter((item) =>
                checkPermissions(hasPermission, item.access.anyOf, item.access.allOf),
            ),
        }))
        .filter((section) => section.items.length > 0)
}
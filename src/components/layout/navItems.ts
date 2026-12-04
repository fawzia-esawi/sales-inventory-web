export type NavItem = { label: string; to: string; end?: boolean }
export type NavSection = { title: string; items: NavItem[] }
import { PATHS } from '../../routes/paths'

export const navSections: NavSection[] = [
    {
        title: 'Operations',
        items: [
            { label: 'Cashier', to: PATHS.cashier },
            { label: 'Current Shift', to: PATHS.shift },
            { label: 'Invoices', to: PATHS.invoices },
        ],
    },
    {
        title: 'Inventory',
        items: [
            { label: 'Stock & Alerts', to: PATHS.inventory, end: true },
            { label: 'Categories & Products', to: PATHS.categories },
        ],
    },
    {
        title: 'Administration',
        items: [
            { label: 'Shifts Log', to: PATHS.shiftsLog },
            { label: 'Employees', to: PATHS.users },
            { label: 'Permissions', to: PATHS.permissions },
            { label: 'Activity Log', to: PATHS.activityLog },
        ],
    },
]
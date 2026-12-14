export const PATHS = {
    login: '/login',
    cashier: '/cashier',
    shift: '/shift',
    invoices: '/invoices',
    invoiceDetails: '/invoices/:id',
    inventory: '/inventory',
    categories: '/inventory/categories',
    categoryProducts: '/inventory/categories/:id',
    shiftsLog: '/shifts',
    users: '/users',
    permissions: '/permissions',
    activityLog: '/activity-log',
    forbidden: '/forbidden',
} as const
export const toInvoiceDetails = (id: number | string) => `/invoices/${id}`
export const toCategoryProducts = (id: number | string) => `/inventory/categories/${id}`

import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import AuthLayout from './components/layout/AuthLayout'
import MainLayout from './components/layout/MainLayout'
import LoginPage from './pages/auth/LoginPage'
import ForbiddenPage from './pages/errors/ForbiddenPage'
import NotFoundPage from './pages/errors/NotFoundPage'
import HomeRedirect from './routes/HomeRedirect'
import RequireAuth from './routes/RequireAuth'
import RequirePermission from './routes/RequirePermission'
import { PATHS } from './routes/paths'
import { PERMISSIONS } from './routes/permissions'

const Placeholder = ({ title }: { title: string }) => (
    <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
        <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center text-sm text-gray-500">
            This page is coming soon.
        </div>
    </div>
)

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<AuthLayout />}>
                        <Route path={PATHS.login} element={<LoginPage />} />
                    </Route>

                    <Route element={<RequireAuth />}>
                        <Route element={<MainLayout />}>
                            <Route index element={<HomeRedirect />} />
                            <Route path={PATHS.forbidden} element={<ForbiddenPage />} />

                            <Route element={<RequirePermission anyOf={[PERMISSIONS.cashierAccess]} />}>
                                <Route path={PATHS.cashier} element={<Placeholder title="Cashier" />} />
                            </Route>

                            <Route element={<RequirePermission anyOf={[PERMISSIONS.shiftManageOwn]} />}>
                                <Route path={PATHS.shift} element={<Placeholder title="Current Shift" />} />
                            </Route>

                            <Route
                                element={
                                    <RequirePermission
                                        anyOf={[PERMISSIONS.invoiceViewOwn, PERMISSIONS.invoiceViewAll]}
                                    />
                                }
                            >
                                <Route path={PATHS.invoices} element={<Placeholder title="Invoices" />} />
                                <Route path={PATHS.invoiceDetails} element={<Placeholder title="Invoice Details" />} />
                            </Route>

                            <Route
                                element={
                                    <RequirePermission
                                        allOf={[PERMISSIONS.inventoryAccess, PERMISSIONS.lowStockAlertView]}
                                    />
                                }
                            >
                                <Route path={PATHS.inventory} element={<Placeholder title="Stock & Alerts" />} />
                            </Route>

                            <Route element={<RequirePermission anyOf={[PERMISSIONS.inventoryAccess]} />}>
                                <Route path={PATHS.categories} element={<Placeholder title="Categories & Products" />} />
                                <Route path={PATHS.categoryProducts} element={<Placeholder title="Category Products" />} />
                            </Route>

                            <Route element={<RequirePermission anyOf={[PERMISSIONS.shiftViewAll]} />}>
                                <Route path={PATHS.shiftsLog} element={<Placeholder title="Shifts Log" />} />
                            </Route>

                            <Route element={<RequirePermission anyOf={[PERMISSIONS.userView]} />}>
                                <Route path={PATHS.users} element={<Placeholder title="Employees" />} />
                            </Route>

                            <Route element={<RequirePermission anyOf={[PERMISSIONS.permissionManage]} />}>
                                <Route path={PATHS.permissions} element={<Placeholder title="Permissions" />} />
                            </Route>

                            <Route element={<RequirePermission anyOf={[PERMISSIONS.activityLogView]} />}>
                                <Route path={PATHS.activityLog} element={<Placeholder title="Activity Log" />} />
                            </Route>

                            <Route path="*" element={<NotFoundPage />} />
                        </Route>
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}
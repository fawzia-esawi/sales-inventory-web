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
import { ROUTE_ACCESS } from './routes/routeAccess'
import CategoryProductsPage from './pages/inventory/CategoryProductsPage'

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

                            <Route element={<RequirePermission {...ROUTE_ACCESS.cashier} />}>
                                <Route path={PATHS.cashier} element={<Placeholder title="Cashier" />} />
                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.shift} />}>
                                <Route path={PATHS.shift} element={<Placeholder title="Current Shift" />} />
                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.invoices} />}>
                                <Route path={PATHS.invoices} element={<Placeholder title="Invoices" />} />
                                <Route path={PATHS.invoiceDetails} element={<Placeholder title="Invoice Details" />} />
                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.inventory} />}>
                                <Route path={PATHS.inventory} element={<Placeholder title="Stock & Alerts" />} />
                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.categories} />}>
                                <Route path={PATHS.categories} element={<Placeholder title="Categories & Products" />} />
                                <Route path={PATHS.categoryProducts} element={<CategoryProductsPage />} />                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.shiftsLog} />}>
                                <Route path={PATHS.shiftsLog} element={<Placeholder title="Shifts Log" />} />
                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.users} />}>
                                <Route path={PATHS.users} element={<Placeholder title="Employees" />} />
                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.permissions} />}>
                                <Route path={PATHS.permissions} element={<Placeholder title="Permissions" />} />
                            </Route>

                            <Route element={<RequirePermission {...ROUTE_ACCESS.activityLog} />}>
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
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import { PATHS } from './routes/paths'
import AuthLayout from "./components/layout/AuthLayout.tsx";
import LoginPage from './pages/auth/LoginPage'
import { AuthProvider } from './auth/AuthProvider'

const Placeholder = ({ title }: { title: string }) => (
    <h1 className="text-2xl font-bold">{title}</h1>
)

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path={PATHS.login} element={<LoginPage />} />
          </Route>
          <Route element={<MainLayout />}>
            <Route index element={<Navigate to={PATHS.cashier} replace />} />
            <Route path={PATHS.cashier} element={<Placeholder title="Cashier" />} />
            <Route path={PATHS.shift} element={<Placeholder title="Current Shift" />} />
            <Route path={PATHS.invoices} element={<Placeholder title="Invoices" />} />
            <Route path={PATHS.invoiceDetails} element={<Placeholder title="Invoice Details" />} />
            <Route path={PATHS.inventory} element={<Placeholder title="Stock & Alerts" />} />
            <Route path={PATHS.categories} element={<Placeholder title="Categories & Products" />} />
            <Route path={PATHS.categoryProducts} element={<Placeholder title="Category Products" />} />
            <Route path={PATHS.shiftsLog} element={<Placeholder title="Shifts Log" />} />
            <Route path={PATHS.users} element={<Placeholder title="Employees" />} />
            <Route path={PATHS.permissions} element={<Placeholder title="Permissions" />} />
            <Route path={PATHS.activityLog} element={<Placeholder title="Activity Log" />} />
            <Route path="*" element={<Placeholder title="Page Not Found" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>  
  )
}
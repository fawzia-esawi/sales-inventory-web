import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
                <h1 className="mb-6 text-center font-brand text-2xl font-bold tracking-tight">
                    ShopFlow
                </h1>
                <Outlet />
            </div>
        </div>
    )
}
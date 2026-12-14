import { Outlet } from "react-router-dom";
import { Store } from "lucide-react";

export default function AuthLayout() {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary-50 via-white to-gray-50 p-4">
            <div
                aria-hidden
                className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-600/10 blur-3xl"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-primary-600/10 blur-3xl"
            />

            <div className="relative w-full max-w-md">
                <div className="mb-8 flex flex-col items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg shadow-primary-600/30">
                        <Store className="h-7 w-7" />
                    </div>
                    <h1 className="font-brand text-3xl font-bold tracking-tight text-gray-900">ShopFlow</h1>
                    <p className="text-sm text-gray-500">Sales &amp; inventory management</p>
                </div>

                <div className="rounded-2xl border border-gray-200/70 bg-white/90 p-8 shadow-xl shadow-gray-900/5 backdrop-blur">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
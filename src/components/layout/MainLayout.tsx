import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import Sidebar from './Sidebar'

export default function MainLayout() {
    const [open, setOpen] = useState(false)

    return (
        <div className="flex h-screen bg-gray-50 text-gray-900">
            <Sidebar open={open} onClose={() => setOpen(false)} />

            <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-gradient-to-br from-primary-50 via-white to-sky-50">
                <div
                    aria-hidden
                    className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-600/15 blur-3xl"
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-sky-400/15 blur-3xl"
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute right-1/4 top-1/3 h-72 w-72 rounded-full bg-violet-400/10 blur-3xl"
                />

                <header className="relative z-10 flex items-center gap-3 border-b border-white/60 bg-white/60 px-4 py-3 backdrop-blur-xl lg:hidden">
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        aria-label="Open menu"
                        className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-white/70"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <span className="font-brand text-2xl font-bold tracking-tight text-gray-900">ShopFlow</span>
                </header>

                <main className="relative z-10 flex-1 overflow-y-auto p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
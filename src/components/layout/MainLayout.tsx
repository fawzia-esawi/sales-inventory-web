import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function MainLayout() {
    const [open, setOpen] = useState(false)

    return (
        <div className="flex h-screen bg-white text-gray-900">
            <Sidebar open={open} onClose={() => setOpen(false)} />

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 lg:hidden">
                    <button
                        onClick={() => setOpen(true)}
                        aria-label="Open menu"
                        className="rounded-md px-2 py-1 text-xl text-gray-600 hover:bg-gray-50"
                    >
                        ☰
                    </button>
                    <span className="font-brand text-2xl font-bold tracking-tight text-gray-900">ShopFlow </span>
                </header>

                <main className="flex-1 overflow-y-auto p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
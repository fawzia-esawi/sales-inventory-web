import { NavLink } from 'react-router-dom'
import { navSections } from './navItems'
import UserCard from './UserCard'

type Props = { open: boolean; onClose: () => void }

export default function Sidebar({ open, onClose }: Props) {
    return (
        <>
            {open && (
                <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-gray-200 bg-white transition-transform lg:static lg:z-auto lg:shrink-0 lg:translate-x-0 ${open ? 'translate-x-0' : 'max-lg:-translate-x-full'}`}
            >
                <div className="flex items-center gap-3 px-5 py-5">
                    <svg
                        className="h-7 w-7 shrink-0 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"
                        />
                    </svg>
                    <span className="font-brand text-2xl font-bold tracking-tight text-gray-900">ShopFlow </span>
                </div>

                <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
                    {navSections.map((section) => (
                        <div key={section.title}>
                            <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wide text-gray-400">
                                {section.title}
                            </p>
                            <div className="space-y-0.5">
                                {section.items.map((item) => (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        end={item.end}
                                        onClick={onClose}
                                        className={({ isActive }) =>
                                            `block rounded-md px-3 py-2 text-sm transition-colors ${
                                                isActive
                                                    ? 'bg-primary-50 font-medium text-primary-700'
                                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                            }`
                                        }
                                    >
                                        {item.label}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>
                <div className="border-t border-gray-200 p-3">
    <UserCard />
</div>
            </aside>
        </>
    )
}
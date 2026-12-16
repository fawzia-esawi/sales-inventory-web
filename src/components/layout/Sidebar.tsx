import { useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import { Store, X } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import { getVisibleSections } from './navItems'
import UserCard from './UserCard'

type Props = { open: boolean; onClose: () => void }

export default function Sidebar({ open, onClose }: Props) {
    const { hasPermission } = useAuth()
    const sections = useMemo(() => getVisibleSections(hasPermission), [hasPermission])

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 z-30 bg-gray-900/40 backdrop-blur-sm lg:hidden"
                    onClick={onClose}
                />
            )}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200/60 bg-white/75 backdrop-blur-xl transition-transform lg:static lg:z-auto lg:shrink-0 lg:translate-x-0 ${open ? 'translate-x-0' : 'max-lg:-translate-x-full'}`}
            >
                <div className="flex items-center gap-3 px-5 py-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-600/30">
                        <Store className="h-5 w-5" />
                    </div>
                    <span className="font-brand text-2xl font-bold tracking-tight text-gray-900">ShopFlow</span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="ml-auto rounded-lg p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-600 lg:hidden"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
                    {sections.length === 0 && (
                        <p className="px-3 text-sm text-gray-400">No pages are available for your account.</p>
                    )}

                    {sections.map((section) => (
                        <div key={section.title}>
                            <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wide text-gray-400">
                                {section.title}
                            </p>
                            <div className="space-y-0.5">
                                {section.items.map((item) => {
                                    const Icon = item.icon
                                    return (
                                        <NavLink
                                            key={item.to}
                                            to={item.to}
                                            end={item.end}
                                            onClick={onClose}
                                            className={({ isActive }) =>
                                                `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                                                    isActive
                                                        ? 'bg-primary-50 font-medium text-primary-700 before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-primary-600'
                                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                }`
                                            }
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <Icon
                                                        className={`h-[18px] w-[18px] shrink-0 ${
                                                            isActive
                                                                ? 'text-primary-600'
                                                                : 'text-gray-400 group-hover:text-gray-600'
                                                        }`}
                                                    />
                                                    {item.label}
                                                </>
                                            )}
                                        </NavLink>
                                    )
                                })}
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
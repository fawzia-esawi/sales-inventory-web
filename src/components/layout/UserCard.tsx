import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import { PATHS } from "../../routes/paths";

function getInitials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export default function UserCard() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate(PATHS.login, { replace: true });
    };

    return (
        <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-semibold text-white">
                {getInitials(user.fullName)}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">{user.fullName}</p>
                <p className="truncate text-xs text-gray-500">@{user.username}</p>
            </div>
            <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white hover:text-red-600"
            >
                <LogOut className="h-4 w-4" />
            </button>
        </div>
    );
}
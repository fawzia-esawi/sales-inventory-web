import { createContext } from "react";
import type { CurrentUser } from "../types/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

export type AuthContextValue = {
    user: CurrentUser | null;
    permissions: string[];
    status: AuthStatus;
    errorMessage: string | null;
    hasPermission: (code: string) => boolean;
    startSession: (token: string) => Promise<boolean>;
    reload: () => Promise<boolean>;
    logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
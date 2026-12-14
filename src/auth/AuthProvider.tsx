import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError, setUnauthorizedHandler } from "../api/client";
import { tokenStorage } from "../api/tokenStorage";
import { authApi } from "../api/authApi";
import type { CurrentUser } from "../types/auth";
import { AuthContext, type AuthContextValue, type AuthStatus } from "./AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [status, setStatus] = useState<AuthStatus>(
        tokenStorage.get() ? "loading" : "unauthenticated",
    );
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const logout = useCallback(() => {
        tokenStorage.clear();
        setUser(null);
        setErrorMessage(null);
        setStatus("unauthenticated");
    }, []);

    const fetchUser = useCallback(async (): Promise<boolean> => {
        try {
            const me = await authApi.me();
            setUser(me);
            setErrorMessage(null);
            setStatus("authenticated");
            return true;
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                logout();
                return false;
            }
            setErrorMessage(error instanceof ApiError ? error.message : "Something went wrong.");
            setStatus("error");
            return false;
        }
    }, [logout]);

    useEffect(() => {
        setUnauthorizedHandler(logout);
        return () => setUnauthorizedHandler(null);
    }, [logout]);

    useEffect(() => {
        if (!tokenStorage.get()) {
            return;
        }

        let active = true;

        authApi
            .me()
            .then((me) => {
                if (!active) return;
                setUser(me);
                setErrorMessage(null);
                setStatus("authenticated");
            })
            .catch((error: unknown) => {
                if (!active) return;
                if (error instanceof ApiError && error.status === 401) {
                    logout();
                    return;
                }
                setErrorMessage(
                    error instanceof ApiError ? error.message : "Something went wrong.",
                );
                setStatus("error");
            });

        return () => {
            active = false;
        };
    }, [logout]);

    const startSession = useCallback(
        async (token: string): Promise<boolean> => {
            tokenStorage.set(token);
            setStatus("loading");
            return fetchUser();
        },
        [fetchUser],
    );

    const reload = useCallback(async (): Promise<boolean> => {
        if (!tokenStorage.get()) {
            logout();
            return false;
        }
        setStatus("loading");
        return fetchUser();
    }, [fetchUser, logout]);

    const permissions = useMemo(() => user?.permissions ?? [], [user]);

    const hasPermission = useCallback(
        (code: string) => permissions.includes(code),
        [permissions],
    );

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            permissions,
            status,
            errorMessage,
            hasPermission,
            startSession,
            reload,
            logout,
        }),
        [user, permissions, status, errorMessage, hasPermission, startSession, reload, logout],
    );

    return <AuthContext value={value}>{children}</AuthContext>;
}
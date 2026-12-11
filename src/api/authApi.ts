import { apiClient } from "./client";
import type { CurrentUser, LoginRequest, LoginResponse } from "../types/auth";

export const authApi = {
    login: (request: LoginRequest) =>
        apiClient.post<LoginResponse>("/api/auth/login", request),

    me: () => apiClient.get<CurrentUser>("/api/auth/me"),
};
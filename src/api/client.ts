import type {ApiErrorResponse} from "../types/common.ts";
import {tokenStorage} from "./tokenStorage.ts";

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export class ApiError extends Error {
    status: number;
    data: ApiErrorResponse | null;

    constructor(status: number, message: string, data: ApiErrorResponse | null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

//It allows us to determine what to do if the authentication expires.
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
    onUnauthorized = fn;
};

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" ;

async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    const token = tokenStorage.get();
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    let response: Response;
    try {
        response = await fetch(`${BASE_URL}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError(0, "Cannot reach the server. Please try again.", null);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    let data: unknown = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        //The token exists, but it has expired
        if (response.status === 401 && token) {
            onUnauthorized?.();
        }

        const errorData = data as ApiErrorResponse | null;
        if (response.status === 403) {
            throw new ApiError(
                403,
                errorData?.message ?? "You don't have permission to perform this action.",
                errorData,
            );
        }

        throw new ApiError(
            response.status,
            errorData?.message ?? "Request failed.",
            errorData,
        );
    }

    return data as T;
}

export const apiClient = {
    get: <T>(path: string) => request<T>("GET", path),
    post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
    put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
    patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
};
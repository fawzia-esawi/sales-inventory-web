import { apiClient } from "./client";
import type {
    CreateProductRequest,
    Product,
    ProductAvailability,
    ProductFilters,
    StockIncreaseResult,
    UpdateProductRequest,
} from "../types/product";

export const productsApi = {
    list: (filters: ProductFilters) => {
        const params = new URLSearchParams();

        if (filters.categoryId !== undefined) {
            params.set("categoryId", String(filters.categoryId));
        }

        const search = filters.search?.trim();
        if (search) {
            params.set("search", search);
        }

        if (filters.includeInactive) {
            params.set("includeInactive", "true");
        }

        return apiClient.get<Product[]>(`/api/products?${params.toString()}`);
    },

    create: (request: CreateProductRequest) =>
        apiClient.post<Product>("/api/products", request),

    update: (id: number, request: UpdateProductRequest) =>
        apiClient.put<Product>(`/api/products/${id}`, request),

    setStatus: (id: number, isActive: boolean) =>
        apiClient.patch<Product>(`/api/products/${id}/status`, { isActive }),

    checkAvailability: (id: number, quantity: number) =>
        apiClient.get<ProductAvailability>(`/api/products/${id}/availability?quantity=${quantity}`),

    increaseStock: (id: number, quantity: number) =>
        apiClient.post<StockIncreaseResult>(`/api/products/${id}/stock`, { quantity }),
};
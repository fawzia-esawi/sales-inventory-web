import { apiClient } from "./client";
import type { CreateProductRequest, Product } from "../types/product";

export const productsApi = {
    listByCategory: (categoryId: number) =>
        apiClient.get<Product[]>(`/api/products?categoryId=${categoryId}`),

    create: (request: CreateProductRequest) =>
        apiClient.post<Product>("/api/products", request),
};
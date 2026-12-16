import { apiClient } from "./client";
import type { CategoryOption } from "../types/product";

type CategoryResponse = { id: number; name: string; isActive?: boolean };

export const categoryLookupApi = {
    // Active categories for the product form. Works with a plain list or a paged list.
    listActive: async (): Promise<CategoryOption[]> => {
        const data = await apiClient.get<CategoryResponse[] | { items: CategoryResponse[] }>(
            "/api/categories?includeInactive=false",
        );
        const items = Array.isArray(data) ? data : data.items;

        return items
            .filter((category) => category.isActive !== false)
            .map((category) => ({ id: category.id, name: category.name }));
    },
};
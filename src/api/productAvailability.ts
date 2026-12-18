import { ApiError } from "./client";
import { productsApi } from "./productsApi";
import type { ProductAvailability } from "../types/product";

export type AvailabilityResult =
    | { available: true; data: ProductAvailability }
    | { available: false; reason: string };

export async function checkAvailability(id: number, quantity = 1): Promise<AvailabilityResult> {
    try {
        const data = await productsApi.checkAvailability(id, quantity);
        return { available: true, data };
    } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
            return { available: false, reason: error.message };
        }
        throw error;
    }
}
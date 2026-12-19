export type Product = {
    id: number;
    name: string;
    categoryId: number;
    price: number;
    quantity: number;
    threshold: number;
    isActive: boolean;
    createdAt: string;
};

export type CreateProductRequest = {
    name: string;
    categoryId: number;
    price: number;
    quantity: number;
    threshold: number;
};

export type ProductFilters = {
    categoryId?: number;
    search?: string;
    includeInactive?: boolean;
};

export type UpdateProductRequest = {
    name: string;
    categoryId: number;
    price: number;
    threshold: number;
};

export type CategoryOption = {
    id: number;
    name: string;
};
export type ProductAvailability = {
    productId: number;
    name: string;
    unitPrice: number;
    totalPrice: number;
    requestedQuantity: number;
    availableQuantity: number;
};
export type StockIncreaseResult = {
    movementId: number;
    productId: number;
    name: string;
    previousQuantity: number;
    addedQuantity: number;
    newQuantity: number;
};
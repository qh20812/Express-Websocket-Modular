import type { ProductDatabase, ProductEntity } from "./product.database.js";
export type CreateProductInput = {
    sku: string;
    title: string;
    description: string;
    price: number;
    currency: "USD" | "VND";
    category: string;
    tags: string[];
    status?: "active" | "inactive";
};
export type UpdateProductInput = {
    title?: string;
    description?: string;
    price?: number;
    currency?: "USD" | "VND";
    category?: string;
    tags?: string[];
    status?: "active" | "inactive";
};
export declare class ProductService {
    private readonly productDb;
    constructor(productDb: ProductDatabase);
    private assertValidObjectId;
    private assertProductData;
    create(input: CreateProductInput): Promise<ProductEntity>;
    updateById(id: string, input: UpdateProductInput): Promise<ProductEntity>;
    findById(id: string): Promise<ProductEntity>;
    deleteById(id: string): Promise<void>;
    list(params: {
        q?: string;
        category?: string;
        tags?: string;
        status?: "active" | "inactive";
        minPrice?: string;
        maxPrice?: string;
        sort?: "newest" | "price_asc" | "price_desc";
        page?: string;
        limit?: string;
    }): Promise<{
        products: ProductEntity[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
}
//# sourceMappingURL=product.service.d.ts.map
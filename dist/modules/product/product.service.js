import { ObjectId } from "mongodb";
import { ApiError } from "../../utils/http.js";
export class ProductService {
    productDb;
    constructor(productDb) {
        this.productDb = productDb;
    }
    assertValidObjectId(id) {
        if (!ObjectId.isValid(id)) {
            throw new ApiError(400, { message: "Invalid product ID format." });
        }
    }
    assertProductData(data) {
        // SKU validation
        if (!data.sku || data.sku.trim().length === 0) {
            throw new ApiError(400, { message: "SKU is required." });
        }
        // Title validation
        if (!data.title || data.title.trim().length === 0) {
            throw new ApiError(400, { message: "Title is required." });
        }
        if (data.title.length > 200) {
            throw new ApiError(400, {
                message: "Title must not exceed 200 characters.",
            });
        }
        // Description validation
        if (!data.description || data.description.trim().length === 0) {
            throw new ApiError(400, { message: "Description is required." });
        }
        // Price validation
        if (typeof data.price !== "number" || data.price < 0) {
            throw new ApiError(400, {
                message: "Price must be a non-negative number.",
            });
        }
        // Category validation
        if (!data.category || data.category.trim().length === 0) {
            throw new ApiError(400, { message: "Category is required." });
        }
        // Tags validation
        if (!Array.isArray(data.tags)) {
            throw new ApiError(400, { message: "Tags must be an array." });
        }
    }
    async create(input) {
        try {
            this.assertProductData(input);
            const now = new Date();
            const doc = {
                sku: input.sku.trim(),
                title: input.title.trim(),
                description: input.description.trim(),
                price: input.price,
                currency: input.currency,
                category: input.category.trim(),
                tags: input.tags.map((tag) => tag.trim()),
                status: input.status || "active",
                createdAt: now,
                updatedAt: now,
            };
            return await this.productDb.create(doc);
        }
        catch (error) {
            if (error instanceof ApiError)
                throw error;
            throw new ApiError(500, {
                message: "Failed to create product.",
                details: error,
            });
        }
    }
    async updateById(id, input) {
        try {
            this.assertValidObjectId(id);
            // Check if product exists
            const existing = await this.productDb.findById(id);
            if (!existing) {
                throw new ApiError(404, { message: "Product not found." });
            }
            // Validate update data
            if (input.title !== undefined && input.title.trim().length === 0) {
                throw new ApiError(400, { message: "Title cannot be empty." });
            }
            if (input.title && input.title.length > 200) {
                throw new ApiError(400, {
                    message: "Title must not exceed 200 characters.",
                });
            }
            if (input.description !== undefined &&
                input.description.trim().length === 0) {
                throw new ApiError(400, { message: "Description cannot be empty." });
            }
            if (input.price !== undefined && (input.price < 0 || isNaN(input.price))) {
                throw new ApiError(400, {
                    message: "Price must be a non-negative number.",
                });
            }
            if (input.category !== undefined && input.category.trim().length === 0) {
                throw new ApiError(400, { message: "Category cannot be empty." });
            }
            if (input.tags !== undefined && !Array.isArray(input.tags)) {
                throw new ApiError(400, { message: "Tags must be an array." });
            }
            // Prepare update data
            const updateData = {
                updatedAt: new Date(),
            };
            if (input.title !== undefined)
                updateData.title = input.title.trim();
            if (input.description !== undefined)
                updateData.description = input.description.trim();
            if (input.price !== undefined)
                updateData.price = input.price;
            if (input.currency !== undefined)
                updateData.currency = input.currency;
            if (input.category !== undefined)
                updateData.category = input.category.trim();
            if (input.tags !== undefined)
                updateData.tags = input.tags.map((tag) => tag.trim());
            if (input.status !== undefined)
                updateData.status = input.status;
            const updated = await this.productDb.updateById(id, updateData);
            if (!updated) {
                throw new ApiError(404, { message: "Product not found after update." });
            }
            return updated;
        }
        catch (error) {
            if (error instanceof ApiError)
                throw error;
            throw new ApiError(500, {
                message: "Failed to update product.",
                details: error,
            });
        }
    }
    async findById(id) {
        try {
            this.assertValidObjectId(id);
            const product = await this.productDb.findById(id);
            if (!product) {
                throw new ApiError(404, { message: "Product not found." });
            }
            return product;
        }
        catch (error) {
            if (error instanceof ApiError)
                throw error;
            throw new ApiError(500, {
                message: "Failed to retrieve product.",
                details: error,
            });
        }
    }
    async deleteById(id) {
        try {
            this.assertValidObjectId(id);
            const deleted = await this.productDb.deleteById(id);
            if (!deleted) {
                throw new ApiError(404, { message: "Product not found." });
            }
        }
        catch (error) {
            if (error instanceof ApiError)
                throw error;
            throw new ApiError(500, {
                message: "Failed to delete product.",
                details: error,
            });
        }
    }
    async list(params) {
        try {
            // Parse and validate query parameters
            const page = Math.max(1, parseInt(params.page || "1", 10));
            const limit = Math.min(100, Math.max(1, parseInt(params.limit || "10", 10)));
            const query = {
                page,
                limit,
            };
            if (params.q)
                query.q = params.q;
            if (params.category)
                query.category = params.category;
            if (params.tags)
                query.tags = params.tags.split(",").map((t) => t.trim());
            if (params.status)
                query.status = params.status;
            if (params.minPrice) {
                const minPrice = parseFloat(params.minPrice);
                if (!isNaN(minPrice) && minPrice >= 0) {
                    query.minPrice = minPrice;
                }
            }
            if (params.maxPrice) {
                const maxPrice = parseFloat(params.maxPrice);
                if (!isNaN(maxPrice) && maxPrice >= 0) {
                    query.maxPrice = maxPrice;
                }
            }
            if (params.sort)
                query.sort = params.sort;
            return await this.productDb.list(query);
        }
        catch (error) {
            if (error instanceof ApiError)
                throw error;
            throw new ApiError(500, {
                message: "Failed to list products.",
                details: error,
            });
        }
    }
}
//# sourceMappingURL=product.service.js.map
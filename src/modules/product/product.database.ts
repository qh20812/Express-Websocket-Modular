import { ObjectId } from "mongodb";
import { getDb } from "../../database/mongo.js";
import type { ProductDoc } from "./product.model.js";

export type ProductEntity = ProductDoc & { _id: ObjectId };

export type ProductListQuery = {
  q?: string;
  category?: string;
  tags?: string[];
  status?: "active" | "inactive";
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc";
  page: number;
  limit: number;
};

export class ProductDatabase {
  private col() {
    return getDb().collection<ProductDoc>("products");
  }

  async create(doc: ProductDoc): Promise<ProductEntity> {
    const res = await this.col().insertOne(doc);
    return { ...doc, _id: res.insertedId };
  }

  async updateById(
    id: string,
    set: Partial<ProductDoc>
  ): Promise<ProductEntity | null> {
    return this.col().findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: set },
      { returnDocument: "after" }
    ) as Promise<ProductEntity | null>;
  }

  async findById(id: string): Promise<ProductEntity | null> {
    return this.col().findOne({
      _id: new ObjectId(id),
    }) as Promise<ProductEntity | null>;
  }

  async deleteById(id: string): Promise<boolean> {
    const res = await this.col().deleteOne({ _id: new ObjectId(id) });
    return res.deletedCount === 1;
  }

  async list(query: ProductListQuery): Promise<{
    products: ProductEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const filter: any = {};

    // Text search
    if (query.q) {
      filter.$or = [
        { title: { $regex: query.q, $options: "i" } },
        { description: { $regex: query.q, $options: "i" } },
        { sku: { $regex: query.q, $options: "i" } },
      ];
    }

    // Category filter
    if (query.category) {
      filter.category = query.category;
    }

    // Tags filter
    if (query.tags && query.tags.length > 0) {
      filter.tags = { $in: query.tags };
    }

    // Status filter
    if (query.status) {
      filter.status = query.status;
    }

    // Price range filter
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.price = {};
      if (query.minPrice !== undefined) {
        filter.price.$gte = query.minPrice;
      }
      if (query.maxPrice !== undefined) {
        filter.price.$lte = query.maxPrice;
      }
    }

    // Sorting
    let sort: any = { createdAt: -1 }; // default: newest
    if (query.sort === "price_asc") {
      sort = { price: 1 };
    } else if (query.sort === "price_desc") {
      sort = { price: -1 };
    }

    // Pagination
    const skip = (query.page - 1) * query.limit;

    const [products, total] = await Promise.all([
      this.col()
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(query.limit)
        .toArray() as Promise<ProductEntity[]>,
      this.col().countDocuments(filter),
    ]);

    return {
      products,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }
}

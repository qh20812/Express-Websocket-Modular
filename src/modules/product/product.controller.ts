import type { ProductService } from "./product.service.js";
import { ok } from "../../utils/http.js";
import type { ActionController } from "../../types/express.js";

export class ProductController {
  constructor(private readonly productService: ProductService) {}

  private toProductDto(product: any) {
    return {
      id: product._id.toString(),
      sku: product.sku,
      title: product.title,
      description: product.description,
      price: product.price,
      currency: product.currency,
      category: product.category,
      tags: product.tags,
      status: product.status,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  list: ActionController = async (req, res) => {
    const result = await this.productService.list({
      q: req.query.q as string,
      category: req.query.category as string,
      tags: req.query.tags as string,
      status: req.query.status as "active" | "inactive",
      minPrice: req.query.minPrice as string,
      maxPrice: req.query.maxPrice as string,
      sort: req.query.sort as "newest" | "price_asc" | "price_desc",
      page: req.query.page as string,
      limit: req.query.limit as string,
    });

    res.json(
      ok({
        products: result.products.map(this.toProductDto),
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      })
    );
  };

  getById: ActionController = async (req, res) => {
    const productId = req.params.id!;
    const product = await this.productService.findById(productId);
    res.json(ok(this.toProductDto(product)));
  };

  create: ActionController = async (req, res) => {
    const { sku, title, description, price, currency, category, tags, status } =
      req.body;

    const product = await this.productService.create({
      sku,
      title,
      description,
      price,
      currency,
      category,
      tags,
      status,
    });

    res.status(201).json(ok(this.toProductDto(product)));
  };

  update: ActionController = async (req, res) => {
    const productId = req.params.id!;
    const { title, description, price, currency, category, tags, status } =
      req.body;

    const product = await this.productService.updateById(productId, {
      title,
      description,
      price,
      currency,
      category,
      tags,
      status,
    });

    res.json(ok(this.toProductDto(product)));
  };

  delete: ActionController = async (req, res) => {
    const productId = req.params.id!;
    await this.productService.deleteById(productId);
    res.json(ok({ message: "Product deleted successfully." }));
  };
}

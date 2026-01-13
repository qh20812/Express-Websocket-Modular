import { ok } from "../../utils/http.js";
export class ProductController {
    productService;
    constructor(productService) {
        this.productService = productService;
    }
    toProductDto(product) {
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
    list = async (req, res) => {
        const result = await this.productService.list({
            q: req.query.q,
            category: req.query.category,
            tags: req.query.tags,
            status: req.query.status,
            minPrice: req.query.minPrice,
            maxPrice: req.query.maxPrice,
            sort: req.query.sort,
            page: req.query.page,
            limit: req.query.limit,
        });
        res.json(ok({
            products: result.products.map(this.toProductDto),
            pagination: {
                total: result.total,
                page: result.page,
                limit: result.limit,
                totalPages: result.totalPages,
            },
        }));
    };
    getById = async (req, res) => {
        const productId = req.params.id;
        const product = await this.productService.findById(productId);
        res.json(ok(this.toProductDto(product)));
    };
    create = async (req, res) => {
        const { sku, title, description, price, currency, category, tags, status } = req.body;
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
    update = async (req, res) => {
        const productId = req.params.id;
        const { title, description, price, currency, category, tags, status } = req.body;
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
    delete = async (req, res) => {
        const productId = req.params.id;
        await this.productService.deleteById(productId);
        res.json(ok({ message: "Product deleted successfully." }));
    };
}
//# sourceMappingURL=product.controller.js.map
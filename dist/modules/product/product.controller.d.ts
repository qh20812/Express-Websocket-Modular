import type { ProductService } from "./product.service.js";
import type { ActionController } from "../../types/express.js";
export declare class ProductController {
    private readonly productService;
    constructor(productService: ProductService);
    private toProductDto;
    list: ActionController;
    getById: ActionController;
    create: ActionController;
    update: ActionController;
    delete: ActionController;
}
//# sourceMappingURL=product.controller.d.ts.map
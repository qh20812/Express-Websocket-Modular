import { Router } from "express";
import { ProductDatabase } from "./product.database.js";
import { ProductService } from "./product.service.js";
import { ProductController } from "./product.controller.js";
import { requireAuth, requireRole } from "../../middlewares/auth.middleware.js";
const router = Router();
const db = new ProductDatabase();
const service = new ProductService(db);
const controller = new ProductController(service);
// Public routes
router.get("/", controller.list); // Get all products with filtering and pagination
router.get("/:id", controller.getById); // Get product by id
// Admin-only routes
router.post("/", requireAuth, requireRole("admin"), controller.create); // Create a new product
router.put("/:id", requireAuth, requireRole("admin"), controller.update); // Update product by id
router.delete("/:id", requireAuth, requireRole("admin"), controller.delete); // Delete product by id
export const productRoutes = router;
//# sourceMappingURL=product.routes.js.map
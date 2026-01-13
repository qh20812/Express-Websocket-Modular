import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { userRouters } from "./modules/user/user.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { chatRoutes } from "./modules/chat/chat.routes.js";
import { productRoutes } from "./modules/product/product.routes.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export function createApp() {
    const app = express();
    // Enable CORS for all origins
    app.use(cors({
        origin: true, // Allow all origins in development
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    }));
    app.use(express.json({ limit: "1mb" }));
    app.use(cookieParser());
    // Serve static files from app directory
    app.use('/app', express.static(path.join(__dirname, 'app')));
    // Root redirect to login
    app.get("/", (_req, res) => {
        res.redirect("/app/auth/login/");
    });
    app.get("/health", (_req, res) => {
        res.json({ ok: true });
    });
    app.use("/api/users", userRouters);
    app.use("/api/auth", authRoutes);
    app.use("/api/chat", chatRoutes);
    app.use("/api/products", productRoutes);
    app.use(errorMiddleware);
    return app;
}
//# sourceMappingURL=app.js.map
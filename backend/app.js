import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./config/env.js";
import { authRateLimit } from "./middleware/rateLimit.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { parseCookies } from "./middleware/auth.js";
import { authRouter } from "./routes/auth.routes.js";
import { profileRouter } from "./routes/profile.routes.js";

export const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: config.webOrigins, credentials: true }));
app.use(express.json({ limit: "32kb" }));
app.use(parseCookies);

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRateLimit, authRouter);
app.use("/api/profile/email", authRateLimit);
app.use("/api/profile", profileRouter);
app.use(errorHandler);

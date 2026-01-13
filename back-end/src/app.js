import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import teacherRoutes from "./routes/teacher.routes.js";
import teacherPositionRoutes from "./routes/teacherPosition.routes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// Fix __dirname trong ESM (phòng khi sau này cần serve static)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware cơ bản
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser()); // hiện chưa dùng cookie nhưng để sẵn theo style của mày
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

app.get("/", (req, res) => {
  res.json({ ok: true, name: "Teacher Manager API" });
});

// Routes đúng theo đề
app.use("/teachers", teacherRoutes);
app.use("/teacher-positions", teacherPositionRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

export default app;

import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middleware/errors.js";

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({ message: "Student Task Tracker API is running", endpoint: "/api/items" });
});

app.use(notFound);
app.use(errorHandler);

export default app;

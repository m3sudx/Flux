import express from "express";
import cors from "cors";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import { env } from "./config/env";
import { supabase } from "./config/supabase";
import mainRoute from "./modules/routes/index";
import helmet from "helmet";



const app = express();

// Middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check

app.get("/api/health", async (_req, res) => {
  const { error } = await supabase
    .from("workspaces")
    .select("id", { count: "exact", head: true });

  if (error) {
    return res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }

  return res.status(200).json({
    success: true,
    message: "Flux API & Supabase connected",
  });
});

app.use("/api",mainRoute);
app.use(notFoundHandler);
app.use(errorHandler);


export default app;
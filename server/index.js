import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { initDb, hasDbUrl, pool } from "./db.js";
import productsRouter from "./routes/products.js";
import paymentsRouter from "./routes/payments.js";
import adminRouter from "./routes/admin.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy (Render / Vercel) for accurate protocol & rate-limiting IPs
app.set("trust proxy", 1);

// Security: Helmet HTTP security headers
app.use(
  helmet({
    crossOriginResourcePolicy: false, // Allow cross-origin images (Cloudinary)
    crossOriginEmbedderPolicy: false,
  })
);

// General API Rate Limiting: 150 requests per 15 minutes per IP
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: "Too many requests. Please try again in a few minutes." },
});
app.use("/api/", generalLimiter);

// Strict Rate Limiting on Admin Login to prevent brute-force attacks: 10 attempts per 15 mins
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, error: "Too many failed login attempts. Account temporarily locked for 15 minutes." },
});
app.use("/api/admin/login", loginLimiter);

// Payment Checkout Rate Limiting: 25 payment initializations per 15 mins
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { success: false, error: "Payment attempt threshold reached. Please wait a moment." },
});
app.use("/api/payments/initialize", paymentLimiter);
app.use("/api/payments/crypto/initialize", paymentLimiter);

// Enable CORS for frontend
app.use(cors());

// Parse JSON bodies (preserve rawBody for Paystack webhook HMAC verification)
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get("/api/health", async (req, res) => {
  let dbStatus = "not_configured";
  let dbError = null;
  if (hasDbUrl && pool) {
    try {
      await pool.query("SELECT 1");
      dbStatus = "connected";
    } catch (err) {
      dbStatus = "error";
      dbError = err.message;
    }
  }

  const isDbPaused = Boolean(
    dbError && (dbError.includes("tenant") || dbError.includes("ENOTFOUND"))
  );

  res.json({
    status: dbStatus === "connected" ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    postgresStatus: dbStatus,
    postgresConnected: dbStatus === "connected",
    postgresError: dbError,
    isDbPaused,
    paystackConfigured: Boolean(process.env.PAYSTACK_SECRET_KEY),
    nowpaymentsConfigured: Boolean(
      process.env.NOWPAYMENTS_API_KEY && process.env.NOWPAYMENTS_API_KEY.trim()
    ),
    nowpaymentsIpnConfigured: Boolean(
      process.env.NOWPAYMENTS_IPN_SECRET && process.env.NOWPAYMENTS_IPN_SECRET.trim()
    ),
    cloudinaryConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
  });
});

// Mount Routes
app.use("/api/products", productsRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/admin", adminRouter);

// Start server and initialize PostgreSQL tables
app.listen(PORT, async () => {
  console.log(`🚀 SteezeDrip Backend running on http://localhost:${PORT}`);
  try {
    await initDb();
  } catch (err) {
    console.warn("DB Init notice:", err.message);
  }
});

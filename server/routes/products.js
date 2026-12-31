import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { pool, hasDbUrl } from "../db.js";
import {
  backupProductsToCsv,
  generateProductsCsv,
  syncToGoogleSheetWebhook,
} from "../utils/csvBackup.js";

const router = express.Router();

// Configure multer for in-memory file handling
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max per photo
});

// Configure Cloudinary if credentials are provided
const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// In-memory fallback if PostgreSQL is not yet connected
let fallbackProducts = [
  {
    id: "not-average-tee",
    name: "Not Average Tee",
    cat: "Graphic Tee",
    priceNGN: 60000,
    priceUSD: 45,
    tag: "BESTSELLER",
    category: "bestseller",
    img: "https://i.imgur.com/YiEDcaS.jpeg",
    pos: "center 20%",
    description: "Boxy, heavyweight cotton tee with an embroidered red patch that says exactly what it means.",
    images: [
      { src: "https://i.imgur.com/YiEDcaS.jpeg", label: "Front Detail" },
    ],
    colors: [
      { name: "White", hex: "#f5f2ea" },
      { name: "Black", hex: "#161513" },
      { name: "Red", hex: "#8a2b23" },
      { name: "Yellow", hex: "#d9b23c" },
    ],
    sizes: ["S", "M", "L", "XL"],
    active: true,
  },
  {
    id: "2-fly",
    name: "2 FLY",
    cat: "Shirt",
    priceNGN: 60000,
    priceUSD: 45,
    tag: "NEW",
    category: "latest",
    img: "https://i.imgur.com/m3hnO9M.jpeg",
    pos: "center 20%",
    description: "LOVE GOD AND HAVE MONEY. Premium heavyweight tee with signature statement graphic cut.",
    images: [
      { src: "https://i.imgur.com/m3hnO9M.jpeg", label: "FRONT" },
      { src: "https://i.imgur.com/Y0yAOPh.jpeg", label: "BACK" },
    ],
    colors: [
      { name: "Black", hex: "#161513" },
      { name: "White", hex: "#f5f2ea" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    active: true,
  },
  {
    id: "god-s-plan",
    name: "GOD'S PLAN",
    cat: "Shirt",
    priceNGN: 60000,
    priceUSD: 45,
    tag: "NEW",
    category: "latest",
    img: "https://i.imgur.com/YiEDcaS.jpeg",
    pos: "center 20%",
    description: "I'M PART OF GOD'S PLAN. Heavyweight streetwear cut with front statement and back scripture typography.",
    images: [
      { src: "https://i.imgur.com/YiEDcaS.jpeg", label: "FRONT" },
      { src: "https://i.imgur.com/HNY9ASh.jpeg", label: "BACK" },
    ],
    colors: [
      { name: "Black", hex: "#161513" },
      { name: "White", hex: "#f5f2ea" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    active: true,
  },
  {
    id: "no-rules",
    name: "NO RULES",
    cat: "Shirt",
    priceNGN: 60000,
    priceUSD: 45,
    tag: "NEW",
    category: "latest",
    img: "https://i.imgur.com/CPXLwr1.jpeg",
    pos: "center 20%",
    description: "NO RULES JUST STEEZE. Street-grade silhouette, bold monochrome graphic statement.",
    images: [
      { src: "https://i.imgur.com/CPXLwr1.jpeg", label: "FRONT" },
      { src: "https://i.imgur.com/5f5I9SQ.jpeg", label: "BACK" },
    ],
    colors: [
      { name: "Black", hex: "#161513" },
      { name: "White", hex: "#f5f2ea" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    active: true,
  },
];

// Helper: Upload a buffer to Cloudinary
async function uploadToCloudinary(fileBuffer, mimeType) {
  if (!hasCloudinary) {
    // If Cloudinary is not configured yet, convert buffer to data URL so it works immediately
    return `data:${mimeType};base64,${fileBuffer.toString("base64")}`;
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "steezedrip_products" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
}

// Helper: parse nullable number
function parseNullableNumber(val) {
  if (val === undefined || val === null || val === "" || val === "null") return null;
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : null;
}

// Helper: parse nullable ISO timestamp
function parseNullableDate(val) {
  if (val === undefined || val === null || val === "" || val === "null") return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// Helper: compute live effective pricing (auto-reverts when discountEndsAt passes)
export function applyProductPricing(product, nowMs = Date.now()) {
  const originalNGN = Number(product.originalPriceNGN ?? product.priceNGN ?? 60000);
  const originalUSD = Number(product.originalPriceUSD ?? product.priceUSD ?? 45);
  const discNGN = parseNullableNumber(product.discountPriceNGN);
  const discUSD = parseNullableNumber(product.discountPriceUSD);
  const startsAt = product.discountStartsAt || null;
  const endsAt = product.discountEndsAt || null;

  const hasValidDiscountPrice =
    (discNGN !== null && discNGN < originalNGN) ||
    (discUSD !== null && discUSD < originalUSD);

  const started = !startsAt || nowMs >= new Date(startsAt).getTime();
  const notExpired = !endsAt || nowMs < new Date(endsAt).getTime();
  const isOnSale = Boolean(hasValidDiscountPrice && started && notExpired);
  const isDiscountScheduled = Boolean(
    hasValidDiscountPrice && startsAt && nowMs < new Date(startsAt).getTime()
  );

  const effectiveNGN =
    isOnSale && discNGN !== null && discNGN < originalNGN ? discNGN : originalNGN;
  const effectiveUSD =
    isOnSale && discUSD !== null && discUSD < originalUSD
      ? discUSD
      : isOnSale && discNGN !== null && discNGN < originalNGN && originalNGN > 0
      ? Math.max(1, Math.round(originalUSD * (discNGN / originalNGN)))
      : originalUSD;

  const discountPercent =
    isOnSale && originalNGN > 0 && effectiveNGN < originalNGN
      ? Math.round(((originalNGN - effectiveNGN) / originalNGN) * 100)
      : isOnSale && originalUSD > 0 && effectiveUSD < originalUSD
      ? Math.round(((originalUSD - effectiveUSD) / originalUSD) * 100)
      : 0;

  return {
    ...product,
    originalPriceNGN: originalNGN,
    originalPriceUSD: originalUSD,
    discountPriceNGN: discNGN,
    discountPriceUSD: discUSD,
    discountStartsAt: startsAt,
    discountEndsAt: endsAt,
    isOnSale,
    isDiscountScheduled,
    discountPercent,
    priceNGN: effectiveNGN,
    priceUSD: effectiveUSD,
    priceN: `₦${effectiveNGN.toLocaleString("en-NG")}`,
    priceD: `$${effectiveUSD.toLocaleString("en-US")}`,
    originalPriceN: `₦${originalNGN.toLocaleString("en-NG")}`,
    originalPriceD: `$${originalUSD.toLocaleString("en-US")}`,
  };
}

// Helper: map a database product row into the frontend schema
function mapProductRow(r) {
  return applyProductPricing({
    id: r.id,
    name: r.name,
    cat: r.cat,
    originalPriceNGN: Number(r.price_ngn),
    originalPriceUSD: Number(r.price_usd),
    priceNGN: Number(r.price_ngn),
    priceUSD: Number(r.price_usd),
    discountPriceNGN: parseNullableNumber(r.discount_price_ngn),
    discountPriceUSD: parseNullableNumber(r.discount_price_usd),
    discountStartsAt: r.discount_starts_at ? new Date(r.discount_starts_at).toISOString() : null,
    discountEndsAt: r.discount_ends_at ? new Date(r.discount_ends_at).toISOString() : null,
    tag: r.tag,
    category: r.category,
    img: r.img,
    pos: r.pos || "center 20%",
    desc: r.description,
    images: Array.isArray(r.images) ? r.images : [],
    colors: Array.isArray(r.colors) ? r.colors : [],
    sizes: Array.isArray(r.sizes) ? r.sizes : [],
    active: r.active,
    soldOut: Boolean(r.sold_out),
  });
}

// Helper: fetch all products for sheet backup
export async function fetchAllProductsForBackup() {
  if (hasDbUrl && pool) {
    try {
      const result = await pool.query("SELECT * FROM products ORDER BY created_at DESC");
      if (result.rows && result.rows.length > 0) {
        return result.rows.map(mapProductRow);
      }
    } catch (err) {
      console.warn("Could not query DB for sheet backup:", err.message);
    }
  }
  return fallbackProducts;
}

export async function triggerSheetBackup() {
  try {
    const products = await fetchAllProductsForBackup();
    const res = backupProductsToCsv(products);
    syncToGoogleSheetWebhook(products, "sync").catch(() => {});
    return res;
  } catch (err) {
    console.error("Auto sheet backup error:", err);
    return { success: false, error: err.message };
  }
}

// GET /api/products/export-csv - Download or stream the latest sheet CSV
router.get("/export-csv", async (req, res) => {
  try {
    const products = await fetchAllProductsForBackup();
    const csvContent = generateProductsCsv(products);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="steezedrip-products-${Date.now()}.csv"`
    );
    return res.send(csvContent);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/products/backup-sheet - Manually trigger sheet backup from Supabase
router.post("/backup-sheet", async (req, res) => {
  try {
    const products = await fetchAllProductsForBackup();
    const result = backupProductsToCsv(products);
    syncToGoogleSheetWebhook(products, "sync").catch(() => {});
    res.json({
      success: true,
      message: `Backed up ${products.length} products to sheet CSV.`,
      count: products.length,
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/products - Fetch all active products
router.get("/", async (req, res) => {
  try {
    const includeInactive = req.query.admin === "true";

    if (hasDbUrl && pool) {
      try {
        const query = includeInactive
          ? "SELECT * FROM products ORDER BY created_at DESC"
          : "SELECT * FROM products WHERE active = TRUE ORDER BY created_at DESC";
        const result = await pool.query(query);

        // Transform rows to match frontend schema
        const products = result.rows.map(mapProductRow);

        return res.json({ success: true, count: products.length, products, source: "postgres" });
      } catch (dbErr) {
        console.error("PostgreSQL query failed:", dbErr.message);
        const isPaused = Boolean(
          dbErr.message.includes("tenant") || dbErr.message.includes("ENOTFOUND")
        );
        if (includeInactive) {
          return res.status(503).json({
            success: false,
            error: isPaused
              ? "Supabase database is currently paused due to inactivity. Please restore the project from your Supabase dashboard."
              : `Database connection error: ${dbErr.message}`,
            isDbPaused: isPaused,
            products: fallbackProducts,
            source: "fallback",
          });
        }
        // For storefront, seamlessly deliver fallback items instead of crashing with 500
      }
    }

    // Fallback in-memory
    const items = (includeInactive
      ? fallbackProducts
      : fallbackProducts.filter((p) => p.active !== false)
    ).map((p) => applyProductPricing(p));

    return res.json({ success: true, count: items.length, products: items, source: "fallback" });
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/products - Create a new product drop (Admin)
router.post(
  "/",
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "extraImages", maxCount: 10 },
  ]),
  async (req, res) => {
    try {
      const {
        name,
        cat,
        priceNGN,
        priceUSD,
        tag,
        category,
        desc,
        colors,
        sizes,
        soldOut,
        mainImageUrl,
        extraImageUrls,
      } = req.body;

      if (!name || !priceNGN) {
        return res
          .status(400)
          .json({ success: false, error: "Product name and priceNGN are required." });
      }

      // Generate slug-like ID
      const slugId = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") + "-" + Date.now().toString().slice(-4);

      // Handle main image
      let finalMainImg = mainImageUrl ? mainImageUrl.trim() : "";
      if (req.files && req.files.mainImage && req.files.mainImage[0]) {
        finalMainImg = await uploadToCloudinary(
          req.files.mainImage[0].buffer,
          req.files.mainImage[0].mimetype
        );
      }

      // Handle gallery images
      const galleryImages = [];
      if (finalMainImg) {
        galleryImages.push({ src: finalMainImg, label: "Front" });
      }

      // Upload extra image files
      if (req.files && req.files.extraImages) {
        const slotLabels = ["Back", "Side Angle", "Detail Shot", "On-Body", "Detail 2"];
        for (let i = 0; i < req.files.extraImages.length; i++) {
          const file = req.files.extraImages[i];
          const uploadedUrl = await uploadToCloudinary(file.buffer, file.mimetype);
          galleryImages.push({
            src: uploadedUrl,
            label: slotLabels[i] || `View ${galleryImages.length + 1}`,
          });
        }
      }

      // Parse extra image URLs if provided
      if (extraImageUrls) {
        const parsedUrls = typeof extraImageUrls === "string" ? JSON.parse(extraImageUrls) : extraImageUrls;
        if (Array.isArray(parsedUrls)) {
          const slotLabels = ["Back", "Side Angle", "Detail Shot", "On-Body", "Detail 2"];
          parsedUrls.forEach((url, i) => {
            if (url && typeof url === "string" && url.trim()) {
              galleryImages.push({
                src: url.trim(),
                label: slotLabels[i] || `View ${galleryImages.length + 1}`,
              });
            } else if (url && url.src) {
              galleryImages.push(url);
            }
          });
        }
      }

      // Enforce at least 4 photos requirement
      if (galleryImages.length < 4) {
        return res.status(400).json({
          success: false,
          error: `At least 4 photos are required per product drop (Front, Back, Angle, Detail). You provided ${galleryImages.length}.`,
        });
      }

      // If finalMainImg wasn't set yet, pick the first gallery image
      if (!finalMainImg && galleryImages.length > 0) {
        finalMainImg = galleryImages[0].src;
      }

      // Parse colors and sizes
      const parsedColors = typeof colors === "string" ? JSON.parse(colors) : colors || [];
      const parsedSizes = typeof sizes === "string" ? JSON.parse(sizes) : sizes || ["S", "M", "L", "XL"];

      const newProduct = {
        id: slugId,
        name: name.trim(),
        cat: (cat || "Graphic Tee").trim(),
        priceNGN: Number(priceNGN) || 60000,
        priceUSD: Number(priceUSD) || 45,
        priceN: `₦${Number(priceNGN || 60000).toLocaleString("en-NG")}`,
        priceD: `$${Number(priceUSD || 45).toLocaleString("en-US")}`,
        tag: tag || "NEW",
        category: category || "latest",
        img: finalMainImg,
        pos: "center 20%",
        desc: desc || "",
        images: galleryImages,
        colors: parsedColors,
        sizes: parsedSizes,
        active: true,
        soldOut: soldOut === true || soldOut === "true",
      };

      if (hasDbUrl && pool) {
        try {
          await pool.query(
            `INSERT INTO products (id, name, cat, price_ngn, price_usd, tag, category, img, pos, description, images, colors, sizes, active, sold_out)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
            [
              newProduct.id,
              newProduct.name,
              newProduct.cat,
              newProduct.priceNGN,
              newProduct.priceUSD,
              newProduct.tag,
              newProduct.category,
              newProduct.img,
              newProduct.pos,
              newProduct.desc,
              JSON.stringify(newProduct.images),
              JSON.stringify(newProduct.colors),
              JSON.stringify(newProduct.sizes),
              newProduct.active,
              newProduct.soldOut,
            ]
          );
        } catch (dbErr) {
          console.error("Database INSERT error:", dbErr.message);
          const isPaused = Boolean(
            dbErr.message.includes("tenant") || dbErr.message.includes("ENOTFOUND")
          );
          return res.status(503).json({
            success: false,
            error: isPaused
              ? "Supabase database is paused due to inactivity. Please restore the project from your Supabase dashboard."
              : `Database error: ${dbErr.message}`,
            isDbPaused: isPaused,
          });
        }
      } else {
        fallbackProducts.unshift(newProduct);
      }

      console.log(`✨ New drop created: ${newProduct.name} (${newProduct.id}) with ${galleryImages.length} photos`);
      res.status(201).json({ success: true, product: newProduct });
      triggerSheetBackup();
    } catch (err) {
      console.error("Error creating product:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// PUT /api/products/:id - Update an existing product drop (Admin)
router.put(
  "/:id",
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "extraImages", maxCount: 10 },
  ]),
  async (req, res) => {
    const { id } = req.params;
    try {
      const {
        name,
        cat,
        priceNGN,
        priceUSD,
        tag,
        category,
        desc,
        colors,
        sizes,
        active,
        soldOut,
        discountPriceNGN,
        discountPriceUSD,
        discountStartsAt,
        discountEndsAt,
        pos,
        existingImages,
        mainImageUrl,
        extraImageUrls,
      } = req.body;

      // Find existing product first
      let currentProduct = null;
      if (hasDbUrl && pool) {
        const queryRes = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
        if (queryRes.rowCount === 0) {
          return res.status(404).json({ success: false, error: "Product not found" });
        }
        currentProduct = mapProductRow(queryRes.rows[0]);
      } else {
        currentProduct = fallbackProducts.find((p) => p.id === id);
        if (!currentProduct) {
          return res.status(404).json({ success: false, error: "Product not found" });
        }
      }

      // Build updated gallery from existingImages
      let gallery = [];
      if (existingImages) {
        const parsed = typeof existingImages === "string" ? JSON.parse(existingImages) : existingImages;
        if (Array.isArray(parsed)) {
          gallery = parsed.filter((item) => item && (item.src || typeof item === "string")).map((item) => {
            if (typeof item === "string") return { src: item, label: "View" };
            return item;
          });
        }
      } else if (currentProduct.images && currentProduct.images.length > 0) {
        gallery = [...currentProduct.images];
      }

      // Handle mainImage replacement if uploaded
      if (req.files && req.files.mainImage && req.files.mainImage[0]) {
        const uploadedUrl = await uploadToCloudinary(
          req.files.mainImage[0].buffer,
          req.files.mainImage[0].mimetype
        );
        if (gallery.length > 0) {
          gallery[0] = { ...gallery[0], src: uploadedUrl };
        } else {
          gallery.push({ src: uploadedUrl, label: "Front" });
        }
      } else if (mainImageUrl && mainImageUrl.trim()) {
        if (gallery.length > 0) {
          gallery[0] = { ...gallery[0], src: mainImageUrl.trim() };
        } else {
          gallery.push({ src: mainImageUrl.trim(), label: "Front" });
        }
      }

      // Handle newly uploaded extra images
      if (req.files && req.files.extraImages) {
        for (let i = 0; i < req.files.extraImages.length; i++) {
          const file = req.files.extraImages[i];
          const uploadedUrl = await uploadToCloudinary(file.buffer, file.mimetype);
          gallery.push({
            src: uploadedUrl,
            label: gallery.length === 1 ? "Back" : `Detail ${gallery.length}`,
          });
        }
      }

      // Handle extra URLs
      if (extraImageUrls) {
        const parsedUrls = typeof extraImageUrls === "string" ? JSON.parse(extraImageUrls) : extraImageUrls;
        if (Array.isArray(parsedUrls)) {
          parsedUrls.forEach((u) => {
            if (u && typeof u === "string" && u.trim()) {
              gallery.push({
                src: u.trim(),
                label: gallery.length === 1 ? "Back" : `Detail ${gallery.length}`,
              });
            } else if (u && u.src) {
              gallery.push(u);
            }
          });
        }
      }

      // Fallback if gallery is empty
      if (gallery.length === 0 && currentProduct.img) {
        gallery.push({ src: currentProduct.img, label: "Front" });
      }

      const finalMainImg = gallery.length > 0 ? gallery[0].src : currentProduct.img;

      // Parse colors and sizes
      const parsedColors = colors !== undefined
        ? (typeof colors === "string" ? JSON.parse(colors) : colors)
        : currentProduct.colors;
      const parsedSizes = sizes !== undefined
        ? (typeof sizes === "string" ? JSON.parse(sizes) : sizes)
        : currentProduct.sizes;

      const newPriceNGN = priceNGN !== undefined ? Number(priceNGN) : (currentProduct.originalPriceNGN ?? currentProduct.priceNGN);
      const newPriceUSD = priceUSD !== undefined ? Number(priceUSD) : (currentProduct.originalPriceUSD ?? currentProduct.priceUSD);

      const nextDiscountNGN =
        discountPriceNGN !== undefined
          ? parseNullableNumber(discountPriceNGN)
          : parseNullableNumber(currentProduct.discountPriceNGN);
      const nextDiscountUSD =
        discountPriceUSD !== undefined
          ? parseNullableNumber(discountPriceUSD)
          : parseNullableNumber(currentProduct.discountPriceUSD);
      const nextDiscountStartsAt =
        discountStartsAt !== undefined
          ? parseNullableDate(discountStartsAt)
          : currentProduct.discountStartsAt || null;
      const nextDiscountEndsAt =
        discountEndsAt !== undefined
          ? parseNullableDate(discountEndsAt)
          : currentProduct.discountEndsAt || null;

      const updatedBase = {
        id,
        name: name !== undefined ? name.trim() : currentProduct.name,
        cat: cat !== undefined ? cat.trim() : currentProduct.cat,
        originalPriceNGN: newPriceNGN,
        originalPriceUSD: newPriceUSD,
        priceNGN: newPriceNGN,
        priceUSD: newPriceUSD,
        discountPriceNGN: nextDiscountNGN,
        discountPriceUSD: nextDiscountUSD,
        discountStartsAt: nextDiscountStartsAt,
        discountEndsAt: nextDiscountEndsAt,
        tag: tag !== undefined ? tag : currentProduct.tag,
        category: category !== undefined ? category : currentProduct.category,
        img: finalMainImg,
        pos: pos !== undefined ? pos : (currentProduct.pos || "center 20%"),
        desc: desc !== undefined ? desc : currentProduct.desc,
        images: gallery,
        colors: parsedColors || [],
        sizes: parsedSizes || [],
        active: active !== undefined ? (active === true || active === "true") : currentProduct.active,
        soldOut: soldOut !== undefined ? (soldOut === true || soldOut === "true") : Boolean(currentProduct.soldOut),
      };
      const updatedProduct = applyProductPricing(updatedBase);

      if (hasDbUrl && pool) {
        await pool.query(
          `UPDATE products
           SET name = $1, cat = $2, price_ngn = $3, price_usd = $4, tag = $5,
               category = $6, img = $7, pos = $8, description = $9,
               images = $10, colors = $11, sizes = $12, active = $13,
               sold_out = $14, discount_price_ngn = $15, discount_price_usd = $16,
               discount_starts_at = $17, discount_ends_at = $18,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $19`,
          [
            updatedBase.name,
            updatedBase.cat,
            updatedBase.originalPriceNGN,
            updatedBase.originalPriceUSD,
            updatedBase.tag,
            updatedBase.category,
            updatedBase.img,
            updatedBase.pos,
            updatedBase.desc,
            JSON.stringify(updatedBase.images),
            JSON.stringify(updatedBase.colors),
            JSON.stringify(updatedBase.sizes),
            updatedBase.active,
            updatedBase.soldOut,
            updatedBase.discountPriceNGN,
            updatedBase.discountPriceUSD,
            updatedBase.discountStartsAt,
            updatedBase.discountEndsAt,
            id,
          ]
        );
      } else {
        const idx = fallbackProducts.findIndex((p) => p.id === id);
        if (idx !== -1) {
          fallbackProducts[idx] = { ...fallbackProducts[idx], ...updatedBase };
        }
      }

      console.log(`✏️ Product updated: ${updatedProduct.name} (${id})`);
      res.json({ success: true, product: updatedProduct });
      triggerSheetBackup();
    } catch (err) {
      console.error("Error updating product:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// Shared helper to toggle a boolean column/property (active or sold_out)
async function toggleProductBooleanField(id, { dbColumn, propName }, res) {
  try {
    if (hasDbUrl && pool) {
      const check = await pool.query(`SELECT ${dbColumn} FROM products WHERE id = $1`, [id]);
      if (check.rowCount === 0) {
        return res.status(404).json({ success: false, error: "Product not found" });
      }
      const newVal = !Boolean(check.rows[0][dbColumn]);
      await pool.query(
        `UPDATE products SET ${dbColumn} = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
        [newVal, id]
      );
      res.json({ success: true, id, [propName]: newVal });
      triggerSheetBackup();
      return;
    }

    const item = fallbackProducts.find((p) => p.id === id);
    if (!item) return res.status(404).json({ success: false, error: "Product not found" });
    item[propName] = !Boolean(item[propName]);
    res.json({ success: true, id, [propName]: item[propName] });
    triggerSheetBackup();
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// POST /api/products/bulk-discount - Apply a scheduled % discount to all live drops, or clear all sales
router.post("/bulk-discount", async (req, res) => {
  try {
    const { action = "apply", percent, endsAt, startsAt } = req.body || {};

    if (action === "clear") {
      if (hasDbUrl && pool) {
        await pool.query(
          `UPDATE products
           SET discount_price_ngn = NULL,
               discount_price_usd = NULL,
               discount_starts_at = NULL,
               discount_ends_at = NULL,
               updated_at = CURRENT_TIMESTAMP`
        );
        const result = await pool.query("SELECT * FROM products ORDER BY created_at DESC");
        const products = result.rows.map(mapProductRow);
        res.json({ success: true, message: "All discounts cleared.", products });
        triggerSheetBackup();
        return;
      }

      fallbackProducts = fallbackProducts.map((p) => ({
        ...p,
        discountPriceNGN: null,
        discountPriceUSD: null,
        discountStartsAt: null,
        discountEndsAt: null,
      }));
      res.json({
        success: true,
        message: "All discounts cleared.",
        products: fallbackProducts.map((p) => applyProductPricing(p)),
      });
      triggerSheetBackup();
      return;
    }

    const pct = Number(percent);
    if (!Number.isFinite(pct) || pct <= 0 || pct >= 95) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid discount percentage between 1 and 94.",
      });
    }

    const parsedEnd = parseNullableDate(endsAt);
    if (!parsedEnd || new Date(parsedEnd).getTime() <= Date.now()) {
      return res.status(400).json({
        success: false,
        error: "Please choose a future end date/time for the sale.",
      });
    }
    const parsedStart = parseNullableDate(startsAt);

    if (hasDbUrl && pool) {
      await pool.query(
        `UPDATE products
         SET discount_price_ngn = GREATEST(100, ROUND((price_ngn * (1 - ($1 / 100.0))) / 100.0) * 100),
             discount_price_usd = GREATEST(1, ROUND(price_usd * (1 - ($1 / 100.0)))),
             discount_starts_at = $2,
             discount_ends_at = $3,
             updated_at = CURRENT_TIMESTAMP
         WHERE active = TRUE`,
        [pct, parsedStart, parsedEnd]
      );
      const result = await pool.query("SELECT * FROM products ORDER BY created_at DESC");
      const products = result.rows.map(mapProductRow);
      res.json({
        success: true,
        message: `Applied ${pct}% off until ${new Date(parsedEnd).toLocaleString()}.`,
        products,
      });
      triggerSheetBackup();
      return;
    }

    fallbackProducts = fallbackProducts.map((p) => {
      if (p.active === false) return p;
      const origNGN = Number(p.originalPriceNGN ?? p.priceNGN ?? 60000);
      const origUSD = Number(p.originalPriceUSD ?? p.priceUSD ?? 45);
      return {
        ...p,
        originalPriceNGN: origNGN,
        originalPriceUSD: origUSD,
        discountPriceNGN: Math.max(100, Math.round((origNGN * (1 - pct / 100)) / 100) * 100),
        discountPriceUSD: Math.max(1, Math.round(origUSD * (1 - pct / 100))),
        discountStartsAt: parsedStart,
        discountEndsAt: parsedEnd,
      };
    });
    res.json({
      success: true,
      message: `Applied ${pct}% off until ${new Date(parsedEnd).toLocaleString()}.`,
      products: fallbackProducts.map((p) => applyProductPricing(p)),
    });
    triggerSheetBackup();
  } catch (err) {
    console.error("Bulk discount error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/products/:id/discount - Apply or clear a scheduled discount on a single product
router.patch("/:id/discount", async (req, res) => {
  const { id } = req.params;
  const {
    discountPriceNGN,
    discountPriceUSD,
    discountStartsAt,
    discountEndsAt,
  } = req.body || {};

  try {
    const discNGN = parseNullableNumber(discountPriceNGN);
    const discUSD = parseNullableNumber(discountPriceUSD);
    const startIso = parseNullableDate(discountStartsAt);
    const endIso = parseNullableDate(discountEndsAt);

    if (hasDbUrl && pool) {
      const result = await pool.query(
        `UPDATE products
         SET discount_price_ngn = $1,
             discount_price_usd = $2,
             discount_starts_at = $3,
             discount_ends_at = $4,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $5
         RETURNING *`,
        [discNGN, discUSD, startIso, endIso, id]
      );
      if (result.rowCount === 0) {
        return res.status(404).json({ success: false, error: "Product not found" });
      }
      const product = mapProductRow(result.rows[0]);
      res.json({ success: true, product });
      triggerSheetBackup();
      return;
    }

    const idx = fallbackProducts.findIndex((p) => p.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Product not found" });
    }
    fallbackProducts[idx] = {
      ...fallbackProducts[idx],
      discountPriceNGN: discNGN,
      discountPriceUSD: discUSD,
      discountStartsAt: startIso,
      discountEndsAt: endIso,
    };
    const product = applyProductPricing(fallbackProducts[idx]);
    res.json({ success: true, product });
    triggerSheetBackup();
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/products/:id/toggle - Toggle active status
router.patch("/:id/toggle", (req, res) =>
  toggleProductBooleanField(req.params.id, { dbColumn: "active", propName: "active" }, res)
);

// PATCH /api/products/:id/sold-out - Toggle sold out status
router.patch("/:id/sold-out", (req, res) =>
  toggleProductBooleanField(req.params.id, { dbColumn: "sold_out", propName: "soldOut" }, res)
);

// DELETE /api/products/:id - Delete a drop
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    if (hasDbUrl && pool) {
      const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);
      if (result.rowCount === 0) {
        return res.status(404).json({ success: false, error: "Product not found" });
      }
      res.json({ success: true, message: `Product ${id} deleted` });
      triggerSheetBackup();
      return;
    }

    fallbackProducts = fallbackProducts.filter((p) => p.id !== id);
    res.json({ success: true, message: `Product ${id} deleted` });
    triggerSheetBackup();
    return;
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;

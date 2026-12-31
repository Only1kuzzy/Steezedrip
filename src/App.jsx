import React, { useEffect, useRef, useState, useCallback } from "react";
import HERO_IMG from "./assets/hero.webp";
import DETAIL_IMG from "./assets/detail.webp";
import VARSITY_IMG from "./assets/varsity.webp";
import NOT_AVERAGE_WORN_IMG from "./assets/not_average_worn.webp";
import STEEZE_BACK_DETAIL_IMG from "./assets/steeze_back_detail.webp";
import VARSITY_PATCH_DETAIL_IMG from "./assets/varsity_patch_detail.webp";
import AdminDashboard from "./AdminDashboard.jsx";
import LegalModal from "./LegalModal.jsx";
import BrandLogo from "./BrandLogo.jsx";

/* ------------------------------------------------------------------
   STEEZEDRIP — brand site, v2
   Real product photography + light/dark toggle (defaults to light).
   ------------------------------------------------------------------ */


const WHATSAPP_NUMBER = "2348110092995";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://steezedrip.onrender.com";
const waLink = (msg) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

const NAV_LINKS = [
  { label: "The Drop", href: "#collection" },
  { label: "Our Steeze", href: "#story" },
  { label: "Lookbook", href: "#lookbook" },
];

const STATS = [
  { k: "EST.", v: "2019" },
  { k: "ROUTE", v: "LAGOS → LDN → ATL" },
  { k: "PER DROP", v: "MAX 40 PIECES" },
  { k: "CHECKOUT", v: "DM ONLY" },
];

const SIZES = ["S", "M", "L", "XL"];

const FILTERS = [
  { key: "all", label: "Shop All" },
  { key: "latest", label: "Latest Collection" },
  { key: "bestseller", label: "Best Sellers" },
];

const ALL_COLORS = [
  { name: "White", hex: "#f5f2ea" },
  { name: "Black", hex: "#161513" },
  { name: "Red", hex: "#8a2b23" },
  { name: "Yellow", hex: "#d9b23c" },
];

const COLOR_HEX_MAP = {
  white: "#f5f2ea",
  black: "#161513",
  red: "#8a2b23",
  yellow: "#d9b23c",
  blue: "#2b4c7e",
  green: "#2d5a27",
  grey: "#808080",
  gray: "#808080",
  navy: "#0a192f",
  brown: "#5c4033",
  beige: "#d4c5b9",
  orange: "#d96b27",
  purple: "#582c6b",
  pink: "#d4758d",
  cream: "#f7f4ea",
  olive: "#556b2f",
};

const DEFAULT_COLLECTION = [
  {
    id: "not-average-tee",
    name: "Not Average Tee",
    cat: "Graphic Tee",
    priceNGN: 60000,
    priceUSD: 45,
    priceN: "₦60,000",
    priceD: "$45",
    tag: "BESTSELLER",
    category: "bestseller",
    img: DETAIL_IMG,
    pos: "center 20%",
    desc: "Boxy, heavyweight cotton tee with an embroidered red patch that says exactly what it means. Relaxed drop shoulders, ribbed collar, made to be lived in.",
    images: [
      { src: DETAIL_IMG, pos: "center 20%", label: "Front Detail" },
      { src: NOT_AVERAGE_WORN_IMG, pos: "center 12%", label: "Worn" },
    ],
    colors: ALL_COLORS,
    sizes: SIZES,
  },
  {
    id: "2-fly",
    name: "2 FLY",
    cat: "Shirt",
    priceNGN: 60000,
    priceUSD: 45,
    priceN: "₦60,000",
    priceD: "$45",
    tag: "NEW",
    category: "latest",
    img: "https://i.imgur.com/m3hnO9M.jpeg",
    pos: "center 20%",
    desc: "LOVE GOD AND HAVE MONEY. Premium heavyweight tee with signature statement graphic cut.",
    images: [
      { src: "https://i.imgur.com/m3hnO9M.jpeg", pos: "center 20%", label: "Front" },
      { src: "https://i.imgur.com/Y0yAOPh.jpeg", pos: "center 20%", label: "Back" },
    ],
    colors: [
      { name: "Black", hex: "#161513" },
      { name: "White", hex: "#f5f2ea" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    id: "god-s-plan",
    name: "GOD'S PLAN",
    cat: "Shirt",
    priceNGN: 60000,
    priceUSD: 45,
    priceN: "₦60,000",
    priceD: "$45",
    tag: "NEW",
    category: "latest",
    img: "https://i.imgur.com/YiEDcaS.jpeg",
    pos: "center 20%",
    desc: "I'M PART OF GOD'S PLAN. Heavyweight streetwear cut with front statement and back scripture typography.",
    images: [
      { src: "https://i.imgur.com/YiEDcaS.jpeg", pos: "center 20%", label: "Front" },
      { src: "https://i.imgur.com/HNY9ASh.jpeg", pos: "center 20%", label: "Back" },
    ],
    colors: [
      { name: "Black", hex: "#161513" },
      { name: "White", hex: "#f5f2ea" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    id: "no-rules",
    name: "NO RULES",
    cat: "Shirt",
    priceNGN: 60000,
    priceUSD: 45,
    priceN: "₦60,000",
    priceD: "$45",
    tag: "NEW",
    category: "latest",
    img: "https://i.imgur.com/CPXLwr1.jpeg",
    pos: "center 20%",
    desc: "NO RULES JUST STEEZE. Street-grade silhouette, bold monochrome graphic statement.",
    images: [
      { src: "https://i.imgur.com/CPXLwr1.jpeg", pos: "center 20%", label: "Front" },
      { src: "https://i.imgur.com/5f5I9SQ.jpeg", pos: "center 20%", label: "Back" },
    ],
    colors: [
      { name: "Black", hex: "#161513" },
      { name: "White", hex: "#f5f2ea" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
];

const COLLECTION = DEFAULT_COLLECTION;

const CATALOG_CACHE_KEY = "steezedrip_catalog_cache";

function getInitialCollection() {
  if (typeof window !== "undefined") {
    try {
      const cached = localStorage.getItem(CATALOG_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
          return parsed.products;
        }
      }
    } catch (e) {
      console.warn("Could not load catalog cache:", e);
    }
  }
  return DEFAULT_COLLECTION;
}

// Google Sheet published CSV URL (can also be supplied via VITE_SHEET_CSV_URL)
const SHEET_CSV_URL =
  import.meta.env.VITE_SHEET_CSV_URL ||
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQlEob4aogBcgKV9SMLFpckYkd9N8jKi3QIrwNOVlngIdqAdbax6GsM3JBg_yGARDiWU16YUuHuV8Lv/pub?gid=853100014&single=true&output=csv";

// Known Imgur album-to-image mappings for existing drops
const IMGUR_ALBUM_MAP = {
  "zlkNkNt": "https://i.imgur.com/m3hnO9M.jpeg",
  "yWVEfew": "https://i.imgur.com/Y0yAOPh.jpeg",
  "7XnCVXe": "https://i.imgur.com/YiEDcaS.jpeg",
  "L9S32iD": "https://i.imgur.com/HNY9ASh.jpeg",
  "hLrvHKo": "https://i.imgur.com/CPXLwr1.jpeg",
  "TFO9A6u": "https://i.imgur.com/5f5I9SQ.jpeg",
};

function normalizeImgUrl(url) {
  if (!url || typeof url !== "string") return "";
  let clean = url.trim();
  if (
    !clean ||
    clean.toUpperCase().includes("PASTE YOUR") ||
    clean.toUpperCase().includes("PASTE A SECOND") ||
    clean.toUpperCase().includes("IMGUR IMAGE LINK")
  ) {
    return "";
  }
  // Check known album IDs first
  const albumIdMatch = clean.match(/imgur\.com\/(?:a|gallery)\/([a-zA-Z0-9]+)/i);
  if (albumIdMatch && IMGUR_ALBUM_MAP[albumIdMatch[1]]) {
    return IMGUR_ALBUM_MAP[albumIdMatch[1]];
  }
  if (albumIdMatch) {
    return `https://i.imgur.com/${albumIdMatch[1]}.jpg`;
  }
  const imgurDirectMatch = clean.match(/imgur\.com\/([a-zA-Z0-9]+)(?:\.[a-zA-Z0-9]+)?$/i);
  if (imgurDirectMatch && !clean.includes("/a/") && !clean.includes("/gallery/")) {
    const id = imgurDirectMatch[1];
    return clean.includes(".") ? clean : `https://i.imgur.com/${id}.jpg`;
  }
  return clean;
}

function normalizeGoogleSheetUrl(url) {
  if (!url || typeof url !== "string") return "";
  let clean = url.trim();
  if (!clean) return "";
  if (clean.includes("docs.google.com/spreadsheets/d/")) {
    if (clean.includes("/pubhtml")) {
      return clean.replace("/pubhtml", "/pub?output=csv");
    }
    if (clean.includes("/pub?") && !clean.includes("output=csv")) {
      return clean + (clean.includes("?") ? "&" : "?") + "output=csv";
    }
    if (clean.includes("/edit") || clean.includes("/view")) {
      const idMatch = clean.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      const gidMatch = clean.match(/gid=([0-9]+)/);
      if (idMatch && idMatch[1]) {
        const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : "";
        return `https://docs.google.com/spreadsheets/d/${idMatch[1]}/export?format=csv${gidParam}`;
      }
    }
  }
  return clean;
}

function parseCSV(text) {
  const p = [];
  let row = [""];
  let inQuotes = false;
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    const next = text[i + 1];
    if (c === '"') {
      if (inQuotes && next === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "," && !inQuotes) {
      row.push("");
    } else if ((c === "\r" || c === "\n") && !inQuotes) {
      if (c === "\r" && next === "\n") i++;
      p.push(row);
      row = [""];
    } else {
      row[row.length - 1] += c;
    }
    i++;
  }
  if (row.length > 1 || row[0] !== "") {
    p.push(row);
  }
  return p;
}

function parseProductsCSV(csvText) {
  try {
    if (!csvText || typeof csvText !== "string") return [];
    const rows = parseCSV(csvText.trim());
    if (rows.length < 2) return [];

    const headers = rows[0].map((h) => h.trim().toLowerCase().replace(/[\s_-]+/g, ""));
    const getVal = (row, ...possibleKeys) => {
      for (const key of possibleKeys) {
        const cleanKey = key.toLowerCase().replace(/[\s_-]+/g, "");
        const idx = headers.indexOf(cleanKey);
        if (idx !== -1 && row[idx] !== undefined) {
          return row[idx].trim();
        }
      }
      return "";
    };

    const products = [];
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length === 0 || (row.length === 1 && !row[0])) continue;

      const activeVal = getVal(row, "active", "is_active", "status", "visible", "show", "published");
      if (activeVal && ["false", "0", "no", "inactive", "draft"].includes(activeVal.toLowerCase())) {
        continue;
      }

      const name = getVal(row, "name", "product_name", "title", "item");
      if (!name) continue;

      const lowerName = name.toLowerCase();
      // Skip Danfo Hoodie
      if (lowerName.includes("danfo hoodie")) {
        continue;
      }

      const isNotAverage = lowerName.includes("not average");

      const cat = getVal(row, "category", "cat", "type") || (isNotAverage ? "Graphic Tee" : "Apparel");
      const filterRaw = getVal(row, "filter", "collection", "tab", "category_filter").toLowerCase();
      const category = isNotAverage ? "bestseller" : (filterRaw === "latest" || filterRaw === "bestseller" ? filterRaw : "all");
      const tag = getVal(row, "badge", "tag", "label") || (isNotAverage ? "BESTSELLER" : "");

      const rawPriceNGN = getVal(row, "price_ngn", "price ngn", "pricengn", "ngn", "price_naira", "price");
      const rawPriceUSD = getVal(row, "price_usd", "price usd", "priceusd", "usd", "price_dollar");
      const parsedNGN = Number(rawPriceNGN.replace(/[^0-9.]/g, ""));
      const parsedUSD = Number(rawPriceUSD.replace(/[^0-9.]/g, ""));
      
      // Every product unified to ₦60,000 ($45 USD)
      let priceNGN = 60000;
      let priceUSD = 45;
      if (parsedNGN && parsedNGN > 0 && parsedNGN !== 55000 && parsedNGN !== 45000 && parsedNGN !== 52000 && parsedNGN !== 68000) {
        priceNGN = parsedNGN;
        priceUSD = parsedUSD > 0 ? parsedUSD : Math.round(priceNGN / 1333) || 45;
      } else {
        priceNGN = 60000;
        priceUSD = 45;
      }

      const desc =
        getVal(row, "description", "desc", "details") ||
        (isNotAverage
          ? "Boxy, heavyweight cotton tee with an embroidered red patch that says exactly what it means. Relaxed drop shoulders, ribbed collar, made to be lived in."
          : "");

      const rawColors = getVal(row, "colors", "color", "colour", "colours");
      let colors = ALL_COLORS;
      if (rawColors) {
        const parsedColors = rawColors
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
          .map((cName) => {
            const lower = cName.toLowerCase();
            const hex = COLOR_HEX_MAP[lower] || (cName.startsWith("#") ? cName : "#161513");
            return { name: cName, hex };
          });
        if (parsedColors.length > 0) colors = parsedColors;
      }

      const rawSizes = getVal(row, "sizes", "size");
      const sizes = rawSizes
        ? rawSizes
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : SIZES;

      const rawImg1 = getVal(row, "image_url", "imageurl", "image", "img", "photo", "image1", "image1_url");
      const label1 = getVal(row, "image_label", "imagelabel", "image1_label", "label1") || "Front";
      const rawImg2 = getVal(row, "image2_url", "image2url", "image2", "photo2");
      const label2 = getVal(row, "image2_label", "image2label", "label2") || "Back";
      const rawImg3 = getVal(row, "image3_url", "image3url", "image3", "photo3");
      const label3 = getVal(row, "image3_label", "image3label", "label3") || "Side Angle";
      const rawImg4 = getVal(row, "image4_url", "image4url", "image4", "photo4");
      const label4 = getVal(row, "image4_label", "image4label", "label4") || "Detail Shot";

      let img1 = normalizeImgUrl(rawImg1);
      let img2 = normalizeImgUrl(rawImg2);
      let img3 = normalizeImgUrl(rawImg3);
      let img4 = normalizeImgUrl(rawImg4);

      if (isNotAverage) {
        if (!img1) img1 = DETAIL_IMG;
        if (!img2) img2 = NOT_AVERAGE_WORN_IMG;
      }

      const mainImg = img1 || (isNotAverage ? DETAIL_IMG : HERO_IMG);
      const images = [];
      if (img1) images.push({ src: img1, pos: "center 20%", label: label1 });
      if (img2) images.push({ src: img2, pos: "center 20%", label: label2 });
      if (img3) images.push({ src: img3, pos: "center 20%", label: label3 });
      if (img4) images.push({ src: img4, pos: "center 20%", label: label4 });
      if (images.length === 0) images.push({ src: mainImg, pos: "center 20%", label: "Front" });

      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `item-${r}`;
      const soldOutVal = getVal(row, "sold_out", "soldout", "out_of_stock", "unavailable").toLowerCase();
      const soldOut = ["true", "1", "yes", "sold out", "soldout"].includes(soldOutVal);

      products.push({
        id: slug,
        name,
        cat,
        priceNGN,
        priceUSD,
        priceN: formatNGN(priceNGN),
        priceD: formatUSD(priceUSD),
        tag,
        category,
        img: mainImg,
        pos: "center 20%",
        desc,
        images,
        colors,
        sizes: sizes.length ? sizes : SIZES,
        soldOut,
      });
    }
    const hasNotAverage = products.some((p) => p.name.toLowerCase().includes("not average"));
    if (!hasNotAverage) {
      products.unshift(DEFAULT_COLLECTION[0]);
    }
    return products;
  } catch (e) {
    console.error("Error parsing products CSV:", e);
    return [];
  }
}

const formatNGN = (n) => `₦${n.toLocaleString("en-NG")}`;
const formatUSD = (n) => `$${n.toLocaleString("en-US")}`;

// Compute effective price on client so expired discounts revert immediately even if a tab stays open
function resolveProductPricing(item, nowMs = Date.now()) {
  const originalNGN = Number(item?.originalPriceNGN ?? item?.priceNGN ?? 60000);
  const originalUSD = Number(item?.originalPriceUSD ?? item?.priceUSD ?? 45);
  const discNGN =
    item?.discountPriceNGN !== undefined && item?.discountPriceNGN !== null && item?.discountPriceNGN !== ""
      ? Number(item.discountPriceNGN)
      : null;
  const discUSD =
    item?.discountPriceUSD !== undefined && item?.discountPriceUSD !== null && item?.discountPriceUSD !== ""
      ? Number(item.discountPriceUSD)
      : null;
  const startsAt = item?.discountStartsAt ? new Date(item.discountStartsAt).getTime() : null;
  const endsAt = item?.discountEndsAt ? new Date(item.discountEndsAt).getTime() : null;

  const hasValidDiscount =
    (Number.isFinite(discNGN) && discNGN > 0 && discNGN < originalNGN) ||
    (Number.isFinite(discUSD) && discUSD > 0 && discUSD < originalUSD);
  const started = !startsAt || Number.isNaN(startsAt) || nowMs >= startsAt;
  const notExpired = !endsAt || Number.isNaN(endsAt) || nowMs < endsAt;
  const isOnSale = Boolean(hasValidDiscount && started && notExpired);

  const priceNGN =
    isOnSale && Number.isFinite(discNGN) && discNGN > 0 && discNGN < originalNGN
      ? discNGN
      : originalNGN;
  const priceUSD =
    isOnSale && Number.isFinite(discUSD) && discUSD > 0 && discUSD < originalUSD
      ? discUSD
      : isOnSale && Number.isFinite(discNGN) && discNGN > 0 && originalNGN > 0
      ? Math.max(1, Math.round(originalUSD * (discNGN / originalNGN)))
      : originalUSD;

  const discountPercent =
    isOnSale && originalNGN > 0 && priceNGN < originalNGN
      ? Math.round(((originalNGN - priceNGN) / originalNGN) * 100)
      : isOnSale && originalUSD > 0 && priceUSD < originalUSD
      ? Math.round(((originalUSD - priceUSD) / originalUSD) * 100)
      : 0;

  return {
    priceNGN,
    priceUSD,
    originalNGN,
    originalUSD,
    isOnSale,
    discountPercent,
    endsAt: endsAt && !Number.isNaN(endsAt) ? endsAt : null,
  };
}

function formatSaleTimeLeft(endsAtMs, nowMs = Date.now()) {
  if (!endsAtMs || endsAtMs <= nowMs) return "";
  const diffMs = endsAtMs - nowMs;
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const mins = Math.floor((diffMs % (60 * 60 * 1000)) / (60 * 1000));
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${Math.max(1, mins)}m left`;
}

const LOOKBOOK = [
  { title: "2 FLY", note: "NEW DROP", img: "https://i.imgur.com/m3hnO9M.jpeg", pos: "center 20%", productId: "2-fly" },
  { title: "GOD'S PLAN", note: "NEW DROP", img: "https://i.imgur.com/YiEDcaS.jpeg", pos: "center 20%", productId: "god-s-plan" },
  { title: "NO RULES", note: "NEW DROP", img: "https://i.imgur.com/CPXLwr1.jpeg", pos: "center 20%", productId: "no-rules" },
  { title: "Not Average Tee", note: "BESTSELLER", img: DETAIL_IMG, pos: "center 20%", productId: "not-average-tee" },
  { title: "Steeze. Tee", note: "LATEST COLLECTION", img: HERO_IMG, pos: "center 15%", productId: "steeze-tee" },
  { title: "Steeze Varsity 09", note: "LIMITED DROP", img: VARSITY_IMG, pos: "center 12%", productId: "steeze-varsity-09" },
];



/* ---------- small helpers ---------- */

function Letters({ text }) {
  return <>{text}</>;
}

function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in-view");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useReveal();
  return (
    <Tag ref={ref} className={`reveal ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

function TiltCard({ children, className = "", strength = 8 }) {
  const ref = useRef(null);

  const onMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${px * strength}deg) rotateX(${-py * strength}deg) translateZ(4px)`;
      el.style.setProperty("--sx", `${(px + 0.5) * 100}%`);
      el.style.setProperty("--sy", `${(py + 0.5) * 100}%`);
    },
    [strength]
  );

  const onLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)";
  }, []);

  return (
    <div
      ref={ref}
      className={`tilt-card ${className}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </div>
  );
}

/* ---------- toast notification ---------- */

function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className={`sd-toast ${toast.type || "success"}`}>
      <div className="sd-toast-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        {toast.type === "error" ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        )}
      </div>
      <div className="sd-toast-body">
        <div className="sd-toast-msg">{toast.msg}</div>
      </div>
      {toast.actionLabel && (
        <button className="sd-toast-btn" onClick={toast.onAction}>
          {toast.actionLabel}
        </button>
      )}
      <button className="sd-toast-close" onClick={onClose} aria-label="Close">✕</button>
    </div>
  );
}

/* ---------- product card ---------- */

function ProductCard({ item, onSelect }) {
  const isSoldOut = Boolean(item.soldOut);
  const pricing = resolveProductPricing(item);
  return (
    <Reveal key={item.id || item.name}>
      <TiltCard>
        <div
          className={`product-card ${isSoldOut ? "is-sold-out" : ""}`}
          onClick={() => onSelect(item)}
          role="button"
          tabIndex={0}
        >
          <div className="swatch">
            {isSoldOut ? (
              <span className="card-tag sold-out-tag">SOLD OUT</span>
            ) : pricing.isOnSale ? (
              <span className="card-tag sale-tag">
                {pricing.discountPercent > 0 ? `-${pricing.discountPercent}% SALE` : "SALE"}
              </span>
            ) : (
              item.tag && <span className="card-tag">{item.tag}</span>
            )}
            <img src={item.img} alt={item.name} style={{ objectPosition: item.pos }} />
            <div className="swatch-view">
              <button
                className="quick-view-btn"
                onClick={(e) => { e.stopPropagation(); onSelect(item); }}
                aria-label={`${isSoldOut ? "View details" : "Quick view"} ${item.name}`}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                {isSoldOut ? "View Details" : "Quick View"}
              </button>
              <span className="quick-view-label">
                {isSoldOut ? "Currently Sold Out" : "Pick size & quantity"}
              </span>
            </div>
          </div>
          <span className="product-cat">{item.cat}</span>
          <h3 className="product-name">{item.name}</h3>
          <div className="price-row">
            <span className="primary">
              {formatNGN(pricing.priceNGN)}
              {pricing.isOnSale && !isSoldOut && (
                <span className="price-strike">{formatNGN(pricing.originalNGN)}</span>
              )}
            </span>
            <span className="secondary">
              {isSoldOut ? "SOLD OUT" : formatUSD(pricing.priceUSD)}
            </span>
          </div>
        </div>
      </TiltCard>
    </Reveal>
  );
}

/* ---------- product modal ---------- */

function ProductModal({ product, onClose, onAddToCart }) {
  const gallery =
    product.images && product.images.length
      ? product.images
      : [{ src: product.img || HERO_IMG, pos: product.pos || "center 20%", label: product.name || "Product" }];
  const [activeImg, setActiveImg] = useState(0);
  const availableSizes = product.sizes && product.sizes.length ? product.sizes : SIZES;
  const availableColors = product.colors && product.colors.length ? product.colors : ALL_COLORS;
  const [size, setSize] = useState(availableSizes[0] || "M");
  const [color, setColor] = useState(availableColors[0]?.name || "Standard");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const currentImg = gallery[activeImg] || gallery[0] || { src: HERO_IMG, pos: "center 20%", label: product.name };
  const pricing = resolveProductPricing(product);
  const saleCountdown = pricing.isOnSale ? formatSaleTimeLeft(pricing.endsAt) : "";

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleAdd = () => {
    onAddToCart(product, size, color, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="overlay-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pm-card">
        <button className="pm-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="pm-image">
          <img src={currentImg.src} alt={`${product.name} — ${currentImg.label || ""}`} style={{ objectPosition: currentImg.pos || "center 20%" }} />
          {product.soldOut ? (
            <span className="card-tag sold-out-tag">SOLD OUT</span>
          ) : pricing.isOnSale ? (
            <span className="card-tag sale-tag">
              {pricing.discountPercent > 0 ? `-${pricing.discountPercent}% SALE` : "SALE"}
            </span>
          ) : (
            product.tag && <span className="card-tag">{product.tag}</span>
          )}
          {gallery.length > 1 && (
            <div className="pm-thumbs">
              {gallery.map((g, i) => (
                <button
                  key={g.label || i}
                  className={`pm-thumb ${activeImg === i ? "active" : ""}`}
                  onClick={() => setActiveImg(i)}
                >
                  <img src={g.src} alt={g.label || `Photo ${i + 1}`} style={{ objectPosition: g.pos || "center 20%" }} />
                  <span>{g.label || `View ${i + 1}`}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="pm-details">
          <span className="product-cat">{product.cat}</span>
          <h3 className="pm-name">{product.name}</h3>
          <div className="price-row" style={{ marginTop: 4 }}>
            <span className="primary">
              {formatNGN(pricing.priceNGN)}
              {pricing.isOnSale && !product.soldOut && (
                <span className="price-strike">{formatNGN(pricing.originalNGN)}</span>
              )}
            </span>
            <span className="secondary">
              {formatUSD(pricing.priceUSD)}
              {pricing.isOnSale && saleCountdown ? ` · ${saleCountdown}` : ""}
            </span>
          </div>
          <p className="pm-desc">{product.desc}</p>

          <div className="pm-field">
            <span className="pm-label">Size</span>
            <div className="pm-options">
              {availableSizes.map((s) => (
                <button
                  key={s}
                  className={`pm-chip ${size === s ? "active" : ""}`}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="pm-field">
            <span className="pm-label">Color — {color}</span>
            <div className="pm-options">
              {availableColors.map((c) => (
                <button
                  key={c.name}
                  className={`pm-swatch ${color === c.name ? "active" : ""}`}
                  style={{ background: c.hex }}
                  onClick={() => setColor(c.name)}
                  aria-label={c.name}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div className="pm-field">
            <span className="pm-label">Quantity</span>
            <div className="qty-stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">+</button>
            </div>
          </div>

          <div className="pm-actions">
            <button
              className="btn btn-gold"
              onClick={handleAdd}
              disabled={Boolean(product.soldOut)}
            >
              {product.soldOut ? "Sold Out" : added ? "Added ✓" : "Add To Cart"}
            </button>
            <a
              className="btn btn-wa"
              href={waLink(
                product.soldOut
                  ? `Hi SteezeDrip, I saw ${product.name} is sold out — will there be a restock?`
                  : `Hi SteezeDrip, I'd like to enquire about the ${product.name} — size ${size}, ${color}.`
              )}
              target="_blank" rel="noopener noreferrer"
            >
              {product.soldOut ? "Ask About Restock On WhatsApp" : "Enquire On WhatsApp"}
            </a>
          </div>
          <p className="pm-note">
            {product.soldOut
              ? "This piece is currently sold out. Message us on WhatsApp to ask about upcoming drops."
              : "Orders are confirmed by DM — add to bag, then check out via Paystack, Crypto, or WhatsApp."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- cart drawer ---------- */

function CartDrawer({ cart, onClose, onUpdateQty, onRemove, onCheckout }) {
  const subtotalNGN = cart.reduce((s, i) => s + i.priceNGN * i.qty, 0);
  const subtotalUSD = cart.reduce((s, i) => s + i.priceUSD * i.qty, 0);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer">
        <div className="drawer-head">
          <h3>Your Bag {cart.length > 0 ? `(${cart.reduce((s, i) => s + i.qty, 0)})` : ""}</h3>
          <button className="pm-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {cart.length === 0 ? (
          <div className="drawer-empty">
            <p>Your bag is empty — add a piece from the drop.</p>
          </div>
        ) : (
          <div className="drawer-items">
            {cart.map((item) => (
              <div className="cart-line" key={item.id}>
                <div className="cart-thumb">
                  <img src={item.img} alt={item.name} style={{ objectPosition: item.pos }} />
                </div>
                <div className="cart-info">
                  <span className="cart-name">{item.name}</span>
                  <span className="cart-meta">{item.size} · {item.color}</span>
                  <div className="qty-stepper small">
                    <button onClick={() => onUpdateQty(item.id, -1)} aria-label="Decrease quantity">−</button>
                    <span>{item.qty}</span>
                    <button onClick={() => onUpdateQty(item.id, 1)} aria-label="Increase quantity">+</button>
                  </div>
                </div>
                <div className="cart-right">
                  <span className="cart-price">{formatNGN(item.priceNGN * item.qty)}</span>
                  <button className="cart-remove" onClick={() => onRemove(item.id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {cart.length > 0 && (
          <div className="drawer-foot">
            <div className="drawer-subtotal">
              <span>Subtotal</span>
              <span>{formatNGN(subtotalNGN)} <span className="secondary">({formatUSD(subtotalUSD)})</span></span>
            </div>
            <button className="btn btn-gold" style={{ width: "100%", justifyContent: "center" }} onClick={onCheckout}>
              Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- checkout modal ---------- */

function CheckoutModal({ cart, onClose, onBack, onClearCart }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("paystack"); // "paystack" | "crypto" | "whatsapp"
  const [cryptoCurrency, setCryptoCurrency] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [orderReceipt, setOrderReceipt] = useState(null);

  const subtotalNGN = cart.reduce((s, i) => s + i.priceNGN * i.qty, 0);
  const subtotalUSD = cart.reduce((s, i) => s + i.priceUSD * i.qty, 0);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const buildMessage = () => {
    const lines = cart.map(
      (i) => `• ${i.name} — ${i.size}, ${i.color} × ${i.qty} — ${formatNGN(i.priceNGN * i.qty)}`
    );
    return [
      "Hi SteezeDrip, I'd like to place an order:",
      "",
      ...lines,
      "",
      `Subtotal: ${formatNGN(subtotalNGN)} (${formatUSD(subtotalUSD)})`,
      "",
      `Name: ${name.trim() || "-"}`,
      `Email: ${email.trim() || "-"}`,
      `Phone: ${phone.trim() || "-"}`,
      `Delivery address: ${address.trim() || "-"}`,
    ].join("\n");
  };

  const validateOnlineCustomerFields = () => {
    if (!name.trim()) {
      setErrorMsg("Please enter your full name.");
      return false;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address for your order receipt.");
      return false;
    }
    if (!phone.trim()) {
      setErrorMsg("Please enter your phone or WhatsApp number.");
      return false;
    }
    return true;
  };

  const handlePaystackPayment = async () => {
    if (!validateOnlineCustomerFields()) return;

    setErrorMsg("");
    setIsProcessing(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/payments/initialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          cart,
          amountNGN: subtotalNGN,
          amountUSD: subtotalUSD,
          returnUrl: window.location.origin,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to initialize payment");
      }

      // If live Paystack authorization URL is returned, navigate to Paystack payment gateway
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
        return;
      }

      // If in Demo / Test mode without live keys:
      // Verify payment on backend to mark order as paid
      await fetch(`${BACKEND_URL}/api/payments/verify/${data.reference}`);

      setOrderReceipt({
        reference: data.reference,
        name: name.trim(),
        email: email.trim(),
        amountNGN: subtotalNGN,
        amountUSD: subtotalUSD,
        gateway: "paystack",
        items: [...cart],
        demoMode: Boolean(data.demoMode),
      });

      if (onClearCart) onClearCart();
    } catch (err) {
      console.error("Payment error:", err);
      setErrorMsg(err.message || "Could not connect to payment gateway.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCryptoPayment = async () => {
    if (!validateOnlineCustomerFields()) return;

    setErrorMsg("");
    setIsProcessing(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/payments/crypto/initialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          cart,
          amountNGN: subtotalNGN,
          amountUSD: subtotalUSD,
          payCurrency: cryptoCurrency || undefined,
          returnUrl: window.location.origin,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to initialize crypto checkout");
      }

      // Redirect customer to NOWPayments hosted invoice page
      if (data.invoice_url) {
        window.location.href = data.invoice_url;
        return;
      }

      // Demo mode when NOWPAYMENTS_API_KEY is not yet configured
      await fetch(`${BACKEND_URL}/api/payments/crypto/verify/${encodeURIComponent(data.reference)}`);

      setOrderReceipt({
        reference: data.reference,
        name: name.trim(),
        email: email.trim(),
        amountNGN: subtotalNGN,
        amountUSD: subtotalUSD,
        gateway: "nowpayments",
        items: [...cart],
        demoMode: Boolean(data.demoMode),
      });

      if (onClearCart) onClearCart();
    } catch (err) {
      console.error("Crypto payment error:", err);
      setErrorMsg(err.message || "Could not connect to NOWPayments gateway.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWhatsAppSend = (e) => {
    if (!name.trim()) {
      e.preventDefault();
      setErrorMsg("Please enter your name to proceed.");
      return;
    }
    if (!phone.trim()) {
      e.preventDefault();
      setErrorMsg("Please enter your phone or WhatsApp number.");
      return;
    }
    setErrorMsg("");
    onClose();
  };

  // Order Confirmed Screen
  if (orderReceipt) {
    return <OrderConfirmedModal receipt={orderReceipt} onClose={onClose} />;
  }

  return (
    <div className="overlay-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pm-card checkout">
        <button className="pm-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="pm-details" style={{ width: "100%" }}>
          <span className="eyebrow">Checkout</span>
          <h3 className="pm-name">Confirm Your Order</h3>

          <div className="checkout-summary">
            {cart.map((i) => (
              <div className="checkout-row" key={i.id}>
                <span>{i.name} — {i.size}, {i.color} × {i.qty}</span>
                <span>{formatNGN(i.priceNGN * i.qty)}</span>
              </div>
            ))}
            <div className="checkout-row total">
              <span>Total</span>
              <span>{formatNGN(subtotalNGN)} <span className="secondary">({formatUSD(subtotalUSD)})</span></span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="payment-method-toggle">
            <button
              type="button"
              className={`btn btn-sm ${paymentMethod === "paystack" ? "btn-primary" : "btn-outline"}`}
              onClick={() => {
                setPaymentMethod("paystack");
                if (errorMsg) setErrorMsg("");
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                <line x1="1" y1="10" x2="23" y2="10"></line>
              </svg>
              Card / Bank
            </button>
            <button
              type="button"
              className={`btn btn-sm ${paymentMethod === "crypto" ? "btn-primary" : "btn-outline"}`}
              onClick={() => {
                setPaymentMethod("crypto");
                if (errorMsg) setErrorMsg("");
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9"></circle>
                <path d="M9.5 8h4a2 2 0 0 1 0 4h-4m0-4v8m0-4h4.5a2 2 0 0 1 0 4H9.5"></path>
              </svg>
              Crypto (USDT/BTC)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${paymentMethod === "whatsapp" ? "btn-primary" : "btn-outline"}`}
              onClick={() => {
                setPaymentMethod("whatsapp");
                if (errorMsg) setErrorMsg("");
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              WhatsApp
            </button>
          </div>

          <div className="pm-field">
            <span className="pm-label">Your Details</span>
            <input
              className={`ck-input ${errorMsg && !name.trim() ? "has-error" : ""}`}
              placeholder="Full name *"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
            />
            {(paymentMethod === "paystack" || paymentMethod === "crypto") && (
              <input
                type="email"
                className={`ck-input ${errorMsg && (!email.trim() || !email.includes("@")) ? "has-error" : ""}`}
                placeholder={`Email address (for ${paymentMethod === "crypto" ? "NOWPayments" : "Paystack"} receipt) *`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
              />
            )}
            <input
              className={`ck-input ${errorMsg && !phone.trim() ? "has-error" : ""}`}
              placeholder="Phone / WhatsApp number *"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
            />
            <textarea
              className="ck-input"
              placeholder="Delivery address (Street, City, State)"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            {paymentMethod === "crypto" && (
              <select
                className="ck-input"
                value={cryptoCurrency}
                onChange={(e) => setCryptoCurrency(e.target.value)}
                aria-label="Preferred cryptocurrency"
              >
                <option value="">Choose coin at checkout (USDT, BTC, ETH, SOL, 300+)</option>
                <option value="usdttrc20">USDT (TRC-20 — Low Fee)</option>
                <option value="usdtbsc">USDT (BEP-20 / BSC)</option>
                <option value="usdterc20">USDT (ERC-20)</option>
                <option value="usdcsol">USDC (Solana)</option>
                <option value="btc">Bitcoin (BTC)</option>
                <option value="eth">Ethereum (ETH)</option>
                <option value="sol">Solana (SOL)</option>
                <option value="ltc">Litecoin (LTC)</option>
              </select>
            )}
            {errorMsg && (
              <p style={{ color: "#d9534f", fontSize: "13px", margin: "6px 0 0", fontWeight: "600" }}>
                {errorMsg}
              </p>
            )}
          </div>

          <div className="pm-actions">
            {paymentMethod === "paystack" ? (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center" }}
                disabled={isProcessing}
                onClick={handlePaystackPayment}
              >
                {isProcessing
                  ? "Connecting to Paystack..."
                  : `Pay ${formatNGN(subtotalNGN)} with Paystack →`}
              </button>
            ) : paymentMethod === "crypto" ? (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center" }}
                disabled={isProcessing}
                onClick={handleCryptoPayment}
              >
                {isProcessing
                  ? "Creating Crypto Invoice..."
                  : `Pay ${formatUSD(subtotalUSD)} with Crypto →`}
              </button>
            ) : (
              <a
                className="btn btn-wa"
                style={{ width: "100%", justifyContent: "center" }}
                href={waLink(buildMessage())}
                target="_blank" rel="noopener noreferrer"
                onClick={handleWhatsAppSend}
              >
                Send Order On WhatsApp
              </a>
            )}
            <button className="btn btn-outline" style={{ width: "100%", justifyContent: "center" }} onClick={onBack}>
              Back To Bag
            </button>
          </div>
          <p className="pm-note">
            {paymentMethod === "paystack"
              ? "Secured by Paystack: Supports Debit/Credit Cards, Bank Transfer, Apple Pay, and USSD."
              : paymentMethod === "crypto"
              ? "Powered by NOWPayments: Pay securely with USDT, USDC, BTC, ETH, SOL, and 300+ cryptocurrencies."
              : "Fill in your details above, then tap the button — your full order lands straight in our WhatsApp."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- order confirmed modal ---------- */

function OrderConfirmedModal({ receipt, onClose }) {
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const items = Array.isArray(receipt.items) ? receipt.items : [];
  const isCrypto = receipt.gateway === "nowpayments";
  const paymentLabel = isCrypto
    ? `Crypto${receipt.cryptoCurrency ? ` (${String(receipt.cryptoCurrency).toUpperCase()})` : " (NOWPayments)"}`
    : `Paystack${receipt.channel ? ` (${String(receipt.channel).toUpperCase()})` : ""}`;
  const formattedTotal = isCrypto && Number(receipt.amountUSD) > 0
    ? `${formatUSD(Number(receipt.amountUSD))}${Number(receipt.amountNGN) > 0 ? ` (${formatNGN(Number(receipt.amountNGN))})` : ""}`
    : formatNGN(Number(receipt.amountNGN) || 0);

  return (
    <div className="overlay-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pm-card checkout" style={{ maxWidth: "540px" }}>
        <button className="pm-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="pm-details" style={{ width: "100%", textAlign: "center", padding: "10px 0" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "var(--gold-glow)",
              border: "2px solid var(--gold)",
              color: "var(--gold)",
              margin: "0 auto 14px auto",
            }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <span className="eyebrow">Payment Verified</span>
          <h3 className="pm-name" style={{ margin: "8px 0 6px" }}>Order Confirmed!</h3>
          <p className="pm-note" style={{ margin: "0 auto 18px", maxWidth: "380px" }}>
            Thank you for shopping with SteezeDrip. Your payment has been confirmed and we are preparing your pieces.
          </p>

          <div className="checkout-summary" style={{ textAlign: "left", marginBottom: "20px" }}>
            <div className="checkout-row" style={{ alignItems: "center" }}>
              <span>Order Reference</span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <strong style={{ fontFamily: "monospace", color: "var(--gold)", fontSize: "13px" }}>
                  {receipt.reference}
                </strong>
                <button
                  type="button"
                  className="btn-copy"
                  onClick={() => {
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(receipt.reference);
                    }
                    setCopiedRef(true);
                    setTimeout(() => setCopiedRef(false), 2000);
                  }}
                  title="Copy reference code"
                  style={{
                    background: "var(--bg-soft)",
                    border: "1px solid var(--line)",
                    borderRadius: "4px",
                    padding: "4px 8px",
                    fontSize: "11px",
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    cursor: "pointer",
                    color: "var(--text)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  {copiedRef ? "COPIED" : "COPY"}
                </button>
              </div>
            </div>
            {(receipt.name || receipt.email) && (
              <div className="checkout-row">
                <span>Customer</span>
                <span>
                  {receipt.name || "Customer"}
                  {receipt.email ? ` (${receipt.email})` : ""}
                </span>
              </div>
            )}
            <div className="checkout-row">
              <span>Payment Method</span>
              <span style={{ fontWeight: 600, color: "var(--text)" }}>{paymentLabel}</span>
            </div>
            {items.length > 0 && (
              <div style={{ borderTop: "1px dashed var(--line)", paddingTop: "8px", marginTop: "4px", display: "flex", flexDirection: "column", gap: "6px" }}>
                {items.map((item, idx) => (
                  <div className="checkout-row" key={item.id || `${item.name}-${idx}`}>
                    <span>
                      {item.qty || 1}× {item.name}
                      {item.size ? ` — ${item.size}` : ""}
                      {item.color ? `, ${item.color}` : ""}
                    </span>
                    <span>{formatNGN((Number(item.priceNGN) || 0) * (Number(item.qty) || 1))}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="checkout-row total">
              <span>Total Paid</span>
              <span>{formattedTotal}</span>
            </div>
          </div>

          {receipt.demoMode && (
            <p className="admin-hint" style={{ color: "var(--gold)", marginBottom: "16px", fontSize: "12px" }}>
              {isCrypto
                ? "✓ Recorded in database in Test Mode. Add NOWPAYMENTS_API_KEY in server/.env to accept live crypto payments."
                : "✓ Recorded in database in Test Mode. Add Paystack Live Keys to take real payments."}
            </p>
          )}

          <div className="pm-actions">
            <a
              className="btn btn-wa"
              style={{ width: "100%", justifyContent: "center" }}
              href={waLink(`Hi SteezeDrip, my order ${receipt.reference} (${formattedTotal}) is confirmed — please keep me updated on delivery!`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Track Order On WhatsApp →
            </a>
            <button className="btn btn-outline" style={{ width: "100%", justifyContent: "center" }} onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- search modal ---------- */

function SearchModal({ isOpen, onClose, collection, onSelectProduct }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && onClose();
    if (isOpen) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();
  const results = q
    ? collection.filter(
        (p) =>
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.cat && p.cat.toLowerCase().includes(q)) ||
          (p.desc && p.desc.toLowerCase().includes(q)) ||
          (p.tag && p.tag.toLowerCase().includes(q))
      )
    : collection.slice(0, 6);

  return (
    <div className="overlay-scrim" style={{ zIndex: 190 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="eyebrow">Search The Steeze Archive</span>
          <button className="pm-close" style={{ position: "static" }} onClick={onClose} aria-label="Close search">✕</button>
        </div>
        <div className="search-input-wrap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Type drop name, category, or fabric..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="search-clear-btn" onClick={() => setQuery("")}>✕</button>
          )}
        </div>

        <div className="search-results-list">
          <div style={{ fontSize: "11px", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-dim)", marginBottom: "4px" }}>
            {query ? `Found ${results.length} results` : "Trending Drops"}
          </div>
          {results.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 10px", color: "var(--text-dim)", fontSize: "14px" }}>
              No pieces match your search.
            </div>
          ) : (
            results.map((item) => (
              <div
                key={item.id || item.name}
                className="search-result-item"
                onClick={() => {
                  onSelectProduct(item);
                  onClose();
                }}
              >
                <img src={item.img} alt={item.name} className="search-result-thumb" />
                <div className="search-result-details">
                  <h4 className="search-result-title">{item.name}</h4>
                  <span style={{ fontSize: "12px", color: "var(--text-dim)" }}>{item.cat} · {item.tag || "Drop 04"}</span>
                </div>
                <span className="search-result-price">{item.priceN || (item.priceNGN ? formatNGN(item.priceNGN) : "₦60,000")}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- main ---------- */

export default function App() {
  const [collection, setCollection] = useState(getInitialCollection);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("steezedrip_theme") || "light";
    }
    return "light";
  });
  const [cookieConsent, setCookieConsent] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("steezedrip_cookie_consent") === "true";
    }
    return false;
  });
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [orderBanner, setOrderBanner] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  const showToast = (toastObj) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast(toastObj);
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 3800);
  };
  const [currentPath, setCurrentPath] = useState(
    typeof window !== "undefined" ? window.location.pathname : "/"
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, "", path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (is404) {
      navigateTo("/");
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        window.history.pushState({}, "", "/");
      }
    }
  };

  const handleNavClick = (e, href) => {
    setMenuOpen(false);
    if (is404) {
      e.preventDefault();
      navigateTo("/");
      setTimeout(() => {
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } else if (href && href.startsWith("#")) {
      e.preventDefault();
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const [adminOpen, setAdminOpen] = useState(() => {
    return (
      window.location.hash.includes("steeze-hq") ||
      window.location.pathname.includes("steeze-hq")
    );
  });
  const [legalTab, setLegalTab] = useState(null);

  useEffect(() => {
    const handleHash = () => {
      if (
        window.location.hash.includes("steeze-hq") ||
        window.location.pathname.includes("steeze-hq")
      ) {
        setAdminOpen(true);
      }
    };
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("popstate", handleHash);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("popstate", handleHash);
    };
  }, []);

  const handleCloseAdmin = () => {
    setAdminOpen(false);
    if (
      window.location.hash.includes("steeze-hq") ||
      window.location.pathname.includes("steeze-hq")
    ) {
      window.history.replaceState({}, "", "/");
    }
  };

  const is404 =
    currentPath !== "/" &&
    currentPath !== "/index.html" &&
    currentPath !== "" &&
    !currentPath.includes("steeze-hq");

  // Dynamic Page Titles based on view & cart state
  useEffect(() => {
    if (adminOpen) {
      document.title = "Admin Command Center — SteezeDrip";
    } else if (is404) {
      document.title = "404 — Lost In The Cut | SteezeDrip";
    } else if (selectedProduct) {
      document.title = `${selectedProduct.name} (₦60,000) — SteezeDrip`;
    } else if (checkoutOpen) {
      document.title = "Checkout — SteezeDrip";
    } else if (cartOpen) {
      document.title = `Your Bag (${cart.reduce((s, i) => s + i.qty, 0)}) — SteezeDrip`;
    } else {
      document.title = "SteezeDrip — Lagos-Rooted, World-Bound | Drop 04";
    }
  }, [adminOpen, is404, selectedProduct, checkoutOpen, cartOpen, cart]);

  useEffect(() => {
    let isMounted = true;
    // 1. First attempt to load live catalog from PostgreSQL backend
    fetch(`${BACKEND_URL}/api/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Backend offline or error");
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        if (data.success && data.products && data.products.length > 0) {
          const mapped = data.products.map((p) => ({
            ...p,
            priceN: p.priceN || formatNGN(p.priceNGN || 60000),
            priceD: p.priceD || formatUSD(p.priceUSD || 45),
          }));
          setCollection(mapped);
          setLoadingProducts(false);
          try {
            localStorage.setItem(
              CATALOG_CACHE_KEY,
              JSON.stringify({ timestamp: Date.now(), products: mapped })
            );
          } catch (e) {}
          return;
        }
        throw new Error("No products from backend, falling back to sheet");
      })
      .catch(() => {
        // 2. Fallback to Google Sheet CSV
        const targetUrl = normalizeGoogleSheetUrl(SHEET_CSV_URL);
        if (!targetUrl) {
          if (isMounted) setLoadingProducts(false);
          return;
        }
        fetch(targetUrl)
          .then((res) => {
            if (!res.ok) throw new Error(`Failed to fetch products: HTTP ${res.status}`);
            return res.text();
          })
          .then((csvText) => {
            if (!isMounted) return;
            const parsed = parseProductsCSV(csvText);
            if (parsed && parsed.length > 0) {
              setCollection(parsed);
              try {
                localStorage.setItem(
                  CATALOG_CACHE_KEY,
                  JSON.stringify({ timestamp: Date.now(), products: parsed })
                );
              } catch (e) {}
            }
          })
          .catch((err) => {
            console.warn("Could not load products from Google Sheet, using fallback:", err);
          })
          .finally(() => {
            if (isMounted) setLoadingProducts(false);
          });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderStatus = params.get("order");
    const paystackRef = params.get("reference") || params.get("trxref");
    const orderRef = params.get("ref") || paystackRef;
    const npId = params.get("NP_id");

    if (!orderStatus && !paystackRef) return;

    window.history.replaceState({}, "", window.location.pathname);

    // Handle Paystack redirect back (?order=paystack&trxref=...&reference=...)
    if ((orderStatus === "paystack" || (!orderStatus && paystackRef)) && paystackRef) {
      setOrderBanner({
        status: "pending",
        ref: paystackRef,
        detail: "Confirming your Paystack payment...",
      });

      fetch(`${BACKEND_URL}/api/payments/verify/${encodeURIComponent(paystackRef)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.verified) {
            setOrderBanner({ status: "success", ref: paystackRef });
            setConfirmedOrder(
              data.order || {
                reference: paystackRef,
                gateway: "paystack",
                channel: data.channel || null,
                amountNGN: 0,
                amountUSD: 0,
                items: [],
              }
            );
            setCart([]);
          } else if (data.status === "abandoned") {
            setOrderBanner({ status: "cancelled", ref: paystackRef });
          } else {
            setOrderBanner({ status: "failed", ref: paystackRef });
          }
        })
        .catch(() => {
          setOrderBanner({
            status: "pending",
            ref: paystackRef,
            detail: "We could not verify immediately — check back or contact us on WhatsApp with your reference.",
          });
        });
      return;
    }

    if (orderStatus === "crypto" && orderRef) {
      setOrderBanner({
        status: "pending",
        ref: orderRef,
        detail: "Verifying your crypto transaction...",
      });

      const query = npId ? `?paymentId=${encodeURIComponent(npId)}` : "";
      fetch(`${BACKEND_URL}/api/payments/crypto/verify/${encodeURIComponent(orderRef)}${query}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.verified) {
            setOrderBanner({ status: "success", ref: orderRef });
            setConfirmedOrder(
              data.order || {
                reference: orderRef,
                gateway: "nowpayments",
                cryptoCurrency: data.payCurrency || null,
                amountNGN: 0,
                amountUSD: 0,
                items: [],
              }
            );
            setCart([]);
          } else if (data.pendingConfirmation) {
            setOrderBanner({
              status: "pending",
              ref: orderRef,
              detail: `Crypto payment detected (${String(data.status || "confirming").toUpperCase()}) — awaiting blockchain confirmation.`,
            });
          } else {
            setOrderBanner({ status: "failed", ref: orderRef });
          }
        })
        .catch(() => {
          setOrderBanner({
            status: "pending",
            ref: orderRef,
            detail: "Crypto order received — awaiting confirmation from NOWPayments.",
          });
        });
      return;
    }

    setOrderBanner({ status: orderStatus, ref: orderRef });
    if (orderStatus === "success") setCart([]);
  }, []);
  const heroRef = useRef(null);
  const frontCardRef = useRef(null);
  const midCardRef = useRef(null);
  const backCardRef = useRef(null);

  const openProduct = (idOrProduct) => {
    const product =
      typeof idOrProduct === "string"
        ? (collection.find((p) => p.id === idOrProduct) || DEFAULT_COLLECTION.find((p) => p.id === idOrProduct) || collection[0])
        : idOrProduct;
    if (product) setSelectedProduct(product);
  };

  const addToCart = (product, size, color, qty) => {
    if (product?.soldOut) {
      showToast({
        type: "error",
        msg: `${product.name} is currently sold out.`,
      });
      return;
    }
    const pricing = resolveProductPricing(product);
    setCart((prev) => {
      const id = `${product.id}__${size}__${color}`;
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) =>
          i.id === id
            ? { ...i, qty: i.qty + qty, priceNGN: pricing.priceNGN, priceUSD: pricing.priceUSD }
            : i
        );
      }
      return [
        ...prev,
        {
          id,
          productId: product.id,
          name: product.name,
          size,
          color,
          qty,
          priceNGN: pricing.priceNGN,
          priceUSD: pricing.priceUSD,
          img: product.img,
          pos: product.pos,
        },
      ];
    });
    showToast({
      type: "success",
      msg: `Added ${qty}× ${product.name} (${size}) to your bag!`,
      actionLabel: "View Bag",
      onAction: () => {
        setToast(null);
        setSelectedProduct(null);
        setCartOpen(true);
      },
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const onHeroMove = useCallback((e) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--px", px.toFixed(3));
    el.style.setProperty("--py", py.toFixed(3));

    const front = frontCardRef.current;
    const mid = midCardRef.current;
    const back = backCardRef.current;
    if (front) front.style.transform = `rotate(-3deg) perspective(1000px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateZ(30px)`;
    if (mid) mid.style.transform = `rotate(-7deg) translate(${px * 14}px, ${py * 14}px)`;
    if (back) back.style.transform = `rotate(8deg) translate(${-px * 18}px, ${-py * 18}px)`;
  }, []);

  const onHeroLeave = useCallback(() => {
    const front = frontCardRef.current;
    const mid = midCardRef.current;
    const back = backCardRef.current;
    if (front) front.style.transform = "rotate(-3deg) perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)";
    if (mid) mid.style.transform = "rotate(-7deg) translate(0px,0px)";
    if (back) back.style.transform = "rotate(8deg) translate(0px,0px)";
  }, []);

  useEffect(() => {
    const anyOverlayOpen = menuOpen || selectedProduct || cartOpen || checkoutOpen;
    document.body.style.overflow = anyOverlayOpen ? "hidden" : "";
  }, [menuOpen, selectedProduct, cartOpen, checkoutOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 350);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        localStorage.setItem("steezedrip_theme", next);
      }
      return next;
    });
  };

  const handleCopy = async (text, type = "phone") => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      if (type === "phone") {
        setCopiedPhone(true);
        setTimeout(() => setCopiedPhone(false), 2000);
      }
      showToast({ type: "success", msg: "Copied to clipboard" });
    } catch {
      showToast({ type: "error", msg: "Failed to copy to clipboard" });
    }
  };

  return (
    <div className="sd-root" data-theme={theme}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;700;800;900&family=Cormorant+Garamond:ital,wght@0,400;1,400;1,500&family=Work+Sans:wght@400;500;600;700&display=swap');

        @font-face {
          font-family: 'Algerian';
          src: local('Algerian'), url('/fonts/Algerian.ttf') format('truetype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        .sd-root[data-theme="light"]{
          /* Brand Theme Tokens: Deep Burgundy & Dark Oxblood Streetwear Aesthetic */
          --primary: #6E141A;             /* Deep Burgundy */
          --primary-hover: #4A0A0E;       /* Dark Oxblood */
          --accent: #6E141A;
          --accent-hover: #4A0A0E;
          --accent-glow: rgba(110, 20, 26, 0.16);

          /* Surfaces & Backgrounds */
          --bg: #F7F5F0;                  /* Subtle warm off-white / light section */
          --bg-soft: #F7F5F0;             /* Subtle drawer & section background */
          --panel: #FFFFFF;               /* Content panels & cards */
          --product-card-bg: #FFFFFF;     /* Pure white for seamless isolated photo blending */

          /* Header & Footer */
          --announcement-bg: #0D0D0D;     /* Deep black announcement bar */
          --announcement-text: #FFFFFF;
          --footer-bg: #0D0D0D;           /* Deep black footer */
          --footer-text: #F7F5F0;
          --footer-dim: #999999;

          /* Typography & Lines */
          --text: #17140f;
          --text-dim: #6b6558;
          --line: rgba(23,20,15,0.12);
          --nav-fade: rgba(247,245,240,0.95), rgba(247,245,240,0);
          --shadow: 0 18px 40px rgba(110,20,26,0.08);

          /* Backward-compatible aliases for existing elements */
          --gold: var(--primary);
          --gold-soft: var(--primary-hover);
          --gold-glow: var(--accent-glow);
          --rust: var(--primary);
        }
        .sd-root[data-theme="dark"]{
          /* Brand Theme Tokens (Dark Mode) */
          --primary: #8E1F27;             /* Vibrant burgundy for readability on dark */
          --primary-hover: #6E141A;       /* Deep burgundy */
          --accent: #8E1F27;
          --accent-hover: #6E141A;
          --accent-glow: rgba(142, 31, 39, 0.25);

          /* Surfaces & Backgrounds */
          --bg: #0D0D0D;                  /* Deep dark */
          --bg-soft: #161616;             /* Subtle drawer & dark section */
          --panel: #1A1A1A;
          --product-card-bg: #FFFFFF;     /* Kept pure white as requested for isolated mockups */

          /* Header & Footer */
          --announcement-bg: #0D0D0D;
          --announcement-text: #FFFFFF;
          --footer-bg: #0D0D0D;
          --footer-text: #F7F5F0;
          --footer-dim: #999999;

          /* Typography & Lines */
          --text: #ece6d8;
          --text-dim: #b0a894;
          --line: rgba(255,255,255,0.12);
          --nav-fade: rgba(13,13,13,0.95), rgba(13,13,13,0);
          --shadow: 0 18px 40px rgba(0,0,0,0.50);

          /* Backward-compatible aliases */
          --gold: var(--primary);
          --gold-soft: var(--primary-hover);
          --gold-glow: var(--accent-glow);
          --rust: var(--primary);
        }

        *{box-sizing:border-box;}
        html,body{
          margin:0;padding:0;
          width:100%; max-width:100%;
          overflow-x:hidden;
          -webkit-overflow-scrolling:touch;
        }

        .sd-root{
          background:var(--bg);
          color:var(--text);
          font-family:'Work Sans', sans-serif;
          min-height:100vh;
          width:100%; max-width:100%;
          overflow-x:hidden;
          position:relative;
          transition:background 0.4s ease, color 0.4s ease;
        }

        .sd-root button{font-family:inherit;}
        a{color:inherit; text-decoration:none;}

        .display{
          font-family:'Algerian', 'Big Shoulders Display', serif;
          text-transform:uppercase;
          letter-spacing:0.02em;
        }
        .serif-italic{
          font-family:'Cormorant Garamond', serif;
          font-style:italic;
          font-weight:400;
        }
        .eyebrow{
          font-family:'Work Sans', sans-serif;
          font-size:12px;
          letter-spacing:0.28em;
          text-transform:uppercase;
          color:var(--gold);
          font-weight:600;
        }

        /* ---------- reveal on scroll ---------- */
        .reveal{
          opacity:0;
          transform:translateY(28px);
          transition:opacity 0.9s ease, transform 0.9s ease;
        }
        .reveal.in-view{opacity:1; transform:translateY(0);}

        /* ---------- top announcement bar ---------- */
        .top-announcement-bar{
          position:fixed; top:0; left:0; right:0; height:34px; z-index:70;
          background:var(--announcement-bg, #0D0D0D);
          color:var(--announcement-text, #FFFFFF);
          display:flex; align-items:center; justify-content:center;
          padding:0 clamp(14px, 4vw, 32px);
          font-family:'Work Sans', sans-serif;
          font-size:10.5px; font-weight:700; letter-spacing:0.18em;
          text-transform:uppercase;
          border-bottom:1px solid rgba(255,255,255,0.08);
          user-select:none;
        }
        .announcement-inner{
          display:flex; align-items:center; justify-content:center; gap:12px;
          white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        }
        .announcement-badge{
          color:var(--primary); font-weight:800; letter-spacing:0.2em;
        }
        .announcement-dot{
          color:rgba(255,255,255,0.3); font-size:8px;
        }

        /* ---------- nav ---------- */
        .nav{
          position:fixed; top:34px; left:0; right:0; z-index:60;
          display:flex; align-items:center; justify-content:space-between;
          padding:clamp(12px, 2.6vw, 18px) clamp(16px, 5vw, 64px);
          width:100%; max-width:100%;
          background:linear-gradient(to bottom, var(--nav-fade));
          backdrop-filter:blur(6px);
          -webkit-backdrop-filter:blur(6px);
          transition:top 0.25s ease;
        }
        .wordmark{
          color:var(--gold);
          cursor:pointer;
          display:inline-flex;
          align-items:center;
          user-select:none;
          transition:opacity 0.2s ease, transform 0.2s ease, color 0.4s ease;
          border:none;
          background:none;
          padding:4px 0;
          text-decoration:none;
        }
        .wordmark:hover{opacity:0.88; transform:scale(1.02); color:var(--primary-hover);}
        .wordmark:active{transform:scale(0.98);}
        .brand-logo{
          display:inline-block;
          height:clamp(22px, 3.8vw, 28px);
          width:auto;
          color:var(--gold);
          transition:color 0.4s ease;
          vertical-align:middle;
        }
        .wordmark-logo{
          display:inline-block;
          height:clamp(22px, 3.8vw, 28px);
          width:calc(clamp(22px, 3.8vw, 28px) * 5.68);
          background-color:var(--gold);
          -webkit-mask:url('/logo-mask.png') no-repeat center / contain;
          mask:url('/logo-mask.png') no-repeat center / contain;
          flex-shrink:0;
          vertical-align:middle;
          transition:background-color 0.4s ease;
        }
        @supports not (mask: url('')) {
          .wordmark-logo{
            background:url('/logo-gold.png') no-repeat center / contain;
          }
        }
        .nav-links{
          display:flex; gap:28px; align-items:center;
        }
        .nav-links a{
          font-size:12px; letter-spacing:0.18em; text-transform:uppercase;
          font-weight:600; color:var(--text-dim);
          position:relative; padding-bottom:4px;
        }
        .nav-links a:hover{color:var(--primary);}
        .nav-links a::after{
          content:''; position:absolute; left:0; bottom:0; height:1px; width:0;
          background:var(--primary); transition:width 0.3s ease;
        }
        .nav-links a:hover::after{width:100%;}
        .nav-cta{
          border:1px solid var(--primary); color:var(--primary) !important;
          padding:9px 18px; border-radius:2px; font-weight:700;
          background:transparent;
          transition:all 0.25s ease;
        }
        .nav-cta:hover{background:var(--primary-hover); border-color:var(--primary-hover); color:#ffffff !important;}

        /* theme toggle */
        .theme-toggle{
          display:flex; align-items:center; gap:8px;
          border:1px solid var(--line); border-radius:20px; padding:4px;
          background:var(--panel); cursor:pointer;
        }
        .theme-toggle .track{
          position:relative; width:44px; height:22px; border-radius:20px;
          background:var(--bg-soft); border:1px solid var(--line);
        }
        .theme-toggle .knob{
          position:absolute; top:1px; left:1px; width:18px; height:18px; border-radius:50%;
          background:var(--gold); transition:transform 0.3s ease;
          display:flex; align-items:center; justify-content:center; font-size:10px;
        }
        .sd-root[data-theme="dark"] .theme-toggle .knob{transform:translateX(20px);}
        .theme-toggle .icons{display:flex; gap:6px; font-size:11px; letter-spacing:0.1em; color:var(--text-dim); padding:0 6px;}

        .burger{display:none; flex-direction:column; gap:5px; background:none; border:none; cursor:pointer; z-index:70; padding:6px;}
        .nav-right-mobile{display:none; align-items:center; gap:14px;}

        .order-banner{
          position:fixed; top:34px; left:0; right:0; z-index:110;
          display:flex; align-items:center; justify-content:center; gap:16px;
          padding:14px 20px; font-size:13px; font-weight:600; text-align:center;
          color:#fff; box-shadow:var(--shadow);
        }
        .order-banner.success{background:#1f7a3d;}
        .order-banner.pending{background:#7d5814;}
        .order-banner.failed{background:#6E141A;}
        .order-banner.cancelled{background:#333333;}
        .order-banner button{background:none; border:none; color:#fff; cursor:pointer; font-size:14px; opacity:0.8;}
        .order-banner button:hover{opacity:1;}
        .burger span{width:26px; height:2px; background:var(--text); display:block;}

        .mobile-panel{
          position:fixed; inset:0; top:34px; background:var(--bg); z-index:65;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          gap:26px; transform:translateY(-100%); transition:transform 0.45s ease;
          padding:20px; width:100%; max-width:100%; box-sizing:border-box;
        }
        .mobile-panel.open{transform:translateY(0);}
        .mobile-panel a{font-family:'Big Shoulders Display'; font-size:32px; text-transform:uppercase; letter-spacing:0.03em; color:var(--text);}

        /* ---------- hero ---------- */
        .hero{
          position:relative; min-height:100vh; display:flex; align-items:center;
          padding:120px clamp(20px,6vw,80px) 60px;
          overflow:hidden;
        }
        .hero-bg{
          position:absolute; inset:-10%; z-index:0; pointer-events:none;
          background:
            radial-gradient(600px 400px at calc(20% + var(--px,0)*40px) calc(30% + var(--py,0)*40px), var(--gold-glow), transparent 60%),
            var(--bg);
          transition:background 0.2s ease-out;
        }
        .hero-grid{
          position:relative; z-index:2; max-width:1280px; margin:0 auto; width:100%;
          display:grid; grid-template-columns:1.1fr 0.9fr; gap:56px; align-items:center;
        }
        .eyebrow-row{display:flex; align-items:center; gap:14px; margin-bottom:18px;}
        .eyebrow-row .rule{width:40px; height:1px; background:var(--gold);}

        .drip-heading{
          display:flex; flex-wrap:wrap;
          font-family:'Algerian', 'Big Shoulders Display', serif;
          font-size:clamp(44px, 7.5vw, 104px);
          line-height:0.95; font-weight:normal; margin:0; color:var(--text);
          letter-spacing:0.04em;
        }
        .drip-heading .letter{position:relative; display:inline-block;}

        .tagline{
          font-size:clamp(18px,2.4vw,26px); margin:20px 0 30px; max-width:520px; color:var(--text-dim);
        }
        .tagline em{color:var(--gold-soft); font-style:italic;}

        .hero-ctas{display:flex; flex-wrap:wrap; gap:16px;}
        .btn{
          display:inline-flex; align-items:center; gap:10px;
          padding:15px 28px; font-size:13px; font-weight:700;
          letter-spacing:0.14em; text-transform:uppercase;
          border-radius:2px; cursor:pointer; border:1px solid transparent;
          transition:transform 0.25s ease, background 0.25s ease, border-color 0.25s ease, color .25s ease;
        }
        .btn:hover{transform:translateY(-2px);}
        .btn-gold, .btn-primary{background:var(--primary); color:#ffffff; border-color:var(--primary);}
        .btn-gold:hover, .btn-primary:hover{background:var(--primary-hover); border-color:var(--primary-hover); color:#ffffff;}
        .btn-sm{padding:9px 14px; font-size:11px; letter-spacing:0.1em;}
        .btn-lg{padding:15px 28px; font-size:13px;}
        .payment-method-toggle{
          display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; margin:16px 0 20px;
        }
        .payment-method-toggle .btn{
          justify-content:center; padding:10px 8px; white-space:nowrap; gap:5px;
        }
        @media (max-width: 480px){
          .payment-method-toggle{grid-template-columns:1fr;}
        }
        .btn-outline{border-color:var(--line); color:var(--text);}
        .btn-outline:hover{border-color:var(--primary); color:var(--primary);}
        .btn-wa{border-color:#3fae5c; color:#2f8a49;}
        .sd-root[data-theme="dark"] .btn-wa{color:#8fe0a4;}
        .btn-wa:hover{background:#1f3b26; color:#c9f2d1 !important; border-color:#1f3b26;}

        /* hero photo */
        .hero-photo-wrap{
          position:relative; perspective:1400px;
          width:100%; max-width:440px; aspect-ratio: 1 / 1.18; margin:0 auto;
        }
        .stack-card{
          position:absolute; border-radius:6px; overflow:hidden; box-shadow:var(--shadow);
          border:1px solid var(--line); transition:transform 0.2s ease-out;
          background:var(--bg-soft);
        }
        .stack-card img{width:100%; height:100%; object-fit:cover; display:block;}
        .stack-card.back{ top:0; right:0; width:56%; height:46%; transform:rotate(8deg); z-index:1; }
        .stack-card.mid{ bottom:0; left:0; width:52%; height:44%; transform:rotate(-7deg); z-index:2; }
        .stack-card.front{ top:13%; left:11%; width:78%; height:80%; transform:rotate(-3deg); z-index:3; }
        .stack-card .card-cap{
          position:absolute; left:0; right:0; bottom:0; padding:9px 12px;
          background:linear-gradient(to top, rgba(0,0,0,0.65), transparent);
          font-size:10px; letter-spacing:0.14em; text-transform:uppercase; color:#f0e9d8;
        }
        .hero-tag{
          position:absolute; right:-14px; bottom:2%; z-index:4;
          width:88px; height:88px; perspective:800px;
        }
        .hero-tag-inner{
          width:100%; height:100%; position:relative; transform-style:preserve-3d;
          animation:spin3d 13s linear infinite;
        }
        @keyframes spin3d{ from{transform:rotateY(0deg) rotateX(10deg);} to{transform:rotateY(360deg) rotateX(10deg);} }
        .face{
          position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
          border:1px solid var(--gold); border-radius:4px;
          background:var(--panel);
          font-family:'Big Shoulders Display'; font-weight:800; font-size:15px; color:var(--gold-soft);
          letter-spacing:0.04em; box-shadow:var(--shadow);
          text-align:center; line-height:1.2;
        }
        .face.front{transform:translateZ(48px);}
        .face.back{transform:rotateY(180deg) translateZ(48px);}
        .face.right{transform:rotateY(90deg) translateZ(48px);}
        .face.left{transform:rotateY(-90deg) translateZ(48px);}

        .scroll-cue{
          position:absolute; bottom:20px; left:clamp(20px,6vw,80px);
          font-size:11px; letter-spacing:0.24em; color:var(--text-dim);
          display:flex; align-items:center; gap:10px; z-index:2;
        }
        .scroll-cue .stick{width:34px; height:1px; background:linear-gradient(90deg, var(--gold), transparent); animation:pulse-stick 2.2s ease-in-out infinite;}
        @keyframes pulse-stick{0%,100%{opacity:0.3;}50%{opacity:1;}}

        /* ---------- section shell ---------- */
        section.block{padding:min(12vw,110px) clamp(20px,6vw,80px);}
        .section-head{max-width:720px; margin-bottom:56px;}
        .section-title{font-family:'Algerian', 'Big Shoulders Display', serif; font-size:clamp(30px,4.5vw,52px); font-weight:normal; margin:12px 0 0; line-height:1.1; color:var(--text); letter-spacing:0.02em;}

        .filter-tabs{display:flex; gap:10px; flex-wrap:wrap; margin-bottom:36px;}
        .filter-tab{
          border:1px solid var(--line); background:var(--panel); color:var(--text-dim);
          padding:10px 18px; border-radius:30px; font-size:12px; font-weight:600;
          letter-spacing:0.08em; text-transform:uppercase; cursor:pointer; transition:all 0.2s ease;
        }
        .filter-tab.active{background:var(--primary); border-color:var(--primary); color:#ffffff;}
        .filter-tab:not(.active):hover{border-color:var(--primary); color:var(--primary);}

        /* ---------- story ---------- */
        .story-grid{
          display:grid; grid-template-columns:1.3fr 0.9fr; gap:64px; align-items:start;
        }
        .story-quote{
          font-family:'Cormorant Garamond', serif; font-style:italic;
          font-size:clamp(22px,2.8vw,32px); line-height:1.4; color:var(--text);
        }
        .story-quote span{color:var(--primary);}
        .story-copy{margin-top:26px; color:var(--text-dim); font-size:16px; line-height:1.8; max-width:560px;}
        .stat-list{display:flex; flex-direction:column; gap:0; border-top:1px solid var(--line);}
        .stat-row{
          display:flex; justify-content:space-between; padding:20px 0; border-bottom:1px solid var(--line);
        }
        .stat-row .k{font-size:11px; letter-spacing:0.2em; color:var(--text-dim);}
        .stat-row .v{font-family:'Big Shoulders Display'; font-weight:700; font-size:16px; letter-spacing:0.03em; color:var(--primary); text-align:right;}

        /* ---------- collection ---------- */
        .collection-grid{
          display:grid; grid-template-columns:repeat(auto-fit, minmax(270px,1fr)); gap:26px;
        }
        .tilt-card{
          transition:transform 0.15s ease-out; transform-style:preserve-3d;
        }
        .product-card{
          border:1px solid var(--line); background:var(--product-card-bg, #FFFFFF);
          padding:16px; border-radius:4px; height:100%;
          display:flex; flex-direction:column; gap:14px;
          box-shadow:var(--shadow);
          color:#17140f;
        }
        .swatch{
          height:320px; border-radius:3px; position:relative; overflow:hidden;
          background:#FFFFFF;
        }
        .swatch img{width:100%; height:100%; object-fit:contain; display:block; transition:transform 0.5s ease; background:#FFFFFF;}
        .product-card:hover .swatch img{transform:scale(1.04);}
        .swatch::after{
          content:''; position:absolute; inset:0;
          background:radial-gradient(220px 160px at var(--sx,50%) var(--sy,50%), rgba(255,255,255,0.06), transparent 60%);
          pointer-events:none;
        }
        .card-tag{
          position:absolute; top:12px; left:12px; font-size:10px; letter-spacing:0.16em;
          background:var(--primary); color:#ffffff; padding:5px 9px; border:1px solid var(--primary-hover);
          z-index:2; font-weight:700; border-radius:2px;
        }
        .card-tag.sold-out-tag{
          background:#0D0D0D; color:#FFFFFF; border-color:var(--primary);
          letter-spacing:0.18em;
        }
        .card-tag.sale-tag{
          background:#6E141A; color:#FFFFFF; border-color:#4A0A0E;
          letter-spacing:0.14em;
        }
        .price-strike{
          font-family:'Work Sans', sans-serif;
          font-size:13px;
          font-weight:500;
          color:#8a8275;
          text-decoration:line-through;
          margin-left:8px;
        }
        .product-card.is-sold-out .swatch img{
          opacity:0.68;
          filter:grayscale(20%);
        }
        .product-card.is-sold-out .price-row .secondary{
          color:var(--primary); font-weight:700; letter-spacing:0.1em; font-size:11px;
        }
        .product-cat{font-size:11px; letter-spacing:0.18em; text-transform:uppercase; color:#6b6558;}
        .product-name{font-family:'Big Shoulders Display'; font-size:25px; font-weight:700; margin:2px 0 0; color:#17140f;}
        .price-row{display:flex; justify-content:space-between; align-items:baseline; margin-top:auto; padding-top:4px;}
        .price-row .primary{font-family:'Big Shoulders Display', sans-serif; font-size:22px; font-weight:800; color:var(--primary); letter-spacing:0.02em;}
        .price-row .secondary{color:#6b6558; font-size:13px; font-weight:600;}
        .product-card{cursor:pointer;}
        .swatch-view{
          position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px;
          background:rgba(0,0,0,0.52); opacity:0; transition:opacity 0.28s ease;
          pointer-events:none;
        }
        .product-card:hover .swatch-view{opacity:1; pointer-events:auto;}
        .quick-view-btn{
          display:inline-flex; align-items:center; gap:8px;
          padding:11px 22px; font-size:12px; font-weight:700; letter-spacing:0.14em;
          text-transform:uppercase; border-radius:2px; cursor:pointer;
          background:var(--primary); color:#ffffff; border:none;
          box-shadow:0 4px 18px rgba(0,0,0,0.4);
          transition:transform 0.18s ease, background 0.18s ease;
        }
        .quick-view-btn:hover{transform:scale(1.05); background:var(--primary-hover);}
        .quick-view-label{font-size:11px; letter-spacing:0.18em; color:rgba(255,255,255,0.75); text-transform:uppercase;}
        .look-frame{cursor:pointer;}

        /* ---------- cart button ---------- */
        .cart-btn{
          position:relative; background:none; border:none; cursor:pointer; color:var(--text);
          display:flex; align-items:center; justify-content:center; padding:4px;
        }
        .cart-badge{
          position:absolute; top:-6px; right:-8px; background:var(--primary); color:#ffffff;
          font-size:10px; font-weight:700; border-radius:50%; width:17px; height:17px;
          display:flex; align-items:center; justify-content:center;
        }
        .nav-right-mobile .cart-btn{color:var(--text);}

        /* ---------- overlays: product modal / cart drawer / checkout ---------- */
        .overlay-scrim{
          position:fixed; inset:0; z-index:120; background:rgba(10,9,7,0.55);
          display:flex; align-items:center; justify-content:center; padding:20px;
          backdrop-filter:blur(2px);
        }
        .pm-close{
          position:absolute; top:14px; right:14px; z-index:2; background:var(--panel);
          border:1px solid var(--line); border-radius:50%; width:34px; height:34px;
          color:var(--text); cursor:pointer; font-size:14px;
        }
        .pm-card{
          position:relative; background:var(--panel); border-radius:6px; box-shadow:var(--shadow);
          max-width:860px; width:100%; max-height:90vh; overflow-y:auto;
          display:flex; gap:0;
        }
        .pm-card.checkout{max-width:520px;}
        .pm-image{position:relative; flex:0 0 46%; min-height:320px; background:var(--bg-soft);}
        .pm-image img{width:100%; height:100%; object-fit:cover; display:block; position:absolute; inset:0;}
        .pm-thumbs{
          position:absolute; left:12px; bottom:12px; z-index:2; display:flex; gap:8px;
        }
        .pm-thumb{
          width:52px; height:64px; border-radius:3px; overflow:hidden; position:relative;
          border:2px solid rgba(255,255,255,0.5); cursor:pointer; padding:0; background:none;
        }
        .pm-thumb.active{border-color:var(--gold);}
        .pm-thumb img{width:100%; height:100%; object-fit:cover; display:block; position:static;}
        .pm-thumb span{
          position:absolute; left:0; right:0; bottom:0; font-size:8px; letter-spacing:0.04em;
          background:rgba(0,0,0,0.55); color:#fff; padding:2px 3px; text-align:center;
        }
        .pm-details{flex:1; padding:32px; display:flex; flex-direction:column; gap:4px;}
        .pm-name{font-family:'Big Shoulders Display'; font-size:32px; font-weight:800; margin:2px 0 0; color:var(--text);}
        .pm-desc{color:var(--text-dim); font-size:14.5px; line-height:1.7; margin:14px 0 6px; max-width:480px;}
        .pm-field{margin-top:16px; display:flex; flex-direction:column; gap:8px;}
        .pm-label{font-size:11px; letter-spacing:0.16em; text-transform:uppercase; color:var(--text-dim); font-weight:600;}
        .pm-options{display:flex; gap:8px; flex-wrap:wrap;}
        .pm-chip{
          border:1px solid var(--line); background:var(--bg); color:var(--text);
          padding:8px 14px; font-size:12px; font-weight:600; border-radius:2px; cursor:pointer;
        }
        .pm-chip.active{border-color:var(--gold); background:var(--gold); color:var(--bg);}
        .pm-swatch{
          width:26px; height:26px; border-radius:50%; border:2px solid var(--line); cursor:pointer;
        }
        .pm-swatch.active{border-color:var(--gold); box-shadow:0 0 0 2px var(--gold-glow);}
        .qty-stepper{
          display:inline-flex; align-items:center; gap:0; border:1px solid var(--line); border-radius:2px; width:fit-content;
        }
        .qty-stepper button{
          background:none; border:none; width:34px; height:34px; font-size:16px; cursor:pointer; color:var(--text);
        }
        .qty-stepper span{width:30px; text-align:center; font-weight:600; font-size:14px;}
        .qty-stepper.small button{width:26px; height:26px; font-size:13px;}
        .qty-stepper.small span{width:22px; font-size:12px;}
        .pm-actions{display:flex; flex-direction:column; gap:10px; margin-top:20px;}
        .pm-actions .btn{width:100%; justify-content:center;}
        .pm-note{font-size:12px; color:var(--text-dim); margin-top:12px;}
        .pm-error{font-size:13px; color:var(--rust); margin-top:14px; margin-bottom:0;}
        .pm-actions .btn:disabled{opacity:0.55; cursor:not-allowed; transform:none;}

        /* ---------- cart drawer ---------- */
        .drawer{
          position:fixed; top:0; right:0; bottom:0; width:min(420px, 100vw);
          background:var(--bg-soft); box-shadow:var(--shadow); display:flex; flex-direction:column;
          padding:24px; z-index:125;
        }
        .drawer-head{display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;}
        .drawer-head h3{font-family:'Big Shoulders Display'; font-size:22px; margin:0; color:var(--text);}
        .drawer-empty{flex:1; display:flex; align-items:center; justify-content:center; color:var(--text-dim); text-align:center; padding:40px 20px;}
        .drawer-items{flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:16px; margin-top:14px;}
        .cart-line{display:flex; gap:12px; border-bottom:1px solid var(--line); padding-bottom:14px;}
        .cart-thumb{width:64px; height:74px; border-radius:3px; overflow:hidden; flex:0 0 auto; background:var(--bg-soft);}
        .cart-thumb img{width:100%; height:100%; object-fit:cover; display:block;}
        .cart-info{flex:1; display:flex; flex-direction:column; gap:6px;}
        .cart-name{font-weight:700; font-size:14px; color:var(--text);}
        .cart-meta{font-size:12px; color:var(--text-dim); letter-spacing:0.04em;}
        .cart-right{display:flex; flex-direction:column; align-items:flex-end; justify-content:space-between;}
        .cart-price{font-weight:700; color:var(--gold-soft); font-size:13px;}
        .cart-remove{background:none; border:none; color:var(--text-dim); font-size:11px; text-decoration:underline; cursor:pointer; padding:0;}
        .drawer-foot{border-top:1px solid var(--line); padding-top:16px; margin-top:12px; display:flex; flex-direction:column; gap:14px;}
        .drawer-subtotal{display:flex; justify-content:space-between; font-weight:700; color:var(--text); font-size:15px;}
        .drawer-subtotal .secondary{color:var(--text-dim); font-weight:500; font-size:13px;}

        /* ---------- checkout ---------- */
        .checkout-summary{border-top:1px solid var(--line); border-bottom:1px solid var(--line); padding:14px 0; margin-top:10px; display:flex; flex-direction:column; gap:8px;}
        .checkout-row{display:flex; justify-content:space-between; font-size:13px; color:var(--text-dim);}
        .checkout-row.total{font-weight:700; color:var(--text); font-size:15px; padding-top:8px; border-top:1px dashed var(--line);}
        .checkout-row .secondary{color:var(--text-dim); font-weight:500;}
        .ck-input{
          width:100%; padding:11px 12px; border:1px solid var(--line); border-radius:2px;
          background:var(--bg); color:var(--text); font-family:inherit; font-size:13px; margin-bottom:8px;
        }
        .pay-option{display:flex; align-items:center; gap:8px; font-size:13px; color:var(--text); cursor:pointer;}
        .bank-details{
          border:1px solid var(--line); border-radius:3px; padding:12px 14px; margin-top:6px;
          background:var(--bg-soft); font-size:13px; display:flex; flex-direction:column; gap:6px;
        }
        .bank-details > div{display:flex; justify-content:space-between; color:var(--text);}
        .bank-details p{margin:4px 0 0; color:var(--text-dim); font-size:12px;}

        @media (max-width: 720px){
          .pm-card{flex-direction:column; max-height:92vh;}
          .pm-image{flex:0 0 260px;}
        }


        .lookbook-scroll{
          display:flex; gap:20px; overflow-x:auto; padding-bottom:18px; scroll-snap-type:x mandatory;
        }
        .lookbook-scroll::-webkit-scrollbar{height:6px;}
        .lookbook-scroll::-webkit-scrollbar-thumb{background:var(--line);}
        .look-frame{
          flex:0 0 300px; height:400px; border-radius:3px; position:relative;
          scroll-snap-align:start; overflow:hidden; border:1px solid var(--line);
          transform:perspective(900px) rotateY(0deg);
          transition:transform 0.5s ease; box-shadow:var(--shadow);
        }
        .look-frame:hover{transform:perspective(900px) rotateY(-5deg) scale(1.015);}
        .look-frame img{width:100%; height:100%; object-fit:cover; display:block;}
        .look-frame .info{
          position:absolute; left:0; right:0; bottom:0; padding:16px;
          background:linear-gradient(to top, rgba(0,0,0,0.72), transparent);
        }
        .look-frame .info .title{font-family:'Big Shoulders Display'; font-size:19px; text-transform:uppercase; color:#f4efe4;}
        .look-frame .info .note{font-size:11px; letter-spacing:0.18em; color:#e8cf94;}

        /* ---------- contact ---------- */
        .contact-wrap{
          border:1px solid var(--line); background:var(--panel);
          padding:clamp(30px,6vw,70px); border-radius:5px;
          display:flex; flex-wrap:wrap; gap:40px; justify-content:space-between; align-items:center;
          box-shadow:var(--shadow);
        }
        .contact-left{max-width:560px;}
        .contact-number{
          font-family:'Big Shoulders Display'; font-size:clamp(24px,3.6vw,36px); letter-spacing:0.02em; color:var(--gold-soft); margin:14px 0;
        }
        .contact-note{color:var(--text-dim); font-size:14px; margin-top:10px;}

        /* ---------- footer ---------- */
        footer{
          background:var(--footer-bg, #0D0D0D); color:var(--footer-text, #F7F5F0);
          border-top:1px solid rgba(255,255,255,0.08); padding:50px clamp(20px,6vw,80px) 34px;
          display:flex; flex-wrap:wrap; justify-content:space-between; gap:30px;
        }
        .footer-tag{color:var(--footer-dim, #999999); font-size:14px; max-width:320px; margin-top:10px;}
        .footer-links{display:flex; gap:28px; flex-wrap:wrap;}
        .footer-links a{font-size:12px; letter-spacing:0.16em; text-transform:uppercase; color:var(--footer-dim, #999999);}
        .footer-links a:hover{color:var(--primary);}
        .footer-bottom{width:100%; margin-top:34px; padding-top:20px; border-top:1px solid rgba(255,255,255,0.08);
          display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px;
          font-size:11px; letter-spacing:0.08em; color:var(--footer-dim, #999999);
        }
        footer .wordmark{color:#FFFFFF;}
        footer .wordmark:hover{color:var(--primary);}

        /* ---------- floating whatsapp ---------- */
        .wa-fab{
          position:fixed; right:22px; bottom:22px; z-index:80;
          display:flex; align-items:center; gap:10px;
          background:#1f7a3d; color:#eafff0; border-radius:40px;
          padding:14px; box-shadow:0 8px 24px rgba(0,0,0,0.35);
          border:1px solid rgba(255,255,255,0.15);
        }
        .wa-fab .ring{
          position:absolute; inset:0; border-radius:40px; border:2px solid #3fae5c;
          animation:ring-pulse 2.4s ease-out infinite;
        }
        @keyframes ring-pulse{
          0%{transform:scale(1); opacity:0.7;}
          100%{transform:scale(1.5); opacity:0;}
        }
        .wa-fab .label{font-size:12px; font-weight:700; letter-spacing:0.06em; padding-right:6px; display:none;}

        @media (prefers-reduced-motion: reduce){
          .hero-tag-inner, .wa-fab .ring, .scroll-cue .stick{
            animation:none !important;
          }
          .reveal{transition:none; opacity:1; transform:none;}
        }

        /* ---------- responsive ---------- */
        @media (min-width: 900px){
          .wa-fab .label{display:inline;}
        }
        @media (max-width: 980px){
          .hero-grid{grid-template-columns:1fr; gap:36px;}
          .hero-photo-wrap{order:-1; max-width:min(380px, 90vw); margin:0 auto;}
          .hero{padding-top:100px; padding-bottom:40px;}
        }
        @media (max-width: 899px){
          .nav-links{display:none;}
          .nav-right-mobile{display:flex;}
          .burger{display:flex;}
          .story-grid{grid-template-columns:1fr; gap:36px;}
        }
        @media (max-width: 560px){
          .contact-wrap{flex-direction:column; align-items:stretch;}
          .hero-tag{display:none;}
          .hero-ctas{flex-direction:column; width:100%;}
          .hero-ctas .btn{width:100%; justify-content:center;}
          .notfound-actions{flex-direction:column; width:100%;}
          .notfound-actions .btn{width:100%; justify-content:center;}
          .footer-links{flex-direction:column; gap:16px;}
        }

        /* ---------- 404 NOT FOUND PAGE ---------- */
        .notfound-container{
          position:relative;
          z-index:2;
          max-width:1240px;
          margin:0 auto;
          padding:0 clamp(20px, 5vw, 60px);
        }
        .notfound-hero{
          min-height:64vh;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          text-align:center;
          padding:140px 20px 50px;
        }
        .notfound-code{
          font-family:'Big Shoulders Display', sans-serif;
          font-size:clamp(100px, 20vw, 210px);
          font-weight:900;
          line-height:0.85;
          letter-spacing:0.04em;
          color:var(--text);
          margin:14px 0 6px;
          text-shadow:0 12px 48px var(--gold-glow);
          user-select:none;
        }
        .notfound-code span{
          color:var(--gold);
          display:inline-block;
          animation:pulse-stick 2.5s ease-in-out infinite;
        }
        .notfound-title{
          font-family:'Big Shoulders Display', sans-serif;
          font-size:clamp(32px, 5.5vw, 64px);
          font-weight:800;
          letter-spacing:0.08em;
          text-transform:uppercase;
          margin:10px 0 16px;
          color:var(--text);
        }
        .notfound-desc{
          max-width:540px;
          font-size:clamp(15px, 1.8vw, 18px);
          color:var(--text-dim);
          line-height:1.65;
          margin:0 auto 36px;
        }
        .notfound-actions{
          display:flex;
          flex-wrap:wrap;
          gap:14px;
          justify-content:center;
          align-items:center;
        }
        /* ---------- TOAST ALERTS ---------- */
        .sd-toast{
          position:fixed;
          top:clamp(16px, 4vw, 26px);
          left:50%;
          transform:translateX(-50%);
          z-index:150;
          display:flex;
          align-items:center;
          gap:12px;
          padding:12px 18px;
          border-radius:4px;
          box-shadow:0 12px 32px rgba(0,0,0,0.35);
          font-size:13px;
          font-weight:600;
          animation:toastSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          max-width:min(480px, 92vw);
          backdrop-filter:blur(8px);
          -webkit-backdrop-filter:blur(8px);
        }
        @keyframes toastSlideIn{
          from{ opacity:0; transform:translate(-50%, -20px); }
          to{ opacity:1; transform:translate(-50%, 0); }
        }
        .sd-toast.success{
          background:var(--panel);
          color:var(--text);
          border:1px solid var(--gold);
        }
        .sd-toast.error{
          background:#8a2b23;
          color:#fff;
          border:1px solid rgba(255,255,255,0.2);
        }
        .sd-toast-icon{
          font-size:15px;
          color:var(--gold);
        }
        .sd-toast.error .sd-toast-icon{ color:#fff; }
        .sd-toast-msg{ flex:1; line-height:1.4; }
        .sd-toast-btn{
          background:var(--gold);
          color:var(--bg);
          border:none;
          padding:6px 12px;
          border-radius:2px;
          font-size:11px;
          font-weight:700;
          text-transform:uppercase;
          letter-spacing:0.08em;
          cursor:pointer;
          margin-left:4px;
        }
        .sd-toast-btn:hover{ opacity:0.9; }
        .sd-toast-close{
          background:none;
          border:none;
          color:var(--text-dim);
          cursor:pointer;
          font-size:14px;
          padding:2px 4px;
          line-height:1;
        }
        .sd-toast.error .sd-toast-close{ color:#fff; }
        .ck-input.has-error{
          border-color:#d9534f !important;
          background:rgba(217,83,79,0.06) !important;
        }

        /* ---------- ADMIN DASHBOARD & COMMAND CENTER ---------- */
        .admin-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          z-index: 200;
          overflow-y: auto;
          padding: clamp(16px, 3vw, 40px) clamp(12px, 3vw, 32px);
          display: flex;
          justify-content: center;
          align-items: flex-start;
          animation: adminFadeIn 0.3s ease;
        }
        @keyframes adminFadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .admin-container {
          background: var(--bg);
          color: var(--text);
          width: 100%;
          max-width: 1120px;
          border-radius: 8px;
          border: 1px solid var(--line);
          box-shadow: 0 24px 64px rgba(0,0,0,0.5);
          overflow: hidden;
          margin-bottom: 40px;
        }
        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 28px;
          border-bottom: 1px solid var(--line);
          background: var(--panel);
        }
        .admin-eyebrow {
          font-size: 11px;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: var(--gold);
          font-weight: 700;
          display: block;
        }
        .admin-brand h2 {
          font-family: 'Big Shoulders Display', sans-serif;
          font-size: clamp(20px, 3vw, 26px);
          letter-spacing: 0.04em;
          margin: 4px 0 0;
        }
        .admin-header-actions {
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .admin-auth-card {
          padding: 80px 24px;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .admin-auth-inner {
          max-width: 420px;
          width: 100%;
          text-align: center;
          background: var(--panel);
          padding: 36px 28px;
          border-radius: 8px;
          border: 1px solid var(--line);
        }
        .auth-lock-icon {
          font-size: 44px;
          display: block;
          margin-bottom: 14px;
        }
        .admin-auth-inner h3 {
          font-family: 'Big Shoulders Display', sans-serif;
          font-size: 24px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin: 0 0 8px;
        }
        .admin-auth-inner p {
          color: var(--text-dim);
          font-size: 13px;
          line-height: 1.5;
          margin-bottom: 24px;
        }
        .admin-auth-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .admin-nav-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 12px 28px;
          border-bottom: 1px solid var(--line);
          background: var(--bg-soft);
        }
        .admin-tab {
          background: none;
          border: 1px solid transparent;
          color: var(--text-dim);
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.04em;
          padding: 8px 18px;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .admin-tab:hover {
          color: var(--text);
        }
        .admin-tab.active {
          background: var(--panel);
          color: var(--gold);
          border-color: var(--line);
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .admin-main {
          padding: 24px clamp(16px, 3vw, 28px);
        }
        .admin-grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 28px;
          align-items: flex-start;
        }
        @media(max-width: 860px) {
          .admin-grid { grid-template-columns: 1fr; }
        }
        .admin-card {
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 6px;
          padding: 22px;
          margin-bottom: 20px;
        }
        .section-subtitle {
          font-family: 'Big Shoulders Display', sans-serif;
          font-size: 20px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin: 0 0 16px;
          color: var(--gold);
        }
        .admin-form-row {
          display: flex;
          gap: 14px;
          margin-bottom: 14px;
        }
        .admin-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 14px;
          flex: 1;
        }
        .admin-field.flex-2 { flex: 2; }
        .admin-field.flex-1 { flex: 1; }
        .admin-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-dim);
        }
        .admin-hint {
          font-size: 12px;
          color: var(--text-dim);
          line-height: 1.4;
        }
        .admin-pill-group {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .admin-size-pill, .admin-color-pill {
          background: var(--bg-soft);
          border: 1px solid var(--line);
          color: var(--text);
          padding: 6px 14px;
          font-size: 12px;
          font-weight: 600;
          border-radius: 4px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }
        .admin-size-pill.active, .admin-color-pill.active {
          background: var(--gold);
          color: #0b0b0d;
          border-color: var(--gold);
        }
        .color-swatch-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 1px solid rgba(0,0,0,0.2);
          display: inline-block;
        }
        .admin-file-input {
          background: var(--bg-soft);
          border: 1px dashed var(--line);
          padding: 12px;
          border-radius: 4px;
          cursor: pointer;
          color: var(--text);
          font-size: 13px;
        }
        .admin-extra-previews {
          display: flex;
          gap: 8px;
          margin-top: 10px;
        }
        .extra-thumb {
          width: 60px;
          height: 60px;
          object-fit: cover;
          border-radius: 4px;
          border: 1px solid var(--line);
        }

        /* 4+ Photo Slots Grid */
        .admin-photo-progress-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--bg-soft);
          border: 1px solid var(--line);
          padding: 12px 16px;
          border-radius: 6px;
          margin-bottom: 16px;
          flex-wrap: wrap;
          gap: 10px;
        }
        .admin-photo-progress-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: var(--text);
        }
        .admin-photo-progress-badge.ready {
          color: #4ade80;
        }
        .admin-photo-progress-badge.warning {
          color: #fbbf24;
        }
        .admin-photo-slots-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 14px;
          margin-bottom: 16px;
        }
        .admin-photo-slot {
          background: var(--bg-soft);
          border: 1px dashed var(--line);
          border-radius: 6px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          position: relative;
          transition: border-color 0.2s, background 0.2s;
        }
        .admin-photo-slot.filled {
          border-style: solid;
          border-color: rgba(200, 160, 90, 0.45);
          background: rgba(200, 160, 90, 0.04);
        }
        .admin-photo-slot-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .admin-slot-label {
          color: var(--gold);
        }
        .admin-slot-preview-box {
          position: relative;
          width: 100%;
          height: 130px;
          border-radius: 4px;
          overflow: hidden;
          background: var(--bg);
          border: 1px solid var(--line);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .admin-slot-preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .admin-slot-preview-placeholder {
          font-size: 11px;
          color: var(--text-dim);
          text-align: center;
          padding: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .admin-slot-clear-btn {
          position: absolute;
          top: 6px;
          right: 6px;
          background: rgba(0,0,0,0.7);
          color: #fff;
          border: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
        }
        .admin-slot-clear-btn:hover {
          background: #ef4444;
        }
        .admin-slot-inputs {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .admin-slot-mode-toggle {
          display: flex;
          gap: 4px;
          margin-bottom: 2px;
        }
        .admin-slot-mode-btn {
          background: none;
          border: 1px solid var(--line);
          color: var(--text-dim);
          font-size: 10px;
          padding: 3px 8px;
          border-radius: 3px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .admin-slot-mode-btn.active {
          background: var(--gold);
          color: #000;
          border-color: var(--gold);
          font-weight: 700;
        }

        /* Edit Modal */
        .admin-modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          z-index: 300;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          overflow-y: auto;
        }
        .admin-modal-card {
          background: var(--bg);
          border: 1px solid var(--line);
          border-radius: 8px;
          max-width: 1080px;
          width: 100%;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
          box-shadow: 0 24px 64px rgba(0,0,0,0.6);
          overflow: hidden;
          animation: adminFadeIn 0.25s ease;
        }
        .admin-modal-header {
          padding: 18px 24px;
          background: var(--panel);
          border-bottom: 1px solid var(--line);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .admin-modal-body {
          padding: 24px;
          overflow-y: auto;
        }
        .admin-modal-footer {
          padding: 16px 24px;
          background: var(--panel);
          border-top: 1px solid var(--line);
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        .admin-edit-grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 24px;
        }
        @media (max-width: 860px) {
          .admin-edit-grid {
            grid-template-columns: 1fr;
          }
        }
        .admin-gallery-strip {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 12px;
          margin-top: 10px;
        }
        .admin-gallery-item {
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 6px;
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          position: relative;
        }
        .admin-gallery-item.is-cover {
          border-color: var(--gold);
        }
        .admin-gallery-thumb {
          width: 100%;
          height: 100px;
          object-fit: cover;
          border-radius: 4px;
        }
        .admin-cover-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background: var(--gold);
          color: #000;
          font-size: 9px;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 3px;
          letter-spacing: 0.05em;
        }
        .admin-edit-btn {
          color: var(--gold-soft);
          border-color: rgba(200, 160, 90, 0.35);
        }
        .admin-edit-btn:hover {
          background: rgba(200, 160, 90, 0.12);
          border-color: var(--gold);
          color: var(--gold);
        }

        .preview-sticky {
          position: sticky;
          top: 24px;
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 6px;
          padding: 22px;
        }
        .preview-card {
          border: 1px solid var(--line);
          border-radius: 6px;
          overflow: hidden;
          background: var(--bg);
        }
        .preview-card .card-media {
          position: relative;
          width: 100%;
          height: 300px;
          overflow: hidden;
        }
        .preview-card .card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .preview-card .card-info {
          padding: 16px;
        }
        .preview-card .card-cat {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--gold);
          font-weight: 600;
        }
        .preview-card .card-title {
          font-family: 'Big Shoulders Display', sans-serif;
          font-size: 20px;
          margin: 4px 0 8px;
          text-transform: uppercase;
        }
        .preview-card .card-price {
          font-weight: 700;
          font-size: 16px;
          color: var(--text);
        }
        .preview-card .card-sizes {
          font-size: 12px;
          color: var(--text-dim);
          margin-top: 6px;
        }
        .admin-alert {
          padding: 10px 14px;
          border-radius: 4px;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 14px;
        }
        .admin-alert.success {
          background: rgba(45, 90, 39, 0.15);
          color: #55b34a;
          border: 1px solid #55b34a;
        }
        .admin-alert.error {
          background: rgba(138, 43, 35, 0.15);
          color: #d9534f;
          border: 1px solid #d9534f;
        }
        .admin-table-wrapper {
          overflow-x: auto;
        }
        .admin-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .admin-table th, .admin-table td {
          padding: 12px 14px;
          text-align: left;
          border-bottom: 1px solid var(--line);
        }
        .admin-table th {
          background: var(--bg-soft);
          color: var(--text-dim);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .admin-status-pill {
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.08em;
          padding: 4px 8px;
          border-radius: 3px;
          display: inline-block;
        }
        .admin-status-pill.live {
          background: rgba(45, 90, 39, 0.2);
          color: #55b34a;
        }
        .admin-status-pill.hidden {
          background: rgba(128, 128, 128, 0.2);
          color: #aaa;
        }
        .admin-status-pill.pending {
          background: rgba(217, 178, 60, 0.2);
          color: #d9b23c;
        }
        .admin-status-pill.soldout {
          background: rgba(110, 20, 26, 0.25);
          color: #f87171;
          border: 1px solid rgba(248, 113, 113, 0.35);
        }
        .admin-soldout-btn {
          border-color: rgba(110, 20, 26, 0.55);
          color: #f87171;
        }
        .admin-soldout-btn:hover {
          background: #6E141A;
          border-color: #6E141A;
          color: #fff;
        }
        .admin-badge-tag {
          font-size: 10px;
          font-weight: 800;
          padding: 2px 6px;
          background: var(--gold);
          color: #000;
          border-radius: 2px;
        }
        .ref-code {
          font-family: monospace;
          font-size: 11px;
          color: var(--gold);
          background: var(--bg-soft);
          padding: 3px 6px;
          border-radius: 3px;
        }
        .wa-customer-link {
          color: #25d366;
          font-weight: 600;
          text-decoration: none;
        }
        .wa-customer-link:hover { text-decoration: underline; }
        .admin-empty-state {
          padding: 60px 20px;
          text-align: center;
          color: var(--text-dim);
        }
        .admin-empty-state h4 {
          color: var(--text);
          font-size: 18px;
          margin: 12px 0 6px;
        }
        .catalog-header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .health-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-top: 14px;
        }
        .health-stat {
          background: var(--bg-soft);
          padding: 14px;
          border-radius: 4px;
          border: 1px solid var(--line);
        }
        .health-label {
          display: block;
          font-size: 11px;
          color: var(--text-dim);
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .health-badge {
          font-size: 12px;
          font-weight: 800;
          padding: 4px 8px;
          border-radius: 3px;
          display: inline-block;
        }
        .health-badge.ok {
          background: rgba(45, 90, 39, 0.2);
          color: #55b34a;
        }
        .health-badge.warn {
          background: rgba(217, 178, 60, 0.2);
          color: #d9b23c;
        }
        .admin-guide-steps {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 12px;
        }
        .step-item {
          background: var(--bg-soft);
          border: 1px solid var(--line);
          padding: 14px;
          border-radius: 4px;
          font-size: 13px;
          line-height: 1.5;
        }
        .step-item strong {
          color: var(--gold);
          display: block;
          margin-bottom: 4px;
        }
        .btn.danger {
          border-color: #d9534f;
          color: #d9534f;
        }
        .btn.danger:hover {
          background: #d9534f;
          color: #fff;
        }

        /* ---------- LEGAL COMPLIANCE MODAL ---------- */
        .legal-modal-inner {
          max-height: 82vh;
          overflow-y: auto;
        }
        .legal-content-body {
          animation: adminFadeIn 0.25s ease;
        }
        .legal-p {
          font-size: 14px;
          line-height: 1.7;
          color: var(--text-dim);
          margin-bottom: 14px;
        }
        .legal-list {
          padding-left: 20px;
          margin-bottom: 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 13.5px;
          line-height: 1.6;
          color: var(--text-dim);
        }
        .legal-list strong {
          color: var(--text);
        }
        .legal-h4 {
          font-family: 'Big Shoulders Display', sans-serif;
          font-size: 18px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--gold-soft);
          margin: 16px 0 6px;
        }

        /* ---------- COOKIE BANNER ---------- */
        .cookie-banner {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          width: calc(100% - 32px);
          max-width: 640px;
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 12px;
          padding: 16px 20px;
          box-shadow: 0 20px 48px rgba(0,0,0,0.28);
          z-index: 120;
          animation: adminFadeIn 0.35s ease;
        }
        .cookie-banner-content {
          display: flex;
          align-items: center;
          gap: 16px;
          justify-content: space-between;
          flex-wrap: wrap;
        }
        .cookie-banner-text {
          font-size: 13px;
          line-height: 1.5;
          color: var(--text-dim);
          margin: 0;
        }
        .cookie-banner-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        /* ---------- SCROLL TO TOP BUTTON ---------- */
        .scroll-to-top-btn {
          position: fixed;
          bottom: 28px;
          right: 28px;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: var(--panel);
          color: var(--text);
          border: 1px solid var(--line);
          box-shadow: 0 10px 28px rgba(0,0,0,0.20);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 95;
          transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
          animation: adminFadeIn 0.25s ease;
        }
        .scroll-to-top-btn:hover {
          background: var(--gold);
          color: #000;
          transform: translateY(-4px);
          box-shadow: 0 16px 36px rgba(0,0,0,0.3);
        }

        /* ---------- SEARCH OVERLAY & BAR ---------- */
        .nav-search-btn {
          background: none;
          border: 1px solid var(--line);
          color: var(--text);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px;
          border-radius: 50%;
          transition: all 0.2s ease;
        }
        .nav-search-btn:hover {
          background: var(--bg-soft);
          border-color: var(--gold);
          color: var(--gold);
        }
        .search-modal {
          max-width: 580px;
          width: 100%;
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 24px 60px rgba(0,0,0,0.4);
          animation: adminFadeIn 0.25s ease;
        }
        .search-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          margin: 14px 0 18px;
        }
        .search-input-wrap svg {
          position: absolute;
          left: 14px;
          color: var(--gold);
          pointer-events: none;
        }
        .search-input {
          width: 100%;
          padding: 12px 40px;
          background: var(--bg-soft);
          border: 1px solid var(--line);
          border-radius: 8px;
          font-family: 'Work Sans', sans-serif;
          font-size: 14px;
          color: var(--text);
          outline: none;
          transition: border-color 0.2s;
        }
        .search-input:focus {
          border-color: var(--gold);
        }
        .search-clear-btn {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          color: var(--text-dim);
          cursor: pointer;
          font-size: 14px;
        }
        .search-results-list {
          max-height: 52vh;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .search-result-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-radius: 6px;
          background: var(--bg-soft);
          cursor: pointer;
          transition: background 0.15s ease, transform 0.15s ease, border-color 0.15s ease;
          border: 1px solid transparent;
        }
        .search-result-item:hover {
          background: var(--panel);
          border-color: var(--gold);
          transform: translateX(3px);
        }
        .search-result-thumb {
          width: 44px;
          height: 44px;
          border-radius: 4px;
          object-fit: cover;
        }
        .search-result-details {
          flex: 1;
        }
        .search-result-title {
          font-family: 'Big Shoulders Display', sans-serif;
          font-size: 17px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: var(--text);
          margin: 0 0 2px 0;
        }
        .search-result-price {
          font-size: 12px;
          color: var(--gold);
          font-weight: 700;
        }

        /* ---------- SKELETON LOADERS ---------- */
        @keyframes sdShimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .skeleton-card {
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          padding: 14px;
        }
        .skeleton-box {
          width: 100%;
          background: linear-gradient(90deg, var(--bg-soft) 25%, var(--panel) 50%, var(--bg-soft) 75%);
          background-size: 200% 100%;
          animation: sdShimmer 1.8s infinite;
          border-radius: 4px;
        }
        .skeleton-img {
          height: 340px;
          margin-bottom: 12px;
        }
        .skeleton-line-sm {
          height: 12px;
          width: 35%;
          margin-bottom: 8px;
        }
        .skeleton-line-md {
          height: 18px;
          width: 70%;
          margin-bottom: 10px;
        }
        .skeleton-line-lg {
          height: 14px;
          width: 45%;
        }

        /* ---------- HOVER MICRO-INTERACTIONS ---------- */
        .product-card {
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease, border-color 0.35s ease;
        }
        .product-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 36px rgba(0,0,0,0.14);
        }
        .product-card:hover .swatch img {
          transform: scale(1.04);
        }
        .swatch img {
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .look-frame {
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease;
        }
        .look-frame:hover {
          transform: scale(1.02);
          box-shadow: 0 14px 34px rgba(0,0,0,0.22);
        }
        .look-frame:hover img {
          transform: scale(1.05);
        }
        .look-frame img {
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .btn-copy {
          transition: all 0.2s ease;
        }
        .btn-copy:hover {
          background: var(--text) !important;
          color: var(--bg) !important;
        }
        .nav-links a {
          position: relative;
          transition: color 0.2s ease;
        }
        .nav-links a::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 0;
          height: 1.5px;
          background: var(--gold);
          transition: width 0.25s ease;
        }
        .nav-links a:hover::after {
          width: 100%;
        }
        .filter-tab {
          transition: all 0.25s ease;
        }
        .filter-tab:hover {
          border-color: var(--gold);
          color: var(--gold);
        }
      `}</style>

      {/* ---------------- TOP ANNOUNCEMENT BAR ---------------- */}
      <aside className="top-announcement-bar" role="region" aria-label="Store announcement">
        <div className="announcement-inner">
          <span className="announcement-badge">DROP 04 IS LIVE</span>
          <span className="announcement-dot">•</span>
          <span>LAGOS-ROOTED, WORLD-BOUND STREETWEAR</span>
          <span className="announcement-dot">•</span>
          <span>COMPLIMENTARY SHIPPING IN LAGOS</span>
        </div>
      </aside>

      {/* ---------------- NAV ---------------- */}
      <nav className="nav">
        <a
          href="/"
          className="wordmark"
          onClick={handleLogoClick}
          aria-label="Steeze Homepage"
        >
          <BrandLogo className="brand-logo" />
        </a>
        <div className="nav-links">
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={(e) => handleNavClick(e, l.href)}
            >
              {l.label}
            </a>
          ))}
          <button
            className="nav-search-btn"
            onClick={() => setSearchModalOpen(true)}
            aria-label="Search catalog drops"
            title="Search drops"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode" title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            <span className="icons">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            </span>
            <span className="track"><span className="knob" /></span>
            <span className="icons">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            </span>
          </button>
          <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label="Open cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 7h15l-1.5 9.5a2 2 0 0 1-2 1.7H8.7a2 2 0 0 1-2-1.7L5 4H2" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="9" cy="21" r="1.4" fill="currentColor" />
              <circle cx="18" cy="21" r="1.4" fill="currentColor" />
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          <a
            className="nav-cta"
            href={waLink("Hi SteezeDrip, I'd like to know more about the current drop.")}
            target="_blank" rel="noopener noreferrer"
          >
            Text Us
          </a>
        </div>
        <div className="nav-right-mobile">
          <button
            className="nav-search-btn"
            onClick={() => setSearchModalOpen(true)}
            aria-label="Search catalog drops"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
          <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label="Open cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 7h15l-1.5 9.5a2 2 0 0 1-2 1.7H8.7a2 2 0 0 1-2-1.7L5 4H2" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="9" cy="21" r="1.4" fill="currentColor" />
              <circle cx="18" cy="21" r="1.4" fill="currentColor" />
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          <button className="burger" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>

      <div className={`mobile-panel ${menuOpen ? "open" : ""}`}>
        <button
          className="burger" aria-label="Close menu"
          style={{ position: "absolute", top: 24, right: 24 }}
          onClick={() => setMenuOpen(false)}
        >
          <span style={{ transform: "rotate(45deg) translate(4px,4px)" }} />
          <span style={{ opacity: 0 }} />
          <span style={{ transform: "rotate(-45deg) translate(4px,-4px)" }} />
        </button>
        <a
          href="/"
          className="wordmark"
          style={{ marginBottom: "14px" }}
          onClick={(e) => {
            setMenuOpen(false);
            handleLogoClick(e);
          }}
          aria-label="Steeze Homepage"
        >
          <BrandLogo className="brand-logo" style={{ height: "30px" }} />
        </a>
        {NAV_LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            onClick={(e) => handleNavClick(e, l.href)}
          >
            {l.label}
          </a>
        ))}
        <button
          className="btn btn-outline btn-sm"
          style={{ width: "200px", justifyContent: "center", gap: "8px" }}
          onClick={() => {
            setMenuOpen(false);
            setSearchModalOpen(true);
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          Search Drops
        </button>
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode">
          <span className="icons">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          </span>
          <span className="track"><span className="knob" /></span>
          <span className="icons">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          </span>
        </button>
        <a
          href="#shipping"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            setLegalTab("shipping");
          }}
          style={{ fontSize: "16px", letterSpacing: "0.08em", color: "var(--text-dim)", textTransform: "uppercase" }}
        >
          Brand Policies
        </a>
        <a
          className="btn btn-wa"
          href={waLink("Hi SteezeDrip, I'd like to know more about the current drop.")}
          target="_blank" rel="noopener noreferrer"
        >
          Chat On WhatsApp
        </a>
      </div>

      {orderBanner && (
        <div className={`order-banner ${orderBanner.status}`}>
          <span>
            {orderBanner.status === "success" &&
              `Payment received${orderBanner.ref ? ` (${orderBanner.ref})` : ""} — your order is confirmed! We'll reach out on WhatsApp to arrange delivery.`}
            {orderBanner.status === "pending" &&
              `${orderBanner.detail || "Payment is awaiting confirmation"}${orderBanner.ref ? ` (Ref: ${orderBanner.ref})` : ""}`}
            {orderBanner.status === "failed" && "That payment didn't go through. No charge was made — please try again."}
            {orderBanner.status === "cancelled" && "Payment was cancelled. Your bag is still saved whenever you're ready."}
          </span>
          <button onClick={() => setOrderBanner(null)} aria-label="Dismiss">✕</button>
        </div>
      )}

      {is404 ? (
        /* ---------------- 404 CUSTOM VIEW ---------------- */
        <main className="notfound-container">
          <section className="notfound-hero">
            <div className="eyebrow-row" style={{ justifyContent: "center" }}>
              <span className="rule" />
              <span className="eyebrow">Archive Exception // 404</span>
              <span className="rule" />
            </div>

            <div className="notfound-code">
              4<span>0</span>4
            </div>

            <h1 className="notfound-title">Lost In The Cut</h1>

            <p className="notfound-desc">
              The piece, drop, or page you’re trying to reach doesn't exist or has moved to our private archives.
            </p>

            <div className="notfound-actions">
              <button className="btn btn-gold" onClick={() => navigateTo("/")}>
                ← Back To The Drop
              </button>
              <button
                className="btn btn-outline"
                onClick={() => {
                  navigateTo("/");
                  setTimeout(() => {
                    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
                  }, 120);
                }}
              >
                Browse Collection
              </button>
              <a
                className="btn btn-wa"
                href={waLink("Hi SteezeDrip, I ran into a 404 page and need help finding a piece.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat On WhatsApp
              </a>
            </div>
          </section>

          {/* Featured collection cards */}
          <section className="block notfound-featured">
            <div className="section-head">
              <div>
                <span className="eyebrow">Don't Leave Empty-Handed</span>
                <h2 className="section-title">Active Steeze In Stock</h2>
              </div>
              <button className="btn btn-outline" onClick={() => navigateTo("/")}>
                View All Pieces ({collection.length})
              </button>
            </div>

            <div className="collection-grid">
              {collection.slice(0, 3).map((item) => (
                <ProductCard key={item.id || item.name} item={item} onSelect={openProduct} />
              ))}
            </div>
          </section>
        </main>
      ) : (
        <>
          {/* ---------------- HERO ---------------- */}
          <section id="top" className="hero" ref={heroRef} onMouseMove={onHeroMove} onMouseLeave={onHeroLeave}>
            <div className="hero-bg" />
            <div className="hero-grid">
              <div>
                <div className="eyebrow-row">
                  <span className="rule" />
                  <span className="eyebrow">Lagos-Rooted · World-Bound</span>
                </div>
                <h1 className="drip-heading">
                  STEEZEDRIP
                </h1>
                <p className="tagline">
                  <em>Steeze</em> is the swagger. <em>Drip</em> is the proof. Cut in small
                  batches, worn by those who already know.
                </p>
                <div className="hero-ctas">
                  <a href="#collection" className="btn btn-gold">Shop The Drop</a>
                  <a
                    className="btn btn-wa"
                    href={waLink("Hi SteezeDrip, I'd like to talk about placing an order.")}
                    target="_blank" rel="noopener noreferrer"
                  >
                    Chat On WhatsApp
                  </a>
                </div>
              </div>

              <div className="hero-photo-wrap">
                <div className="stack-card back" ref={backCardRef}>
                  <img src={VARSITY_IMG} alt="SteezeDrip Steeze Varsity 09 long sleeve" style={{ objectPosition: "center 12%" }} />
                  <div className="card-cap">Varsity 09</div>
                </div>
                <div className="stack-card mid" ref={midCardRef}>
                  <img src={DETAIL_IMG} alt="SteezeDrip Not Average tee patch detail" style={{ objectPosition: "center 20%" }} />
                  <div className="card-cap">Not Average</div>
                </div>
                <div className="stack-card front" ref={frontCardRef}>
                  <img src={HERO_IMG} alt="SteezeDrip Not Average and Steeze. tees, worn" style={{ objectPosition: "center 15%" }} />
                  <div className="card-cap">Steeze. — Drop 04</div>
                </div>

                <div className="hero-tag">
                  <div className="hero-tag-inner">
                    <div className="face front">STEEZE.</div>
                    <div className="face back">DROP 04</div>
                    <div className="face right">SD</div>
                    <div className="face left">SD</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="scroll-cue">
              <span className="stick" />
              <span>SCROLL</span>
            </div>
          </section>



      {/* ---------------- COLLECTION ---------------- */}
      <div id="main-content" tabIndex="-1" style={{ outline: "none" }} />
      <section id="collection" className="block">
        <Reveal className="section-head">
          <span className="eyebrow">Drop 04 — Steeze. Edit</span>
          <h2 className="section-title">This Season's Fits</h2>
        </Reveal>

        {/* Live Search Bar */}
        <div className="search-bar-row" style={{ maxWidth: "560px", margin: "0 auto 20px auto", padding: "0 16px" }}>
          <div className="search-input-wrap" style={{ margin: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search drops by name, category, or fabric (e.g. Average, Varsity, Cargo)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search collection drops"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search query"
              >
                ✕
              </button>
            )}
          </div>
          {searchQuery && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px", fontSize: "12px", color: "var(--text-dim)" }}>
              <span>Filtering drops by: "{searchQuery}"</span>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{ background: "none", border: "none", color: "var(--gold)", cursor: "pointer", fontSize: "12px", fontWeight: 700 }}
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        <Reveal className="filter-tabs">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-tab ${activeFilter === f.key ? "active" : ""}`}
              onClick={() => setActiveFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </Reveal>
        <div className="collection-grid">
          {loadingProducts ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div className="skeleton-card" key={`skel-${idx}`}>
                <div className="skeleton-box skeleton-img" />
                <div className="skeleton-box skeleton-line-sm" />
                <div className="skeleton-box skeleton-line-md" />
                <div className="skeleton-box skeleton-line-lg" />
              </div>
            ))
          ) : collection
              .filter((item) => {
                const matchesFilter = activeFilter === "all" || item.category === activeFilter;
                if (!searchQuery.trim()) return matchesFilter;
                const q = searchQuery.toLowerCase().trim();
                const matchesSearch =
                  (item.name && item.name.toLowerCase().includes(q)) ||
                  (item.cat && item.cat.toLowerCase().includes(q)) ||
                  (item.desc && item.desc.toLowerCase().includes(q)) ||
                  (item.tag && item.tag.toLowerCase().includes(q));
                return matchesFilter && matchesSearch;
              })
              .length === 0 ? (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 20px" }}>
              <p style={{ fontSize: "16px", color: "var(--text-dim)", marginBottom: "16px" }}>
                No pieces found matching "{searchQuery}".
              </p>
              <button className="btn btn-outline btn-sm" onClick={() => { setSearchQuery(""); setActiveFilter("all"); }}>
                Reset Search &amp; Filters
              </button>
            </div>
          ) : (
            collection
              .filter((item) => {
                const matchesFilter = activeFilter === "all" || item.category === activeFilter;
                if (!searchQuery.trim()) return matchesFilter;
                const q = searchQuery.toLowerCase().trim();
                const matchesSearch =
                  (item.name && item.name.toLowerCase().includes(q)) ||
                  (item.cat && item.cat.toLowerCase().includes(q)) ||
                  (item.desc && item.desc.toLowerCase().includes(q)) ||
                  (item.tag && item.tag.toLowerCase().includes(q));
                return matchesFilter && matchesSearch;
              })
              .map((item) => (
                <ProductCard key={item.id || item.name} item={item} onSelect={openProduct} />
              ))
          )}
        </div>
      </section>

      {/* ---------------- STORY ---------------- */}
      <section id="story" className="block">
        <Reveal className="section-head">
          <span className="eyebrow">Our Steeze</span>
          <h2 className="section-title">Where It's From</h2>
        </Reveal>
        <div className="story-grid">
          <Reveal>
            <p className="story-quote">
              "This wasn't about becoming champions overnight — it was about
              rediscovering ourselves in the quiet corners, <span>purpose
                sharpened, strength returned, new confidence in bloom.</span>"
            </p>
            <p className="story-copy">
              SteezeDrip started on the streets of Lagos and grew into a
              small, deliberate label: heavyweight cottons, hand-finished
              patches, and prints that say something instead of just
              occupying space. Every drop is limited on purpose. Once it's
              gone, it's gone — that's the deal we make with the people who
              wear it.
            </p>
            <div style={{ marginTop: "20px" }}>
              <a
                href="#collection"
                onClick={(e) => handleNavClick(e, "#collection")}
                className="btn btn-outline btn-sm"
                style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                Explore Drop 04 Pieces →
              </a>
            </div>
          </Reveal>
          <Reveal>
            <div className="stat-list">
              {STATS.map((s) => (
                <div className="stat-row" key={s.k}>
                  <span className="k">{s.k}</span>
                  <span className="v">{s.v}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- LOOKBOOK ---------------- */}
      <section id="lookbook" className="block">
        <Reveal className="section-head">
          <span className="eyebrow">Lookbook — Shot On The Drop</span>
          <h2 className="section-title">New Collection &amp; Best Sellers</h2>
        </Reveal>
        <Reveal>
          <div className="lookbook-scroll">
            {(collection && collection.length > 0
              ? collection.map((item) => ({
                  title: item.name,
                  note: item.soldOut
                    ? "SOLD OUT"
                    : item.tag || (item.category === "bestseller" ? "BESTSELLER" : "NEW DROP"),
                  img: item.img || HERO_IMG,
                  pos: item.pos || "center 20%",
                  productId: item.id,
                  product: item,
                }))
              : LOOKBOOK
            ).map((f, idx) => (
              <div
                className="look-frame"
                key={f.productId || f.title || idx}
                onClick={() => openProduct(f.product || f.productId)}
                role="button" tabIndex={0}
              >
                <img src={f.img} alt={f.title} style={{ objectPosition: f.pos }} loading="lazy" />
                <div className="info">
                  <div className="note">{f.note}</div>
                  <div className="title">{f.title}</div>
                  <span style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--gold)", marginTop: "4px", display: "inline-block" }}>
                    Quick View →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------------- CONTACT ---------------- */}
      <section id="contact" className="block">
        <Reveal className="contact-wrap">
          <div className="contact-left">
            <span className="eyebrow">Talk Drip, Not Email</span>
            <h2 className="section-title" style={{ fontSize: "clamp(26px,3.6vw,40px)" }}>
              Slide Into Our DMs
            </h2>
            <p className="contact-note">
              Every order starts as a conversation on WhatsApp — no cart, no
              checkout, just steeze. Tell us the piece, your size, and where
              it's headed.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "14px 0" }}>
              <div className="contact-number" style={{ margin: 0 }}>+234 811 009 2995</div>
              <button
                type="button"
                className="btn-copy"
                onClick={() => handleCopy("+2348110092995", "phone")}
                title="Copy phone number"
                style={{
                  background: "var(--bg-soft)",
                  border: "1px solid var(--line)",
                  borderRadius: "4px",
                  padding: "4px 8px",
                  fontSize: "11px",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  cursor: "pointer",
                  color: "var(--text)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px"
                }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                {copiedPhone ? "COPIED" : "COPY"}
              </button>
            </div>
            <p className="contact-note">We reply within a few hours, Lagos time (WAT).</p>
          </div>
          <a
            className="btn btn-wa"
            style={{ padding: "18px 34px", fontSize: 14 }}
            href={waLink("Hi SteezeDrip, I'd like to talk about a custom order.")}
            target="_blank" rel="noopener noreferrer"
          >
            Message Us On WhatsApp
          </a>
        </Reveal>
      </section>
      </>
      )}

      {/* ---------------- FOOTER ---------------- */}
      <footer>
        <div>
          <a
            href="/"
            className="wordmark"
            onClick={handleLogoClick}
            aria-label="Steeze Homepage"
          >
            <BrandLogo className="brand-logo" style={{ height: "26px" }} />
          </a>
          <p className="footer-tag">
            Cut in Lagos. Worn everywhere. Small drops, no restocks, DM-only checkout.
          </p>
        </div>
        <div className="footer-links">
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={(e) => handleNavClick(e, l.href)}
            >
              {l.label}
            </a>
          ))}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Back To Top
          </a>
          <a
            href={waLink("Hi SteezeDrip, I'm reaching out from the website.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp DM
          </a>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer">TikTok</a>
          <a
            href="#shipping"
            onClick={(e) => {
              e.preventDefault();
              setLegalTab("shipping");
            }}
          >
            Shipping &amp; Returns
          </a>
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
              setLegalTab("privacy");
            }}
          >
            Privacy Policy
          </a>
          <a
            href="#terms"
            onClick={(e) => {
              e.preventDefault();
              setLegalTab("terms");
            }}
          >
            Terms of Service
          </a>
        </div>
        <div className="footer-bottom">
          <span>Copyright 2026 Only1kuzzy. All rights reserved.</span>
          <span>Lagos, Nigeria</span>
        </div>
      </footer>

      {/* ---------------- TOAST NOTIFICATION ---------------- */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* ---------------- GLOBAL PRODUCT / CART / CHECKOUT OVERLAYS ---------------- */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}
      {cartOpen && !checkoutOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          onCheckout={() => setCheckoutOpen(true)}
        />
      )}
      {checkoutOpen && (
        <CheckoutModal
          cart={cart}
          onClose={() => { setCheckoutOpen(false); setCartOpen(false); }}
          onBack={() => setCheckoutOpen(false)}
          onClearCart={() => setCart([])}
        />
      )}
      {confirmedOrder && (
        <OrderConfirmedModal
          receipt={confirmedOrder}
          onClose={() => setConfirmedOrder(null)}
        />
      )}

      {/* ---------------- ADMIN DASHBOARD OVERLAY ---------------- */}
      {adminOpen && (
        <AdminDashboard
          onClose={handleCloseAdmin}
          onProductCreated={(newProduct) => {
            setCollection((prev) => {
              const updated = [newProduct, ...prev.filter((p) => p.id !== newProduct.id)];
              try {
                localStorage.setItem(
                  CATALOG_CACHE_KEY,
                  JSON.stringify({ timestamp: Date.now(), products: updated })
                );
              } catch (e) {}
              return updated;
            });
            showToast({
              type: "success",
              msg: `New Drop "${newProduct.name}" is now live on the storefront!`,
            });
          }}
          onCatalogUpdated={(updatedCatalog) => {
            if (updatedCatalog && Array.isArray(updatedCatalog)) {
              setCollection(updatedCatalog);
              try {
                localStorage.setItem(
                  CATALOG_CACHE_KEY,
                  JSON.stringify({ timestamp: Date.now(), products: updatedCatalog })
                );
              } catch (e) {}
            }
          }}
        />
      )}

      {/* ---------------- LEGAL COMPLIANCE MODAL ---------------- */}
      {legalTab && (
        <LegalModal
          initialTab={legalTab}
          onClose={() => setLegalTab(null)}
        />
      )}

      {/* ---------------- FLOATING WHATSAPP ---------------- */}
      <a
        className="wa-fab"
        href={waLink("Hi SteezeDrip, I'd like to know more about the current drop.")}
        target="_blank" rel="noopener noreferrer"
        aria-label="Chat with SteezeDrip on WhatsApp"
      >
        <span className="ring" />
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ position: "relative", zIndex: 1 }}>
          <path
            d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.33 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.87 9.87 0 0 0 12.04 2Zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.14.82.84-3.06-.2-.31a8.24 8.24 0 0 1-1.26-4.4c0-4.55 3.71-8.26 8.27-8.26a8.2 8.2 0 0 1 5.85 2.42 8.2 8.2 0 0 1 2.42 5.85c0 4.56-3.71 8.27-8.28 8.27Zm4.53-6.2c-.25-.12-1.47-.73-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.53.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.84-.86 2.04 0 1.2.88 2.36 1 2.52.12.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.28Z"
            fill="#eafff0"
          />
        </svg>
        <span className="label">Chat with us</span>
      </a>
      {/* ---------------- SEARCH MODAL ---------------- */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        collection={collection}
        onSelectProduct={openProduct}
      />

      {/* ---------------- COOKIE CONSENT BANNER ---------------- */}
      {!cookieConsent && (
        <aside className="cookie-banner" role="region" aria-label="Cookie preferences">
          <div className="cookie-banner-content">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: "1 1 260px" }}>
              <span style={{ color: "var(--gold)", flexShrink: 0, display: "flex" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
              </span>
              <p className="cookie-banner-text">
                SteezeDrip uses essential cookies to preserve your bag and enable secure Paystack checkout.
              </p>
            </div>
            <div className="cookie-banner-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setLegalTab("privacy")}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("steezedrip_cookie_consent", "true");
                  }
                  setCookieConsent(true);
                }}
              >
                Got It
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* ---------------- SCROLL BACK TO TOP ---------------- */}
      {showBackToTop && (
        <button
          className="scroll-to-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          title="Scroll back to top"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="19" x2="12" y2="5"></line>
            <polyline points="5 12 12 5 19 12"></polyline>
          </svg>
        </button>
      )}
    </div>
  );
}

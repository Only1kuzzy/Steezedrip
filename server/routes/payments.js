import express from "express";
import axios from "axios";
import crypto from "crypto";
import { pool, hasDbUrl } from "../db.js";

const router = express.Router();

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";
const hasPaystack = Boolean(PAYSTACK_SECRET && PAYSTACK_SECRET.startsWith("sk_"));

// In-memory fallback for orders when PostgreSQL is not configured
let fallbackOrders = [];

const PAID_CRYPTO_STATUSES = new Set(["finished", "confirmed"]);
const PENDING_CRYPTO_STATUSES = new Set(["waiting", "confirming", "sending", "partially_paid"]);
const FAILED_CRYPTO_STATUSES = new Set(["failed", "expired", "refunded"]);

function getNowPaymentsConfig() {
  const apiKey = (process.env.NOWPAYMENTS_API_KEY || "").trim();
  const ipnSecret = (process.env.NOWPAYMENTS_IPN_SECRET || "").trim();
  const isSandbox = process.env.NOWPAYMENTS_SANDBOX === "true";
  const baseUrl = isSandbox
    ? "https://api-sandbox.nowpayments.io/v1"
    : "https://api.nowpayments.io/v1";
  return {
    apiKey,
    ipnSecret,
    isSandbox,
    baseUrl,
    enabled: Boolean(apiKey),
  };
}

/**
 * Recursively sort object keys alphabetically for NOWPayments IPN HMAC-SHA512 verification.
 */
function sortObject(value) {
  if (Array.isArray(value)) {
    return value.map(sortObject);
  }
  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortObject(value[key]);
        return acc;
      }, {});
  }
  return value;
}

/**
 * Verify NOWPayments `x-nowpayments-sig` HMAC-SHA512 signature using timing-safe comparison.
 */
function verifyNowPaymentsSignature(payload, receivedSignature, ipnSecret) {
  if (!ipnSecret || typeof receivedSignature !== "string") return false;
  if (!/^[a-f0-9]{128}$/i.test(receivedSignature.trim())) return false;
  if (!payload || typeof payload !== "object") return false;

  try {
    const sortedPayload = sortObject(payload);
    const serialized = JSON.stringify(sortedPayload);
    const expectedBuf = crypto
      .createHmac("sha512", ipnSecret)
      .update(serialized)
      .digest();
    const receivedBuf = Buffer.from(receivedSignature.trim(), "hex");
    return (
      receivedBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(receivedBuf, expectedBuf)
    );
  } catch (err) {
    console.error("NOWPayments signature check error:", err.message);
    return false;
  }
}

function resolveSafeFrontendOrigin(candidateOrigin) {
  const fallback = (process.env.FRONTEND_URL || "https://steezedrips.com").replace(/\/+$/, "");
  if (!candidateOrigin || typeof candidateOrigin !== "string") return fallback;
  try {
    const parsed = new URL(candidateOrigin);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.origin;
    }
  } catch (_) {}
  return fallback;
}

function resolveBackendBaseUrl(req) {
  if (process.env.BACKEND_PUBLIC_URL && process.env.BACKEND_PUBLIC_URL.trim()) {
    return process.env.BACKEND_PUBLIC_URL.trim().replace(/\/+$/, "");
  }
  const forwardedProto = req.headers["x-forwarded-proto"];
  const proto =
    typeof forwardedProto === "string"
      ? forwardedProto.split(",")[0].trim()
      : req.protocol || "https";
  return `${proto}://${req.get("host")}`;
}

async function createOrderRecord({
  reference,
  name,
  email,
  phone,
  address,
  cart,
  amountNGN,
  amountUSD,
  paymentGateway = "paystack",
  cryptoCurrency = null,
}) {
  if (hasDbUrl && pool) {
    await pool.query(
      `INSERT INTO orders (reference, customer_name, customer_email, customer_phone, delivery_address, items, amount_ngn, amount_usd, status, payment_gateway, crypto_currency)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9, $10)`,
      [
        reference,
        name || "Customer",
        email,
        phone || "",
        address || "",
        JSON.stringify(cart),
        amountNGN,
        amountUSD || 0,
        paymentGateway,
        cryptoCurrency,
      ]
    );
    return;
  }

  fallbackOrders.unshift({
    reference,
    customer_name: name || "Customer",
    customer_email: email,
    customer_phone: phone || "",
    delivery_address: address || "",
    items: cart,
    amount_ngn: amountNGN,
    amount_usd: amountUSD || 0,
    status: "pending",
    payment_gateway: paymentGateway,
    crypto_currency: cryptoCurrency,
    external_payment_id: null,
    paystack_channel: null,
    created_at: new Date().toISOString(),
  });
}

async function findOrderByReference(reference) {
  if (hasDbUrl && pool) {
    const result = await pool.query("SELECT * FROM orders WHERE reference = $1 LIMIT 1", [
      reference,
    ]);
    return result.rows[0] || null;
  }
  return fallbackOrders.find((o) => o.reference === reference) || null;
}

async function markOrderPaid(reference, { channel = null, cryptoCurrency = null, externalId = null } = {}) {
  if (hasDbUrl && pool) {
    await pool.query(
      `UPDATE orders
       SET status = 'paid',
           paystack_channel = COALESCE($1, paystack_channel),
           crypto_currency = COALESCE($2, crypto_currency),
           external_payment_id = COALESCE($3, external_payment_id),
           paid_at = COALESCE(paid_at, CURRENT_TIMESTAMP)
       WHERE reference = $4`,
      [channel, cryptoCurrency, externalId, reference]
    );
    return;
  }

  const ord = fallbackOrders.find((o) => o.reference === reference);
  if (ord) {
    ord.status = "paid";
    if (channel) ord.paystack_channel = channel;
    if (cryptoCurrency) ord.crypto_currency = cryptoCurrency;
    if (externalId) ord.external_payment_id = externalId;
    if (!ord.paid_at) ord.paid_at = new Date().toISOString();
  }
}

async function updateCryptoOrderStatus(
  reference,
  { status, cryptoCurrency = null, externalId = null } = {}
) {
  if (hasDbUrl && pool) {
    await pool.query(
      `UPDATE orders
       SET status = CASE WHEN status = 'paid' THEN 'paid' ELSE COALESCE($1, status) END,
           crypto_currency = COALESCE($2, crypto_currency),
           external_payment_id = COALESCE($3, external_payment_id)
       WHERE reference = $4`,
      [status, cryptoCurrency, externalId, reference]
    );
    return;
  }

  const ord = fallbackOrders.find((o) => o.reference === reference);
  if (ord) {
    if (ord.status !== "paid" && status) ord.status = status;
    if (cryptoCurrency) ord.crypto_currency = cryptoCurrency;
    if (externalId) ord.external_payment_id = externalId;
  }
}

async function findSoldOutCartItems(cart) {
  if (!hasDbUrl || !pool || !Array.isArray(cart) || cart.length === 0) return [];
  const productIds = Array.from(
    new Set(cart.map((item) => item?.productId || item?.id).filter(Boolean))
  );
  if (productIds.length === 0) return [];
  const result = await pool.query(
    "SELECT name FROM products WHERE id = ANY($1) AND sold_out = TRUE",
    [productIds]
  );
  return result.rows.map((r) => r.name);
}

// POST /api/payments/initialize (Paystack)
router.post("/initialize", async (req, res) => {
  try {
    const { name, email, phone, address, cart, amountNGN, amountUSD, returnUrl } = req.body;

    if (!email || !amountNGN || !cart || cart.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: email, amountNGN, or cart items.",
      });
    }

    const soldOutItems = await findSoldOutCartItems(cart);
    if (soldOutItems.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Sold out item(s) in bag: ${soldOutItems.join(", ")}. Please remove them before checking out.`,
      });
    }

    const reference = `STEEZE-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    // Create pending order in DB or fallback
    await createOrderRecord({
      reference,
      name,
      email,
      phone,
      address,
      cart,
      amountNGN,
      amountUSD,
      paymentGateway: "paystack",
    });

    // Call Paystack API to initialize transaction
    if (hasPaystack) {
      const frontendOrigin = resolveSafeFrontendOrigin(returnUrl || req.headers.origin);
      const response = await axios.post(
        "https://api.paystack.co/transaction/initialize",
        {
          email,
          amount: Math.round(Number(amountNGN) * 100), // Paystack expects kobo
          reference,
          callback_url: `${frontendOrigin}/?order=paystack`,
          metadata: {
            customer_name: name,
            customer_phone: phone,
            delivery_address: address,
            cart,
          },
          channels: ["card", "bank", "ussd", "bank_transfer"],
        },
        {
          headers: {
            Authorization: `Bearer ${PAYSTACK_SECRET}`,
            "Content-Type": "application/json",
          },
        }
      );

      return res.json({
        success: true,
        authorization_url: response.data.data.authorization_url,
        access_code: response.data.data.access_code,
        reference,
      });
    }

    // Demo/Development mode response when PAYSTACK_SECRET_KEY is not yet added
    return res.json({
      success: true,
      demoMode: true,
      reference,
      message: "Paystack Secret Key not provided in .env yet. Running in Test/Demo Mode.",
    });
  } catch (err) {
    console.error("Paystack Initialize Error:", err.response?.data || err.message);
    res.status(500).json({
      success: false,
      error: err.response?.data?.message || err.message,
    });
  }
});

function formatOrderForReceipt(order) {
  if (!order) return null;
  let items = [];
  if (Array.isArray(order.items)) {
    items = order.items;
  } else if (typeof order.items === "string") {
    try {
      items = JSON.parse(order.items);
    } catch (_) {
      items = [];
    }
  }
  return {
    reference: order.reference,
    name: order.customer_name || "Customer",
    email: order.customer_email || "",
    phone: order.customer_phone || "",
    address: order.delivery_address || "",
    items,
    amountNGN: Number(order.amount_ngn) || 0,
    amountUSD: Number(order.amount_usd) || 0,
    gateway: order.payment_gateway || "paystack",
    channel: order.paystack_channel || null,
    cryptoCurrency: order.crypto_currency || null,
    paidAt: order.paid_at || new Date().toISOString(),
  };
}

// GET /api/payments/verify/:reference (Paystack)
router.get("/verify/:reference", async (req, res) => {
  const { reference } = req.params;
  try {
    if (hasPaystack) {
      const response = await axios.get(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: {
            Authorization: `Bearer ${PAYSTACK_SECRET}`,
          },
        }
      );

      const data = response.data.data;
      if (data.status === "success") {
        await markOrderPaid(reference, { channel: data.channel });
        const order = await findOrderByReference(reference);
        return res.json({
          success: true,
          verified: true,
          status: data.status,
          channel: data.channel,
          reference,
          order: formatOrderForReceipt(order),
          data,
        });
      }

      return res.json({
        success: false,
        verified: false,
        status: data.status,
        reference,
      });
    }

    // Mock verify for demo mode
    await markOrderPaid(reference, { channel: "demo" });
    const order = await findOrderByReference(reference);
    return res.json({
      success: true,
      verified: true,
      demoMode: true,
      reference,
      order: formatOrderForReceipt(order),
    });
  } catch (err) {
    console.error("Paystack Verify Error:", err.response?.data || err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/payments/webhook - Secure Webhook from Paystack
router.post("/webhook", async (req, res) => {
  try {
    if (!hasPaystack) return res.sendStatus(200);

    const signature = req.headers["x-paystack-signature"];
    if (typeof signature !== "string" || !/^[a-f0-9]{128}$/i.test(signature.trim())) {
      return res.status(400).send("Missing or invalid signature");
    }

    const rawPayload = req.rawBody
      ? req.rawBody
      : Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(JSON.stringify(req.body || {}));

    const expectedBuf = crypto
      .createHmac("sha512", PAYSTACK_SECRET)
      .update(rawPayload)
      .digest();
    const receivedBuf = Buffer.from(signature.trim(), "hex");

    if (
      receivedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(receivedBuf, expectedBuf)
    ) {
      return res.status(400).send("Invalid signature");
    }

    const event =
      req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)
        ? req.body
        : JSON.parse(rawPayload.toString("utf8"));

    if (event.event === "charge.success" && event.data?.reference) {
      const ref = event.data.reference;
      console.log(`💰 Paystack Webhook: Payment confirmed for order ${ref}`);
      await markOrderPaid(ref, { channel: event.data.channel });
    }

    res.sendStatus(200);
  } catch (err) {
    console.error("Webhook processing error:", err);
    res.sendStatus(500);
  }
});

// POST /api/payments/crypto/initialize - Create a NOWPayments Crypto Invoice
router.post("/crypto/initialize", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      cart,
      amountNGN,
      amountUSD,
      payCurrency,
      returnUrl,
    } = req.body;

    const parsedUsd = Number(amountUSD);
    if (!email || !cart || !Array.isArray(cart) || cart.length === 0 || !Number.isFinite(parsedUsd) || parsedUsd <= 0) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: email, valid USD amount, or cart items.",
      });
    }

    const soldOutItems = await findSoldOutCartItems(cart);
    if (soldOutItems.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Sold out item(s) in bag: ${soldOutItems.join(", ")}. Please remove them before checking out.`,
      });
    }

    const normalizedCurrency =
      typeof payCurrency === "string" && payCurrency.trim()
        ? payCurrency.trim().toLowerCase()
        : null;

    const reference = `STEEZE-CRYPTO-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    await createOrderRecord({
      reference,
      name,
      email,
      phone,
      address,
      cart,
      amountNGN: Number(amountNGN) || 0,
      amountUSD: Number(parsedUsd.toFixed(2)),
      paymentGateway: "nowpayments",
      cryptoCurrency: normalizedCurrency,
    });

    const np = getNowPaymentsConfig();

    if (np.enabled) {
      const frontendOrigin = resolveSafeFrontendOrigin(returnUrl || req.headers.origin);
      const backendBase = resolveBackendBaseUrl(req);
      const orderDescription = cart
        .map((i) => `${i.qty || 1}x ${i.name}${i.size ? ` (${i.size})` : ""}`)
        .join(", ")
        .slice(0, 200);

      const invoiceBody = {
        price_amount: Number(parsedUsd.toFixed(2)),
        price_currency: "usd",
        order_id: reference,
        order_description: orderDescription || "SteezeDrip Order",
        ipn_callback_url: `${backendBase}/api/payments/crypto/webhook`,
        success_url: `${frontendOrigin}/?order=crypto&ref=${encodeURIComponent(reference)}`,
        cancel_url: `${frontendOrigin}/?order=cancelled&ref=${encodeURIComponent(reference)}`,
      };

      if (normalizedCurrency) {
        invoiceBody.pay_currency = normalizedCurrency;
      }

      const response = await axios.post(`${np.baseUrl}/invoice`, invoiceBody, {
        headers: {
          "x-api-key": np.apiKey,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      });

      const invoiceData = response.data || {};
      if (invoiceData.id) {
        await updateCryptoOrderStatus(reference, {
          externalId: String(invoiceData.id),
        });
      }

      return res.json({
        success: true,
        invoice_url: invoiceData.invoice_url,
        invoice_id: invoiceData.id,
        reference,
        sandbox: np.isSandbox,
      });
    }

    // Demo/Development mode when NOWPAYMENTS_API_KEY is not configured yet
    return res.json({
      success: true,
      demoMode: true,
      reference,
      message: "NOWPayments API Key not provided in .env yet. Running in Test/Demo Mode.",
    });
  } catch (err) {
    console.error("NOWPayments Initialize Error:", err.response?.data || err.message);
    res.status(500).json({
      success: false,
      error:
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to create crypto invoice",
    });
  }
});

// GET /api/payments/crypto/verify/:reference - Verify NOWPayments payment status
router.get("/crypto/verify/:reference", async (req, res) => {
  const { reference } = req.params;
  const { paymentId } = req.query;

  try {
    const order = await findOrderByReference(reference);
    if (!order) {
      return res.status(404).json({ success: false, verified: false, error: "Order not found" });
    }

    if (order.status === "paid") {
      return res.json({
        success: true,
        verified: true,
        status: "finished",
        payCurrency: order.crypto_currency,
        reference,
        order: formatOrderForReceipt(order),
      });
    }

    const np = getNowPaymentsConfig();
    if (!np.enabled) {
      // Demo mode verification when NOWPAYMENTS_API_KEY is not yet configured
      await markOrderPaid(reference, {
        channel: "crypto:demo",
        cryptoCurrency: order.crypto_currency || "usdttrc20",
      });
      const updatedOrder = await findOrderByReference(reference);
      return res.json({
        success: true,
        verified: true,
        demoMode: true,
        status: "finished",
        payCurrency: order.crypto_currency || "usdttrc20",
        reference,
        order: formatOrderForReceipt(updatedOrder),
      });
    }

    const lookupId =
      typeof paymentId === "string" && paymentId.trim()
        ? paymentId.trim()
        : order.external_payment_id;

    if (lookupId) {
      try {
        const response = await axios.get(
          `${np.baseUrl}/payment/${encodeURIComponent(lookupId)}`,
          {
            headers: { "x-api-key": np.apiKey },
            timeout: 12000,
          }
        );

        const data = response.data || {};
        // Ensure payment belongs to this order reference
        if (data.order_id && String(data.order_id) !== reference) {
          return res.status(400).json({
            success: false,
            verified: false,
            error: "Payment ID does not match order reference.",
          });
        }

        const payStatus = String(data.payment_status || "").toLowerCase();
        const payCurrency = data.pay_currency || order.crypto_currency || null;
        const extId = data.payment_id ? String(data.payment_id) : String(lookupId);

        if (PAID_CRYPTO_STATUSES.has(payStatus)) {
          await markOrderPaid(reference, {
            channel: payCurrency ? `crypto:${payCurrency}` : "crypto:nowpayments",
            cryptoCurrency: payCurrency,
            externalId: extId,
          });
          const updatedOrder = await findOrderByReference(reference);
          return res.json({
            success: true,
            verified: true,
            status: payStatus,
            payCurrency,
            reference,
            order: formatOrderForReceipt(updatedOrder),
          });
        }

        if (PENDING_CRYPTO_STATUSES.has(payStatus)) {
          await updateCryptoOrderStatus(reference, {
            status: payStatus,
            cryptoCurrency: payCurrency,
            externalId: extId,
          });
          return res.json({
            success: true,
            verified: false,
            pendingConfirmation: true,
            status: payStatus,
            payCurrency,
            reference,
          });
        }

        if (FAILED_CRYPTO_STATUSES.has(payStatus)) {
          await updateCryptoOrderStatus(reference, {
            status: payStatus,
            cryptoCurrency: payCurrency,
            externalId: extId,
          });
          return res.json({
            success: false,
            verified: false,
            status: payStatus,
            payCurrency,
            reference,
          });
        }
      } catch (lookupErr) {
        console.warn("NOWPayments lookup notice:", lookupErr.response?.data || lookupErr.message);
      }
    }

    return res.json({
      success: true,
      verified: false,
      pendingConfirmation: !FAILED_CRYPTO_STATUSES.has(order.status),
      status: order.status || "pending",
      payCurrency: order.crypto_currency,
      reference,
    });
  } catch (err) {
    console.error("NOWPayments Verify Error:", err.response?.data || err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/payments/crypto/webhook - Secure IPN Webhook from NOWPayments
router.post("/crypto/webhook", async (req, res) => {
  try {
    const np = getNowPaymentsConfig();
    if (!np.enabled) {
      return res.sendStatus(200);
    }

    if (!np.ipnSecret) {
      console.warn("NOWPayments IPN received but NOWPAYMENTS_IPN_SECRET is not configured.");
      return res.status(503).send("IPN secret not configured");
    }

    const receivedSig = req.headers["x-nowpayments-sig"];
    const payload = Buffer.isBuffer(req.body)
      ? JSON.parse(req.body.toString("utf8"))
      : req.body;

    if (!verifyNowPaymentsSignature(payload, receivedSig, np.ipnSecret)) {
      console.warn("Invalid NOWPayments IPN signature rejected");
      return res.status(403).send("Invalid signature");
    }

    const orderRef = payload.order_id;
    const payStatus = String(payload.payment_status || "").toLowerCase();
    const payCurrency = payload.pay_currency ? String(payload.pay_currency).toLowerCase() : null;
    const paymentId = payload.payment_id ? String(payload.payment_id) : null;

    if (!orderRef) {
      return res.status(200).send("OK");
    }

    console.log(
      `🪙 NOWPayments IPN: Order ${orderRef} | status=${payStatus} | coin=${payCurrency || "n/a"}`
    );

    if (PAID_CRYPTO_STATUSES.has(payStatus)) {
      await markOrderPaid(orderRef, {
        channel: payCurrency ? `crypto:${payCurrency}` : "crypto:nowpayments",
        cryptoCurrency: payCurrency,
        externalId: paymentId,
      });
    } else if (PENDING_CRYPTO_STATUSES.has(payStatus) || FAILED_CRYPTO_STATUSES.has(payStatus)) {
      await updateCryptoOrderStatus(orderRef, {
        status: payStatus,
        cryptoCurrency: payCurrency,
        externalId: paymentId,
      });
    }

    return res.status(200).send("OK");
  } catch (err) {
    console.error("NOWPayments Webhook Error:", err.message);
    return res.sendStatus(500);
  }
});

// GET /api/payments/orders - (Used by Admin orders tab)
router.get("/orders", async (req, res) => {
  try {
    if (hasDbUrl && pool) {
      const result = await pool.query(
        "SELECT * FROM orders ORDER BY created_at DESC LIMIT 100"
      );
      return res.json({ success: true, orders: result.rows });
    }

    return res.json({ success: true, orders: fallbackOrders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;

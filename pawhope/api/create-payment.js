import { randomBytes } from "node:crypto";
import { getDatabase, isDatabaseConfigured } from "./_database.js";

function resolveAppBaseUrl(req) {
  if (process.env.APP_BASE_URL) {
    return process.env.APP_BASE_URL.replace(/\/$/, "");
  }

  const rawHost = req.headers?.["x-forwarded-host"] || req.headers?.host;
  const host = Array.isArray(rawHost) ? rawHost[0] : rawHost;
  if (host) {
    const rawProto = req.headers?.["x-forwarded-proto"];
    const proto = rawProto
      ? String(Array.isArray(rawProto) ? rawProto[0] : rawProto).split(",")[0].trim()
      : host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https";
    return `${proto}://${host}`.replace(/\/$/, "");
  }

  return "https://pawhope.vercel.app";
}

function parseJsonBody(body) {
  if (!body) return {};
  if (typeof body === "string") {
    return JSON.parse(body);
  }
  return body;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {
    let parsedBody;
    try {
      parsedBody = parseJsonBody(req.body);
    } catch {
      return res.status(400).json({ message: "Invalid JSON request body." });
    }

    const { amount, donorName, email } = parsedBody;

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 1 || numericAmount > 100000) {
      return res.status(400).json({
        message: "Enter a donation amount between PHP 1 and PHP 100,000.",
      });
    }

    if (!process.env.XENDIT_SECRET_KEY) {
      return res.status(500).json({ message: "Payment provider is not configured." });
    }

    const safeDonorName = String(donorName || "Anonymous").trim().slice(0, 150) || "Anonymous";
    const safeEmail = String(email || "").trim().slice(0, 254) || null;
    const referenceId = `PAWHOPE-${randomBytes(16).toString("hex").toUpperCase()}`;

    let database = null;
    if (isDatabaseConfigured()) {
      database = await getDatabase();
      await database.execute(
        `INSERT INTO donation_transactions
          (reference_id, donor_name, donor_email, amount, currency, status)
         VALUES (?, ?, ?, ?, 'PHP', 'PENDING')`,
        [referenceId, safeDonorName, safeEmail, numericAmount]
      );
    }

    const appBaseUrl = resolveAppBaseUrl(req);

    const auth = Buffer.from(
      `${process.env.XENDIT_SECRET_KEY}:`
    ).toString("base64");

    const paymentRequest = {
      reference_id: referenceId,

      type: "PAY",

      country: "PH",

      currency: "PHP",

      request_amount: numericAmount,

      capture_method: "AUTOMATIC",

      channel_code: "GCASH",

      channel_properties: {
        success_return_url:
          `${appBaseUrl}/payment-success?reference_id=${referenceId}`,

        failure_return_url:
          `${appBaseUrl}/payment-failed?reference_id=${referenceId}`,
      },

      description: "PawHope Donation",

      metadata: {
        donor_name: safeDonorName,
        donor_email: safeEmail || "",
        project: "PawHope",
      },
    };

    const response = await fetch(
      "https://api.xendit.co/v3/payment_requests",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Authorization: `Basic ${auth}`,

          "api-version": "2024-11-11",
        },

        body: JSON.stringify(paymentRequest),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Xendit error:", data);
      if (database) {
        await database.execute(
          "UPDATE donation_transactions SET status = 'FAILED' WHERE reference_id = ? AND status = 'PENDING'",
          [referenceId]
        );
      }

      return res.status(response.status).json({
        message: data.message || "Unable to create GCash payment.",
        errorCode: data.error_code || "PAYMENT_PROVIDER_ERROR",
      });
    }

    const redirectAction = data.actions?.find(
      (action) => action.type === "REDIRECT_CUSTOMER"
    );

    if (!redirectAction) {
      if (database) {
        await database.execute(
          "UPDATE donation_transactions SET status = 'FAILED' WHERE reference_id = ? AND status = 'PENDING'",
          [referenceId]
        );
      }
      return res.status(500).json({
        message: "No payment redirect URL was returned.",
      });
    }

    if (database) {
      await database.execute(
        "UPDATE donation_transactions SET payment_request_id = ? WHERE reference_id = ?",
        [data.payment_request_id || null, referenceId]
      );
    }

    return res.status(200).json({
      success: true,

      paymentUrl: redirectAction.value,

      paymentRequestId: data.payment_request_id,

      referenceId: data.reference_id,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error.",
    });
  }
}
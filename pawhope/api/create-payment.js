import { randomBytes } from "node:crypto";
import { getDatabase } from "./_database.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {
    const { amount, donorName, email } = req.body || {};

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
    const database = await getDatabase();

    await database.execute(
      `INSERT INTO donation_transactions
        (reference_id, donor_name, donor_email, amount, currency, status)
       VALUES (?, ?, ?, ?, 'PHP', 'PENDING')`,
      [referenceId, safeDonorName, safeEmail, numericAmount]
    );

    const appBaseUrl = (process.env.APP_BASE_URL || "https://pawhope.vercel.app").replace(/\/$/, "");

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
        donor_name: donorName || "Anonymous",
        donor_email: email || "",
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
      await database.execute(
        "UPDATE donation_transactions SET status = 'FAILED' WHERE reference_id = ? AND status = 'PENDING'",
        [referenceId]
      );

      return res.status(response.status).json({
        message: data.message || "Unable to create GCash payment.",
        errorCode: data.error_code || "PAYMENT_PROVIDER_ERROR",
      });
    }

    const redirectAction = data.actions?.find(
      (action) => action.type === "REDIRECT_CUSTOMER"
    );

    if (!redirectAction) {
      await database.execute(
        "UPDATE donation_transactions SET status = 'FAILED' WHERE reference_id = ? AND status = 'PENDING'",
        [referenceId]
      );
      return res.status(500).json({
        message: "No payment redirect URL was returned.",
      });
    }

    await database.execute(
      "UPDATE donation_transactions SET payment_request_id = ? WHERE reference_id = ?",
      [data.payment_request_id || null, referenceId]
    );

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
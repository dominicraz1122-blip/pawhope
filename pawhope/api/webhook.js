import { getDatabase, isDatabaseConfigured } from "./_database.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {
    const callbackToken =
      req.headers["x-callback-token"];

    if (!process.env.XENDIT_WEBHOOK_TOKEN) {
      return res.status(500).json({ message: "Webhook authentication is not configured." });
    }

    if (callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const event = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

    console.log(
      "Xendit webhook received:",
      JSON.stringify(event, null, 2)
    );

    const statuses = {
      "payment.capture": "PAID",
      "payment.failure": "FAILED",
    };
    const status = statuses[event.event];

    if (status) {
      const payment = event.data || {};
      const referenceId = payment.reference_id;

      if (!referenceId) {
        return res.status(400).json({ message: "Missing payment reference." });
      }

      if (!isDatabaseConfigured()) {
        return res.status(200).json({
          received: true,
          persisted: false,
        });
      }

      const database = await getDatabase();
      const amount = Number(payment.capture_amount ?? payment.request_amount ?? payment.amount);
      const receiptNumber = status === "PAID"
        ? `PH-${referenceId.replace(/^PAWHOPE-/, "")}`
        : null;

      await database.execute(
        `INSERT INTO donation_transactions
          (reference_id, payment_request_id, payment_id, donor_name, amount, currency, status, receipt_number, paid_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, IF(? = 'PAID', CURRENT_TIMESTAMP, NULL))
         ON DUPLICATE KEY UPDATE
          payment_request_id = COALESCE(VALUES(payment_request_id), payment_request_id),
          payment_id = COALESCE(VALUES(payment_id), payment_id),
          amount = IF(VALUES(amount) > 0, VALUES(amount), amount),
          currency = COALESCE(VALUES(currency), currency),
          status = IF(status = 'PAID', status, VALUES(status)),
          receipt_number = IF(VALUES(status) = 'PAID', COALESCE(receipt_number, VALUES(receipt_number)), receipt_number),
          paid_at = IF(VALUES(status) = 'PAID', COALESCE(paid_at, CURRENT_TIMESTAMP), paid_at)`,
        [
          referenceId,
          payment.payment_request_id || null,
          payment.payment_id || null,
          payment.metadata?.donor_name || "Anonymous",
          Number.isFinite(amount) && amount > 0 ? amount : 0,
          payment.currency || "PHP",
          status,
          receiptNumber,
          status,
        ]
      );
    }

    return res.status(200).json({
      received: true,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Webhook error",
    });
  }
}
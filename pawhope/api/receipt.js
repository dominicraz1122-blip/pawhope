import { getDatabase, isDatabaseConfigured } from "./_database.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed." });
  }

  const referenceId = String(req.query?.reference_id || "");
  if (!/^PAWHOPE-[A-F0-9]{32}$/.test(referenceId)) {
    return res.status(400).json({ message: "Invalid receipt reference." });
  }

  if (!isDatabaseConfigured()) {
    return res.status(200).json({ databaseConfigured: false, receipt: null });
  }

  try {
    const database = await getDatabase();
    const [rows] = await database.execute(
      `SELECT reference_id, receipt_number, amount, currency, status, paid_at
       FROM donation_transactions WHERE reference_id = ? LIMIT 1`,
      [referenceId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Receipt not found." });
    }

    return res.status(200).json({ databaseConfigured: true, receipt: rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to load receipt." });
  }
}
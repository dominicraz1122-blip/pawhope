import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const referenceId = searchParams.get("reference_id");
  const [receipt, setReceipt] = useState(null);
  const [databaseConfigured, setDatabaseConfigured] = useState(true);
  const [receiptError, setReceiptError] = useState("");

  useEffect(() => {
    if (!referenceId) return undefined;

    let active = true;
    let timer;
    let attempts = 0;

    const loadReceipt = async () => {
      try {
        const response = await fetch(
          `/api/receipt?reference_id=${encodeURIComponent(referenceId)}`
        );
        const contentType = response.headers.get("content-type") || "";
        const result = contentType.includes("application/json")
          ? await response.json()
          : null;

        if (!result) {
          throw new Error("Receipt service is currently unavailable.");
        }
        if (!response.ok) throw new Error(result.message || "Receipt unavailable.");
        if (!active) return;

        if (result.databaseConfigured === false) {
          setDatabaseConfigured(false);
          setReceipt(null);
          setReceiptError("");
          return;
        }

        setDatabaseConfigured(true);
        setReceipt(result.receipt);
        setReceiptError("");
        if (result.receipt?.status === "PENDING" && attempts < 10) {
          attempts += 1;
          timer = setTimeout(loadReceipt, 3000);
        }
      } catch (error) {
        if (active) setReceiptError(error.message || "Unable to load receipt.");
      }
    };

    loadReceipt();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [referenceId]);

  const statusMessage = !databaseConfigured
    ? "Your PawHope donation payment was completed."
    : receipt?.status === "PAID"
      ? "Your PawHope donation payment was confirmed."
      : receipt?.status === "FAILED"
        ? "Your GCash payment was not completed."
        : "We are waiting for GCash to confirm your payment.";

  return (
    <div className="page payment-result">
      <div className="result-card">
        <div className="success-icon">
          ✓
        </div>

        <h1>Thank You! 🐾</h1>

        <p>{statusMessage}</p>

        {!databaseConfigured && referenceId && (
          <div className="receipt-box" aria-live="polite">
            <p>Reference: <strong>{referenceId}</strong></p>
          </div>
        )}

        {receipt?.status === "PAID" && (
          <div className="receipt-box" aria-live="polite">
            <p>Receipt: <strong>{receipt.receipt_number}</strong></p>
            <p>
              Amount: {receipt.currency} {Number(receipt.amount).toFixed(2)}
            </p>
          </div>
        )}
        {!referenceId && <p>Receipt reference was not provided.</p>}
        {receiptError && <p className="form-error" role="status">{receiptError}</p>}

        <p>
          Thank you for helping stray cats and dogs.
        </p>

        <Link to="/" className="btn">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default PaymentSuccess;
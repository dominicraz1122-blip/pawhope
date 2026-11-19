import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const referenceId = searchParams.get("reference_id");
  const [receipt, setReceipt] = useState(null);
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
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Receipt unavailable.");
        if (!active) return;

        setReceipt(result.receipt);
        setReceiptError("");
        if (result.receipt.status !== "PAID" && attempts < 10) {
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

  return (
    <div className="page payment-result">
      <div className="success-icon">
        ✓
      </div>

      <h1>Thank You! 🐾</h1>

      <p>
        {receipt?.status === "PAID"
          ? "Your PawHope donation payment was confirmed."
          : "We are waiting for GCash to confirm your payment."}
      </p>

      {receipt?.status === "PAID" && (
        <div aria-live="polite">
          <p>Receipt: <strong>{receipt.receipt_number}</strong></p>
          <p>
            Amount: {receipt.currency} {Number(receipt.amount).toFixed(2)}
          </p>
        </div>
      )}
      {!referenceId && <p>Receipt reference was not provided.</p>}
      {receiptError && <p role="status">{receiptError}</p>}

      <p>
        Thank you for helping stray cats and dogs.
      </p>

      <Link to="/" className="btn">
        Back to Home
      </Link>
    </div>
  );
}

export default PaymentSuccess;
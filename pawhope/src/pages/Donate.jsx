import { useState } from "react";

function Donate() {
  const [amount, setAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInitiatePayment = async (e) => {
    e.preventDefault();

    if (!amount || Number(amount) <= 0) {
      alert("Please enter a valid donation amount.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, donorName, email }),
      });

      const contentType = response.headers.get("content-type") || "";
      const result = contentType.includes("application/json")
        ? await response.json()
        : null;

      if (!result) {
        throw new Error(
          "Payment API is unavailable. Start the app with `npm run dev:vercel` (or `npm run dev`) and ensure the backend API is running."
        );
      }

      if (!response.ok || !result.paymentUrl) {
        throw new Error(result.message || "Unable to start your donation.");
      }

      window.location.assign(result.paymentUrl);
    } catch (error) {
      setError(error.message || "An error occurred while starting your donation.");
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">SUPPORT STRAY RESCUE</span>
        <h1>Donate to PawHope 🐾</h1>
        <p>
          Your donation can help provide food, medicine, shelter, and rescue
          support for stray cats and dogs.
        </p>
      </div>

      <form className="donation-form" onSubmit={handleInitiatePayment}>
        <label htmlFor="donor-name">Donor Name</label>
        <input
          id="donor-name"
          type="text"
          placeholder="Enter your name"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
        />

        <label htmlFor="donor-email">Email</label>
        <input
          id="donor-email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="donation-amount">Donation Amount (PHP)</label>
        <input
          id="donation-amount"
          type="number"
          min="1"
          max="100000"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />

        <div className="amount-buttons">
          {[100, 500, 1000].map((preset) => (
            <button
              key={preset}
              type="button"
              className={Number(amount) === preset ? "active" : ""}
              onClick={() => setAmount(preset)}
            >
              ₱{preset.toLocaleString()}
            </button>
          ))}
        </div>

        <div className="gcash-box">
          <h2>GCash Payment</h2>
          <p>
            Continue to GCash to securely complete your donation.
          </p>
          <div className="gcash-icon">💚</div>
          <p>
            Payment method: <strong>GCash</strong>
          </p>
        </div>

        <button type="submit" className="btn btn-submit" disabled={loading}>
          {loading ? "Connecting to GCash..." : "💚 Pay with GCash"}
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
    </div>
  );
}

export default Donate;
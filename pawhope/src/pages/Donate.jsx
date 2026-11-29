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
      <h1>Donate to PawHope 🐾</h1>

      <p>
        Your donation can help provide food, medicine, shelter, and rescue
        support for stray cats and dogs.
      </p>

      <form className="donation-form" onSubmit={handleInitiatePayment}>
        <label>Donor Name</label>
        <input
          type="text"
          placeholder="Enter your name"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
        />

        <label>Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Donation Amount</label>
        <input
          type="number"
          min="1"
          max="100000"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />

        <div className="amount-buttons">
          <button type="button" onClick={() => setAmount(100)}>
            ₱100
          </button>
          <button type="button" onClick={() => setAmount(500)}>
            ₱500
          </button>
          <button type="button" onClick={() => setAmount(1000)}>
            ₱1,000
          </button>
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

        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Connecting to GCash..." : "💚 Pay with GCash"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </div>
  );
}

export default Donate;
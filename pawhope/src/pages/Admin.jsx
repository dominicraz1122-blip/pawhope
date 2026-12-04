function Admin() {
  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">OVERVIEW</span>
        <h1>Admin Dashboard 🔐</h1>
        <p>Monitor donations, animal reports, and rescue funds.</p>
      </div>

      <div className="admin-cards">

        <div className="admin-card">
          <h2>0</h2>
          <p>Total Donations</p>
        </div>

        <div className="admin-card">
          <h2>0</h2>
          <p>Animal Reports</p>
        </div>

        <div className="admin-card">
          <h2>₱0</h2>
          <p>Total Funds</p>
        </div>

      </div>

      <div className="content-card">
        <h2>Donation Records</h2>
        <p>
          Donation records will appear here after the database
          is connected.
        </p>
      </div>

    </div>
  );
}

export default Admin;
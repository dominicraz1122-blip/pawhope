import { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/donate">Donate</Link>
          <Link to="/report">Report Animal</Link>
          <Link to="/about">About</Link>
        </div>

        <Link to="/" className="logo" aria-label="PawHope Home">
          <span className="logo-top">🐾 PAW</span>
          <span className="logo-bottom">HOPE</span>
        </Link>

        <div className="nav-right">
          <Link to="/donate" className="nav-cta">
            Donate Now
          </Link>
          <button
            type="button"
            className="nav-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="mobile-nav-drawer">
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/donate" onClick={() => setMenuOpen(false)}>Donate</Link>
          <Link to="/report" onClick={() => setMenuOpen(false)}>Report Animal</Link>
          <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>
        </div>
      )}
    </header>
  );
}

export default Navbar;
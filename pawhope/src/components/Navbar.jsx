import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <div className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/donate">Donate</NavLink>
          <NavLink to="/report">Report Animal</NavLink>
          <NavLink to="/about">About</NavLink>
        </div>

        <Link to="/" className="logo" aria-label="PawHope Home">
          <span className="logo-emblem" aria-hidden="true">
            <span className="logo-rule" />
            <svg
              className="logo-paw-svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <ellipse cx="6.2" cy="8.2" rx="1.9" ry="2.6" transform="rotate(-14 6.2 8.2)" />
              <ellipse cx="10.2" cy="5.4" rx="1.9" ry="2.7" transform="rotate(-4 10.2 5.4)" />
              <ellipse cx="14.4" cy="5.4" rx="1.9" ry="2.7" transform="rotate(6 14.4 5.4)" />
              <ellipse cx="18.1" cy="8.4" rx="1.8" ry="2.5" transform="rotate(16 18.1 8.4)" />
              <path d="M12 10.4c-3.1 0-5.6 2.5-5.6 5.2 0 1.8 1.2 3 2.8 3 1 0 1.8-.4 2.8-.4s1.8.4 2.8.4c1.6 0 2.8-1.2 2.8-3 0-2.7-2.5-5.2-5.6-5.2z" />
            </svg>
            <span className="logo-rule" />
          </span>
          <span className="logo-wordmark">PAWHOPE</span>
          <span className="logo-subtitle">ANIMAL SANCTUARY</span>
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
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/donate" onClick={() => setMenuOpen(false)}>Donate</NavLink>
          <NavLink to="/report" onClick={() => setMenuOpen(false)}>Report Animal</NavLink>
          <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>
        </div>
      )}
    </header>
  );
}

export default Navbar;
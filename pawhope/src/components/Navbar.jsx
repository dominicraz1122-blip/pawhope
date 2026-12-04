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
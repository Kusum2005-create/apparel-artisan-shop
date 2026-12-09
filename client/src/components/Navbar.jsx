import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount, toastMessage } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMobileOpen(false);
  };

  const currentCategory = new URLSearchParams(location.search).get("category") || "";

  return (
    <>
      <header className="navbar">
        <div className="navbar-container">
          {/* Logo / Brand */}
          <Link to="/" className="navbar-logo" onClick={() => setMobileOpen(false)}>
            <span className="logo-icon">🛍️</span>
            <span className="logo-text">Apparel Artisan</span>
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="mobile-toggle-btn"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>

          {/* Navigation Menu */}
          <nav className={`navbar-menu ${mobileOpen ? "open" : ""}`}>
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${location.pathname === "/" && !location.search ? "active" : ""}`}
            >
              Home
            </Link>

            <Link
              to="/?category=Women"
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${currentCategory === "Women" ? "active" : ""}`}
            >
              Women
            </Link>

            <Link
              to="/?category=Men"
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${currentCategory === "Men" ? "active" : ""}`}
            >
              Men
            </Link>

            <Link
              to="/?category=Accessories"
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${currentCategory === "Accessories" ? "active" : ""}`}
            >
              Accessories
            </Link>

            <Link
              to="/orders"
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${location.pathname === "/orders" ? "active" : ""}`}
            >
              My Orders
            </Link>

            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className={`nav-link cart-link ${location.pathname === "/cart" ? "active" : ""}`}
            >
              Cart
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            {/* Auth Section inside Menu */}
            <div className="nav-auth-section">
              {isAuthenticated ? (
                <div className="auth-user-box">
                  <span className="user-greeting">Hi, {user?.name?.split(" ")[0]}</span>
                  <button onClick={handleLogout} className="btn-logout">
                    Logout
                  </button>
                </div>
              ) : (
                <div className="auth-links-box">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-login-link"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-register-link"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="toast-message">
          {toastMessage}
        </div>
      )}
    </>
  );
}

export default Navbar;

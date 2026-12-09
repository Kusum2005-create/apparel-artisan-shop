import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

function Cart() {
  const { cart, loading, updateQty, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    street: "123 Main Street",
    city: "Kolkata",
    state: "West Bengal",
    zipCode: "700001",
    country: "India",
  });

  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isAuthenticated) {
    return (
      <div className="status-box">
        <h2>Please Login</h2>
        <p>You need to be logged in to view your cart and place orders.</p>
        <Link to="/login" className="btn-primary" style={{ marginTop: "12px", display: "inline-block" }}>
          Go to Login
        </Link>
      </div>
    );
  }

  if (loading && !cart) {
    return <div className="status-box">Loading cart...</div>;
  }

  const items = cart?.items || [];
  const total = items.reduce((sum, item) => sum + (item.price || 0) * (item.qty || 1), 0);

  const handleInputChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value,
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!address.street || !address.city || !address.state || !address.zipCode || !address.country) {
      setErrorMsg("Please fill in all address fields.");
      return;
    }

    try {
      setPlacingOrder(true);
      const res = await API.post("/orders", {
        shippingAddress: address,
      });

      await clearCart();
      navigate("/orders", { state: { newOrderId: res.data._id } });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Failed to place order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="status-box">
        <h2>Your Cart is Empty</h2>
        <p>You haven't added any products to your cart yet.</p>
        <Link to="/" className="btn-primary" style={{ marginTop: "12px", display: "inline-block" }}>
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1 className="page-heading">Shopping Cart ({items.length} items)</h1>

      <div className="cart-layout">
        {/* Cart Items List */}
        <div className="cart-items-container">
          {items.map((item) => {
            const prodId = item.product?._id || item.product;
            const img = item.product?.imageUrl || item.image;

            return (
              <div key={prodId || item._id} className="cart-item-row">
                <img
                  src={img}
                  alt={item.name}
                  className="cart-item-thumb"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=200&q=80";
                  }}
                />

                <div className="cart-item-info">
                  <h3 className="cart-item-title">{item.name}</h3>
                  <p className="cart-item-price">₹{item.price.toLocaleString("en-IN")} each</p>

                  <div className="cart-item-controls">
                    <div className="stepper-box">
                      <button
                        onClick={() => updateQty(prodId, item.qty - 1)}
                        className="btn-step-sm"
                      >
                        −
                      </button>
                      <span className="step-count-sm">{item.qty}</span>
                      <button
                        onClick={() => updateQty(prodId, item.qty + 1)}
                        className="btn-step-sm"
                      >
                        +
                      </button>
                    </div>

                    <span className="cart-item-subtotal">
                      Total: ₹{(item.price * item.qty).toLocaleString("en-IN")}
                    </span>

                    <button
                      onClick={() => removeFromCart(prodId)}
                      className="btn-remove-item"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary & Address Checkout */}
        <div className="cart-summary-container">
          <div className="summary-card">
            <h3>Order Summary</h3>
            <div className="summary-row total-row">
              <span>Total Payable:</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>

            <form onSubmit={handlePlaceOrder} className="checkout-form">
              <h4>Delivery Address</h4>

              <div className="form-group">
                <label>Street Address</label>
                <input
                  type="text"
                  name="street"
                  required
                  value={address.street}
                  onChange={handleInputChange}
                  placeholder="Street"
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={address.city}
                    onChange={handleInputChange}
                    placeholder="City"
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={address.state}
                    onChange={handleInputChange}
                    placeholder="State"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>PIN Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    required
                    value={address.zipCode}
                    onChange={handleInputChange}
                    placeholder="PIN Code"
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    name="country"
                    required
                    value={address.country}
                    onChange={handleInputChange}
                    placeholder="Country"
                  />
                </div>
              </div>

              {errorMsg && <p className="error-message">{errorMsg}</p>}

              <button
                type="submit"
                disabled={placingOrder}
                className="btn-checkout"
              >
                {placingOrder ? "Placing Order..." : `Place Order (₹${total.toLocaleString("en-IN")})`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;

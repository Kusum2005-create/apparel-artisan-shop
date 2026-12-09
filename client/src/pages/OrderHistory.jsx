import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const newOrderId = location.state?.newOrderId;

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get("/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load your orders.");
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="status-box">
        <h2>Please Login</h2>
        <p>You need to be logged in to view your orders.</p>
        <Link to="/login" className="btn-primary" style={{ marginTop: "12px", display: "inline-block" }}>
          Go to Login
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="status-box">Loading orders...</div>;
  }

  return (
    <div className="orders-page">
      {newOrderId && (
        <div className="order-success-banner">
          ✓ Order placed successfully! Order ID: <strong>#{newOrderId.slice(-8).toUpperCase()}</strong>
        </div>
      )}

      <h1 className="page-heading">My Orders ({orders.length})</h1>

      {error ? (
        <div className="status-box error">
          <p>{error}</p>
          <button onClick={fetchOrders} className="btn-primary" style={{ marginTop: "12px" }}>
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="status-box">
          <p>You haven't placed any orders yet.</p>
          <Link to="/" className="btn-primary" style={{ marginTop: "12px", display: "inline-block" }}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const dateStr = new Date(order.orderDate || order.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });

            return (
              <div key={order._id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <span className="order-code">Order #{order._id.slice(-8).toUpperCase()}</span>
                    <span className="order-date">• Placed on {dateStr}</span>
                  </div>
                  <span className={`status-pill status-${(order.status || "Pending").toLowerCase()}`}>
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="order-card-items">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="order-item-row">
                      <span>{item.product?.name || "Product"}</span>
                      <span>
                        {item.quantity} × ₹{item.priceAtPurchase?.toLocaleString("en-IN")} = ₹{(item.quantity * item.priceAtPurchase).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-card-footer">
                  <div className="order-delivery-address">
                    <strong>Delivery Address:</strong>{" "}
                    {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.zipCode}
                  </div>
                  <div className="order-total-sum">
                    Total: <strong>₹{order.totalAmount?.toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default OrderHistory;

import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProduct();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get(`/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      console.error(err);
      setError("Product not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/product/${id}` } });
      return;
    }

    try {
      setAdding(true);
      await addToCart(product._id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="status-box">Loading product details...</div>;
  }

  if (error || !product) {
    return (
      <div className="status-box">
        <p>{error || "Product not found."}</p>
        <Link to="/" className="btn-primary" style={{ marginTop: "12px", display: "inline-block" }}>
          ← Back to Home
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.countInStock <= 0;

  return (
    <div className="product-details-container">
      <Link to="/" className="btn-back-link">
        ← Back to All Products
      </Link>

      <div className="details-card">
        {/* Left Column: Image */}
        <div className="details-image-box">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="details-image"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80";
            }}
          />
        </div>

        {/* Right Column: Meta & Actions */}
        <div className="details-content-box">
          <span className="details-category-pill">{product.category}</span>
          <h1 className="details-title">{product.name}</h1>
          <p className="details-brand">Brand: {product.brand || "Apparel Artisan"}</p>

          <p className="details-price">₹{product.price.toLocaleString("en-IN")}</p>

          <div className="details-stock-row">
            {isOutOfStock ? (
              <span className="stock-tag out">Out of Stock</span>
            ) : (
              <span className="stock-tag in">In Stock ({product.countInStock} available)</span>
            )}
          </div>

          <div className="details-description">
            <h4>Description</h4>
            <p>{product.description}</p>
          </div>

          {!isOutOfStock && (
            <div className="details-action-row">
              <div className="quantity-stepper">
                <label>Qty:</label>
                <div className="stepper-box">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    className="btn-step"
                  >
                    −
                  </button>
                  <span className="step-count">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(product.countInStock, q + 1))}
                    disabled={qty >= product.countInStock}
                    className="btn-step"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={adding}
                className={`btn-add-detail ${added ? "added" : ""}`}
              >
                {added ? "✓ Added to Cart" : adding ? "Adding..." : "Add to Cart"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;

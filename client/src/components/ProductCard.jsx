import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);
      await addToCart(product._id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const isOutOfStock = product.countInStock <= 0;

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`} className="card-image-link">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="card-image"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=400&q=80";
          }}
        />
      </Link>

      <div className="card-content">
        <span className="card-category-tag">{product.category}</span>
        <Link to={`/product/${product._id}`} className="card-title-link">
          <h3 className="card-title">{product.name}</h3>
        </Link>
        <p className="card-price">₹{product.price.toLocaleString("en-IN")}</p>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || adding}
          className={`btn-add-cart ${isOutOfStock ? "disabled" : ""} ${added ? "added" : ""}`}
        >
          {isOutOfStock ? "Out of Stock" : added ? "✓ Added" : adding ? "Adding..." : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../api/axios";
import ProductCard from "../components/ProductCard";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "All";
  const activeSearch = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(activeSearch);

  const categories = ["All", "Women", "Men", "Accessories"];

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get("/products");
      setProducts(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load products. Please check if the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (cat) => {
    const params = new URLSearchParams(searchParams);
    if (cat === "All") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    setSearchParams(params);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchInput.trim()) {
      params.set("search", searchInput.trim());
    } else {
      params.delete("search");
    }
    setSearchParams(params);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    const params = new URLSearchParams(searchParams);
    params.delete("search");
    setSearchParams(params);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchCategory =
        activeCategory === "All" ||
        item.category?.toLowerCase() === activeCategory.toLowerCase();
      const matchSearch =
        !activeSearch.trim() ||
        item.name?.toLowerCase().includes(activeSearch.toLowerCase().trim()) ||
        item.description?.toLowerCase().includes(activeSearch.toLowerCase().trim()) ||
        item.category?.toLowerCase().includes(activeSearch.toLowerCase().trim());
      return matchCategory && matchSearch;
    });
  }, [products, activeCategory, activeSearch]);

  return (
    <div className="home-page">
      {/* Category Navigation Bar & Search on Home Page */}
      <div className="home-nav-toolbar">
        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`category-tab-btn ${activeCategory === cat ? "active" : ""}`}
            >
              {cat === "All" ? "All Products" : cat}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="search-form">
          <input
            type="text"
            placeholder="Search products..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="search-input"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="btn-clear-search"
              title="Clear search"
            >
              ✕
            </button>
          )}
          <button type="submit" className="btn-search-submit">
            Search
          </button>
        </form>
      </div>

      {/* Applied Filter / Count Indicator */}
      <div className="results-info-bar">
        <span>
          Showing <strong>{filteredProducts.length}</strong> products
          {activeCategory !== "All" && ` in ${activeCategory}`}
          {activeSearch && ` matching "${activeSearch}"`}
        </span>

        {(activeCategory !== "All" || activeSearch) && (
          <button
            onClick={() => {
              setSearchParams({});
              setSearchInput("");
            }}
            className="btn-reset-filter"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Product Grid Area */}
      {loading ? (
        <div className="status-box">Loading products...</div>
      ) : error ? (
        <div className="status-box error">
          <p>{error}</p>
          <button onClick={fetchProducts} className="btn-primary" style={{ marginTop: "12px" }}>
            Retry
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="status-box">
          <p>No products found matching your filter.</p>
          <button
            onClick={() => {
              setSearchParams({});
              setSearchInput("");
            }}
            className="btn-primary"
            style={{ marginTop: "12px" }}
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;

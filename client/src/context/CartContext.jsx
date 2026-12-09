import { createContext, useContext, useState, useEffect, useCallback } from "react";
import API from "../api/axios";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    try {
      setLoading(true);
      const { data } = await API.get("/cart");
      setCart(data);
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, qty = 1) => {
    if (!isAuthenticated) {
      throw new Error("Please login to add items to your cart");
    }
    try {
      const { data } = await API.post("/cart/add", { productId, qty });
      setCart(data);
      showToast("Item added to cart!");
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to add item to cart";
      showToast(msg);
      throw new Error(msg);
    }
  };

  const updateQty = async (productId, qty) => {
    if (!isAuthenticated) return;
    try {
      const { data } = await API.put(`/cart/update/${productId}`, { qty });
      setCart(data);
    } catch (err) {
      console.error("Error updating cart quantity:", err);
      showToast("Failed to update quantity");
    }
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) return;
    try {
      const { data } = await API.delete(`/cart/remove/${productId}`);
      setCart(data);
      showToast("Item removed from cart");
    } catch (err) {
      console.error("Error removing from cart:", err);
      showToast("Failed to remove item");
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await API.delete("/cart/clear");
      setCart(data);
    } catch (err) {
      console.error("Error clearing cart:", err);
    }
  };

  const cartCount = cart?.items
    ? cart.items.reduce((sum, item) => sum + item.qty, 0)
    : 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        loading,
        toastMessage,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        fetchCart,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

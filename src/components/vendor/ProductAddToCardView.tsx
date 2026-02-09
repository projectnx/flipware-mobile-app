import React, { useEffect, useLayoutEffect, useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";

const AmazonStyleCart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingItemId, setLoadingItemId] = useState(null);
  const { user, isLoading } = useAuth();

  // ✅ Fetch cart items
  const GetAddToCartItem = async () => {
    try {
      setLoading(true);
      const response = await apiService.AddToCartProductList();
      const cartItems = response?.data || [];
      setCart(cartItems);
      sessionStorage.setItem("cartCount", cartItems.length.toString());
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Error fetching cart items:", error.message || error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    GetAddToCartItem();

  }, [])

  // ✅ Update quantity
  const handleAddToCart = async (productId, quantity) => {
    try {
      setLoadingItemId(productId);
      if (!Number.isInteger(quantity) || quantity < 0) {
        showError("Invalid quantity.");
        return;
      }
      const data = { productId, quantity };
      const response = await apiService.AddToCartProdcut(data);
      if (response?.statusCode === 200) {
        showSuccess("Cart updated successfully!");
        GetAddToCartItem();
      } else {
        showError("Failed to update cart.");
      }
    } catch (error) {
      showError("Error updating cart: " + error.message);
    } finally {
      setLoadingItemId(null);
    }
  };

  // ✅ Remove item
  const removeItem = async (id) => {
    try {
      setLoadingItemId(id);
      const response = await apiService.AddToCardDelete(id);
      if (response?.statusCode) {
        showSuccess("Item removed from cart!");
        GetAddToCartItem();
      } else {
        showError("Failed to remove item.");
      }
    } catch (error) {
      showError("Error removing item: " + error.message);
    } finally {
      setLoadingItemId(null);
    }
  };

  // ✅ Calculate total
  const total = cart.reduce(
    (sum, item) => sum + (item.totalPrice || item.subTotalPrice || 0),
    0
  );
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const convertedTotal = total * user?.currentConversionRate;

  return (
    <div className="w-full bg-gray-50 min-h-screen p-6 flex flex-col lg:flex-row gap-8">
      {/* 🛒 Cart Items */}
      <div className="flex-1">
        <h2 className="text-2xl font-semibold text-gray-800 mb-5 dark:text-white">
          Shopping Cart ({totalQuantity})
        </h2>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex animate-pulse bg-white p-4 rounded-2xl shadow"
              >
                <div className="w-28 h-28 bg-gray-200 rounded-lg"></div>
                <div className="flex-1 ml-5 space-y-3">
                  <div className="w-2/3 h-4 bg-gray-200 rounded"></div>
                  <div className="w-1/3 h-4 bg-gray-200 rounded"></div>
                  <div className="w-20 h-6 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : cart.length > 0 ? (
          cart.map((item) => (
            <div
  key={item.id}
  className="
    bg-white rounded-2xl border border-gray-200
    shadow-sm hover:shadow-md transition
    mb-5 overflow-hidden
    flex flex-col sm:flex-row
  "
>
  {/* Product Image */}
  <div
    className="
      w-full h-56
      sm:w-56 sm:h-72
      bg-gray-100
      overflow-hidden
    "
  >
    <img
      src={`${BASE_URL}/${item?.productImage}`}
      alt={item.productName}
      className="w-full h-full object-cover"
    />
  </div>

  {/* Product Info */}
  <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
    <div>
      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
        {item.productName}
      </h3>

      <div className="space-y-2 text-sm text-gray-700">

        <div className="flex justify-between">
          <span>Unit Price</span>
          <span className="font-medium">
            {user?.currencySymbol} {item.unitPrice?.toLocaleString() || 0}
          </span>
        </div>

        <div className="flex justify-between">
          <span>Courier</span>
          <span>
            {user?.currencySymbol} {item.courierCharge?.toLocaleString() || 0}
          </span>
        </div>

        <div className="flex justify-between">
          <span>Extra</span>
          <span>
            {user?.currencySymbol} {item.extraCharge?.toLocaleString() || 0}
          </span>
        </div>

        <div className="flex justify-between">
          <span>Tax</span>
          <span>
            {user?.currencySymbol} {item.taxAmount?.toLocaleString() || 0}
          </span>
        </div>

        <hr className="my-2" />
      </div>
    </div>

    {/* Bottom Section */}
    <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

      {/* Quantity */}
      <div className="flex items-center border rounded-lg bg-gray-50 w-fit">
        <button className="px-3 py-2">−</button>

        <span className="px-4 py-2 font-medium">
          {item.quantity}
        </span>

        <button className="px-3 py-2">+</button>
      </div>

      {/* Price Summary */}
      <div className="text-left space-y-1">
        <p className="text-sm">
          Subtotal:
          <span className="ml-1 font-semibold">
            {user?.currencySymbol} {item.subTotalPrice?.toLocaleString()}
          </span>
        </p>

        <p className="text-base font-bold text-green-600">
          Total: {user?.currencySymbol} {item.totalPrice?.toLocaleString()}
        </p>

        {user?.currencySymbol !== user?.MainCurrencySymbol && (
          <div className="text-xs inline-block bg-blue-50 text-blue-700 px-2 py-1 rounded">
            ≈ {user?.MainCurrencySymbol}{" "}
            {Number(item.convertedTotalPrice).toFixed(2)}
          </div>
        )}

        <button className="flex items-center text-sm text-red-500 mt-1">
          <Trash2 className="w-4 h-4 mr-1" />
          Remove
        </button>
      </div>
    </div>
  </div>
</div>

          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-full max-w-md bg-white text-gray-600 p-8 rounded-2xl shadow text-center">
              <p className="text-xl font-medium">🛒 Your cart is empty</p>
              <p className="text-sm mt-2 text-gray-500">
                Add items to your cart to see them here.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 💳 Order Summary */}
      {!loading && cart.length > 0 && (
        <div className="w-full lg:w-80 bg-white rounded-2xl shadow-lg border border-gray-200 p-6 h-fit sticky top-6 self-start">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 dark:text-white">
            Order Summary
          </h3>

          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex justify-between">
              <span>Items :</span>
              <span>{totalQuantity.toLocaleString()}</span>
            </div>
          </div>

          <hr className="my-4" />

          <div className="flex flex-col gap-1 font-semibold text-gray-900 dark:text-gray-100">

            {/* Main Total Row */}
            <div className="flex justify-between items-center text-lg">
              <span>Total:</span>
              <span>
                {user?.currencySymbol} {total.toLocaleString()}
              </span>
            </div>

            {/* {user?.MainCurrencySymbol} Converted Price (Only if different currency) */}
            {user?.currencySymbol !== user?.MainCurrencySymbol && (
              <div className="flex justify-end">
                <div
                  className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/40 
        text-blue-700 dark:text-blue-300 rounded-md inline-block"
                >
                  ≈ {user?.MainCurrencySymbol}{" "}
                  <span className="font-semibold">
                    {Number(convertedTotal)
                      .toFixed(2)
                      .toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>


          <button className="mt-5 w-full bg-yellow-400 hover:bg-yellow-500 text-black py-2 rounded-lg font-semibold transition">
            Proceed to Buy
          </button>
        </div>
      )}
    </div>
  );
};

export default AmazonStyleCart;

import React, { useEffect, useLayoutEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Loader2, ShoppingCart, ShoppingBag } from "lucide-react";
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
      localStorage.setItem("cartCount", cartItems.length.toString());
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
    <div className="w-full bg-gray-50 dark:bg-gray-900 min-h-screen p-3.5 sm:p-6 flex flex-col lg:flex-row gap-5 sm:gap-8">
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
              className="flex flex-col sm:flex-row bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 mb-5 overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* Product Image */}
              <div className="w-full sm:w-56 h-52 sm:h-72 bg-gray-100 dark:bg-gray-700 sm:rounded-xl overflow-hidden shadow-md shrink-0">
                <img
                  src={`${BASE_URL}/${item?.productImage}`}
                  alt={item.productName}
                  className="w-full h-full object-cover"
                />
              </div>


              {/* Product Info */}
              <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white hover:text-blue-700 transition-colors ">
                    {item.productName}
                  </h3>

                  <div className="mt-3 w-full space-y-2 text-sm text-gray-700 dark:text-gray-300">

                    {/* UNIT PRICE */}
                    <div className="flex justify-between">
                      <span>Unit Price:</span>
                      <span>
                        {user?.currencySymbol} {item.unitPrice?.toLocaleString() || 0}
                        {item.convertedUnitPrice ? (
                          <span className="ml-2 text-xs text-green-600">
                            ({user?.MainCurrencySymbol} {item.convertedUnitPrice?.toLocaleString()})
                          </span>
                        ) : null}
                      </span>
                    </div>

                    {/* COURIER */}
                    <div className="flex justify-between">
                      <span>Courier Charge:</span>
                      <span>
                        {user?.currencySymbol} {item.courierCharge?.toLocaleString() || 0}
                        {item.convertedCourierCharge ? (
                          <span className="ml-2 text-xs text-green-600">
                            ({user?.MainCurrencySymbol} {item.convertedCourierCharge?.toLocaleString()})
                          </span>
                        ) : null}
                      </span>
                    </div>

                    {/* EXTRA */}
                    <div className="flex justify-between">
                      <span>Extra Charge:</span>
                      <span>
                        {user?.currencySymbol} {item.extraCharge?.toLocaleString() || 0}
                        {item.convertedExtraCharge ? (
                          <span className="ml-2 text-xs text-green-600">
                            ({user?.MainCurrencySymbol} {item.convertedExtraCharge?.toLocaleString()})
                          </span>
                        ) : null}
                      </span>
                    </div>

                    {/* TAX */}
                    <div className="flex justify-between">
                      <span>Tax Amount:</span>
                      <span>
                        {user?.currencySymbol} {item.taxAmount?.toLocaleString() || 0}
                        {item.convertedTaxAmount ? (
                          <span className="ml-2 text-xs text-green-600">
                            ({user?.MainCurrencySymbol} {item.convertedTaxAmount?.toLocaleString()})
                          </span>
                        ) : null}
                      </span>
                    </div>

                    <hr className="border-gray-300 dark:border-gray-600" />



                  </div>

                </div>

                {/* Quantity Controls */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border rounded-lg bg-gray-50">
                    {item.quantity > 1 ? (
                      <button
                        onClick={() =>
                          handleAddToCart(item.productId, item.quantity - 1)
                        }
                        disabled={loadingItemId === item.productId}
                        className="px-3 py-2 hover:bg-gray-100"
                      >
                        −
                      </button>
                    ) : (
                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={loadingItemId === item.productId}
                        className="px-3 py-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <span className="px-4 py-2 text-gray-800 dark:text-white">
                      {loadingItemId === item.productId ? (
                        <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                      ) : (
                        item.quantity
                      )}
                    </span>

                    <button
                      onClick={() =>
                        handleAddToCart(item.productId, item.quantity + 1)
                      }
                      disabled={loadingItemId === item.productId}
                      className="px-3 py-2 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex flex-col items-start text-left space-y-2">

                    {/* Subtotal */}
                    <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                      Sub-total:{" "}
                      <span className="text-gray-800 dark:text-white">
                        {user?.currencySymbol} {item.subTotalPrice?.toLocaleString()}
                      </span>
                    </p>

                    {/* Total */}
                    <div className="flex flex-col gap-1 text-left">
                      {/* Total Price */}
                      <div className="flex items-center gap-2">
                        <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                          Total:
                        </p>

                        <span className="text-green-600 dark:text-green-400 text-lg font-bold">
                          {user?.currencySymbol} {item.totalPrice?.toLocaleString()}
                        </span>


                      </div>

                      {/* {user?.MainCurrencySymbol} Converted Price */}
                      {user?.currencySymbol !== user?.MainCurrencySymbol && (
                        <div className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/40 
                    text-blue-700 dark:text-blue-300 rounded-md inline-block">
                          ≈ {user?.MainCurrencySymbol}{" "}
                          <span className="font-semibold">
                            {Number(item.convertedTotalPrice)
                              .toFixed(2)
                              .toLocaleString()}

                          </span>
                        </div>
                      )}
                    </div>



                    {/* {user?.MainCurrencySymbol} Conversion */}


                    {/* Remove Button */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="flex items-center text-sm text-red-500 hover:text-red-600 transition mt-1"
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Remove
                    </button>
                  </div>


                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-10 sm:p-14 text-center max-w-lg mx-auto my-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <ShoppingCart className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Your Cart is Empty</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">
              You haven't added any products to your cart yet. Browse our product catalog to get started.
            </p>
            <Link
              to="/vendor/product"
              className="inline-flex items-center gap-2 px-5 py-2.5 mt-6 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              Browse Products
            </Link>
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

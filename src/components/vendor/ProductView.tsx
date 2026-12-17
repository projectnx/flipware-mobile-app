import React, { useEffect, useRef, useState } from "react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import {
  ChevronDown,
  ChevronLeftIcon,
  ChevronRightIcon,
  Loader2,
  PackageSearch,
  PackageX,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { ProductCardSkeleton } from "../../services/ProductCardSkeleton";

const ProductManagement = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [mainImage, setMainImage] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loadingAddTo, setLoadingAddTo] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize] = useState(12);
  const [totalCount, setTotalCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const maxQty = selectedProduct?.stockQuantity || 0;
  const [showCounters, setShowCounters] = useState({});
  const [count, setCount] = useState(1);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [productQtyMap, setProductQtyMap] = useState({});
  const [loadingMap, setLoadingMap] = useState({}); // ✅ individual product loading
  const { user } = useAuth();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // ✅ FIXED CART STATE SETUP

  // ✅ Add to cart function
  const handleAddToCart = async (product, quantity) => {
    if (loadingAddTo) return;

    try {
      setLoadingMap((prev) => ({ ...prev, [product.id]: true }));
      const data = {
        productId: product.id,
        quantity: quantity,
      };

      const response = await apiService.AddToCartProdcut(data);

      if (response?.statusCode === 200) {
        // ✅ Update local cart state immediately for UI refresh
        setCartItems((prev) => {
          const existing = prev.find((item) => item.productId === product.id);
          if (existing) {
            return prev.map((item) =>
              item.productId === product.id ? { ...item, quantity } : item,
            );
          } else {
            return [...prev, { productId: product.id, quantity }];
          }
        });

        showSuccess("Product added to cart successfully!");
        localStorage.setItem("cartCount", "true");
        window.dispatchEvent(new Event("cartUpdated"));
      } else {
        showError(response?.message || "Failed to add product to cart.");
      }
    } catch (error) {
      showError("An error occurred while adding to cart.");
    } finally {
      setLoadingMap((prev) => ({ ...prev, [product.id]: false }));
    }
  };

  // ✅ Remove item function
  const removeItem = async (productId) => {
    try {
      setLoadingAddTo(true);
      const response = await apiService.AddToCardDelete(productId);

      if (response?.statusCode) {
        setCartItems((prev) =>
          prev.filter((item) => item.productId !== productId),
        );

        showSuccess("Item removed from cart!");
        localStorage.setItem("cartCount", "true");
        window.dispatchEvent(new Event("cartUpdated"));
      } else {
        showError("Failed to remove item.");
      }
    } catch {
      showError("Error while removing item.");
    } finally {
      setLoadingAddTo(false);
    }
  };

  const increaseQty = async (e, product) => {
    e.stopPropagation();

    const existing = cartItems.find((item) => item.productId === product.id);
    const newQty = existing ? existing.quantity + 1 : 1;
    await handleAddToCart(product, newQty);
  };

  // ✅ Decrease Quantity (per product)
  const decreaseQty = async (e, product) => {
    e.stopPropagation();
    const existing = cartItems.find((item) => item.productId === product.id);
    if (!existing) return;
    if (existing.quantity === 1) {
      await removeItem(product.id);
    } else {
      const newQty = existing.quantity - 1;
      await handleAddToCart(product, newQty);
    }
  };

  // Update arrow visibility
  const updateScrollButtons = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, offsetWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft + offsetWidth < scrollWidth - 1);
    }
  };

  const calculateTotal = () => {
    if (!selectedProduct?.price || quantity <= 0) return 0; // No calculation if quantity is 0

    const basePrice = selectedProduct.price * quantity;
    const tax = selectedProduct.taxAmount || 0;
    const courier = selectedProduct.courierCharge || 0;
    const extra = selectedProduct.extraCharge || 0;

    return basePrice + tax + courier + extra;
  };

  const handleQuantityChange = (e) => {
    let value = e.target.value;

    // Remove non-digit characters
    value = value.replace(/\D/g, "");

    // Remove leading zeros
    value = value.replace(/^0+(?=\d)/, "");

    // Convert to number, default to 0 if empty
    const quantityNumber = value ? parseInt(value, 10) : "";

    // Set quantity

    // Show error if quantity exceeds stock
    if (quantityNumber > maxQty) {
      showError(`Quantity cannot exceed available stock (${maxQty})`);
    } else {
      setQuantity(quantityNumber);
    }
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [selectedProduct]);

  const handleScroll = () => {
    updateScrollButtons();
  };

  const scrollThumbnails = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 100;
    const newScrollPos =
      direction === "left"
        ? Math.max(scrollRef.current.scrollLeft - scrollAmount, 0)
        : Math.min(
            scrollRef.current.scrollLeft + scrollAmount,
            scrollRef.current.scrollWidth - scrollRef.current.offsetWidth,
          );

    scrollRef.current.scrollTo({ left: newScrollPos, behavior: "smooth" });
    setCanScrollLeft(newScrollPos > 0);
    setCanScrollRight(
      newScrollPos + scrollRef.current.offsetWidth <
        scrollRef.current.scrollWidth - 1,
    );
  };

  const toggleCategory = (id: string) => {
    if (id === "all") {
      setCategoryFilter((prev) =>
        prev.length === categories.length ? [] : categories.map((c) => c.id),
      );
    } else {
      setCategoryFilter((prev) =>
        prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
      );
      setShowDropdown(false);
    }
  };

  const buttonLabel =
    categoryFilter.length === 0
      ? "Select Categories"
      : categoryFilter.length === categories.length
        ? "All Categories"
        : `${categoryFilter.length} selected`;

  const totalPages = Math.ceil(totalCount / pageSize);

  useEffect(() => {
    GetCategoriesList();
  }, []);

  useEffect(() => {
    GetProductList();
  }, [pageNumber, searchTerm, categoryFilter, statusFilter]);

  const GetCategoriesList = async () => {

    const filters: any = {};
     filters.SortColumn = "id";
    try {
      const response = await apiService.getProductCatelogList();
      setCategories(response?.data || []);
    } catch (error: any) {
      console.error("Error fetching categories:", error.message || error);
    }
  };

  const GetProductList = async () => {
    setLoading(true);
    try {
      const filters: any = { PageNumber: pageNumber, PageSize: pageSize };
      if (categoryFilter.length > 0) filters.CategoryIds = categoryFilter;
      if (statusFilter !== "all") filters.Status = statusFilter;
      if (searchTerm) filters.Search = searchTerm.trim();

      const response = await apiService.getProductList(filters);
      setProducts(response?.data?.items || response?.data || []);
      setTotalCount(response?.data?.totalCount || response?.data?.length || 0);
    } catch (error: any) {
      showError(error.message || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (product: any) => {
    setSelectedProduct(product);
    setMainImage(product.images?.[0]?.imageUrl || product.imageUrl || "");
    setShowDetailModal(true);
  };

  const handlePurchase = (product: any) =>
    alert(`Proceed to purchase ${product.name}`);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
          <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-1">
            Browse through our product catalog and make your purchase with ease.
          </p>
        </div>
      </div>

      {/* Persistent Filters & Search Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-3.5 sm:p-4 transition-all">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPageNumber(1);
              }}
              className="w-full pl-10 pr-9 py-2 dark:text-white dark:bg-gray-700/80 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm outline-none transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setPageNumber(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="relative w-full sm:w-64" ref={dropdownRef}>
            <button
              type="button"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700/80 text-gray-800 dark:text-gray-200 text-left text-sm flex items-center justify-between focus:ring-2 focus:ring-blue-500 transition"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <span className="truncate">{buttonLabel}</span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform ${showDropdown ? "rotate-180" : ""}`}
              />
            </button>

            {showDropdown && (
              <div className="absolute z-20 w-full mt-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg shadow-lg max-h-60 overflow-y-auto py-1">
                <label className="flex items-center px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-800 dark:text-gray-200 font-medium border-b border-gray-100 dark:border-gray-700">
                  <input
                    type="checkbox"
                    checked={categoryFilter.length === categories.length && categories.length > 0}
                    onChange={() => toggleCategory("all")}
                    className="mr-2 rounded text-blue-600 focus:ring-blue-500"
                  />
                  All Catalogs
                </label>

                {categories.map((cat) => (
                  <label
                    key={cat.id}
                    className="flex items-center px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-700 dark:text-gray-300"
                  >
                    <input
                      type="checkbox"
                      checked={categoryFilter.includes(cat.id)}
                      onChange={() => toggleCategory(cat.id)}
                      className="mr-2 rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="truncate">{cat.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Reset Filters Button */}
          {(searchTerm || categoryFilter.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter([]);
                setPageNumber(1);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg border border-gray-200 dark:border-gray-700 transition"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content: Skeleton vs Empty State vs Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-7">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-10 sm:p-16 text-center">
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-xs">
            {searchTerm || categoryFilter.length > 0 ? (
              <PackageSearch className="w-10 h-10" />
            ) : (
              <PackageX className="w-10 h-10" />
            )}
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {searchTerm || categoryFilter.length > 0
              ? "No Products Found"
              : "No Products Available"}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto mt-2 leading-relaxed">
            {searchTerm || categoryFilter.length > 0
              ? "We couldn't find any products matching your search or filters. Try adjusting your query or resetting filters."
              : "There are currently no products available in the catalog. New inventory and products will appear here once added."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            {searchTerm || categoryFilter.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setCategoryFilter([]);
                  setPageNumber(1);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Reset All Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => GetProductList()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 text-sm font-medium rounded-xl transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh Products
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {products.map((product) => {
                const cartProduct = cartItems.find(
                  (item) => item.productId === product.id,
                );
                const productQty = cartProduct ? cartProduct.quantity : 1;

                return (
                  <div
                    key={product.id}
                    className="group bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 dark:border-gray-700 hover:border-blue-400 active:scale-[0.99]"
                  >
                    <div
                      onClick={() => handleCardClick(product)}
                      className="relative w-full h-44 sm:h-56 flex items-center justify-center bg-gray-50 dark:bg-gray-900 overflow-hidden"
                    >
                      <img
                        src={`${BASE_URL}/${product.images?.[0]?.imageUrl || product.imageUrl}`}
                        alt={product.name}
                        className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-105"
                      />
                      {product.stockQuantity === 0 && (
                        <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-semibold hover:text-blue-700 text-gray-900 dark:text-gray-100 truncate">
                        {product.name}
                      </h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 truncate">
                        Code: {product.code}
                      </p>
                      <p className="text-xl font-bold text-blue-700 dark:text-yellow-400 mt-2">
                        {product.price
                          ? `${user?.currencySymbol} ${product.price}`
                          : ""}
                      </p>
                      {user?.currencySymbol !== user?.MainCurrencySymbol && (
                        <p className="text-blue-600 dark:text-blue-400 text-xs">
                          ≈ {user?.MainCurrencySymbol}{" "}
                          <span className="font-semibold">
                            {product?.convertedPrice
                              .toFixed(2)
                              .toLocaleString()}
                          </span>
                        </p>
                      )}

                      {product.stockQuantity > 0 && (
                        <p className="text-green-600 dark:text-green-400 text-xs mt-1">
                          In Stock ({product.stockQuantity})
                        </p>
                      )}

                      {product.stockQuantity !== 0 && (
                        <div className="flex gap-3 mt-4 justify-end">
                          {!showCounters[product.id] ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowCounters((prev) => ({
                                  ...prev,
                                  [product.id]: true,
                                }));
                                increaseQty(e, product);
                              }}
                              disabled={loadingMap[product.id]}
                              className={`${
                                loadingMap[product.id]
                                  ? "opacity-50 cursor-not-allowed"
                                  : ""
                              } bg-blue-600 hover:bg-blue-700 text-white w-11 h-11 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105`}
                              title="Add to Cart"
                            >
                              {loadingMap[product.id] ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                              ) : (
                                <ShoppingCart size={20} />
                              )}
                            </button>
                          ) : (
                            <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-lg px-4 py-2 transition-all duration-300 ease-in-out transform scale-105">
                              {/* Decrease or Delete */}
                              <button
                                onClick={(e) => decreaseQty(e, product)}
                                disabled={loadingMap[product.id]}
                                className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-all"
                              >
                                {productQty === 1 ? (
                                  <Trash2 size={14} className="text-red-500" />
                                ) : (
                                  <span className="text-lg font-semibold text-gray-700 dark:text-gray-200">
                                    −
                                  </span>
                                )}
                              </button>

                              {/* Quantity or Loader */}
                              <div className="relative w-6 h-6 flex items-center justify-center">
                                {loadingMap[product.id] ? (
                                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                                ) : (
                                  <span className="text-gray-900 dark:text-white font-semibold text-base select-none">
                                    {productQty}
                                  </span>
                                )}
                              </div>

                              {/* Increase */}
                              <button
                                onClick={(e) => increaseQty(e, product)}
                                disabled={loadingMap[product.id]}
                                className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-all"
                              >
                                <span className="text-lg font-semibold text-gray-700 dark:text-gray-200">
                                  +
                                </span>
                              </button>
                            </div>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePurchase(product);
                            }}
                            className="bg-green-500 hover:bg-green-600 text-white p-2.5 w-10 h-10 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Buy Now"
                          >
                            <ShoppingBag size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap justify-center mt-8 gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setPageNumber(page)}
                      className={`px-4 py-2 rounded-full font-medium transition-all ${
                        page === pageNumber
                          ? "bg-blue-600 text-white shadow-md"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-blue-500 hover:text-white"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>
            )}
          </>
        )}

        {/* Detail Modal */}
        {showDetailModal && selectedProduct && (
          <div className="fixed inset-0 z-50 flex justify-center items-end sm:items-center bg-black/50 sm:p-4">
            <div className="bg-white dark:bg-gray-800 dark:border dark:border-gray-700 rounded-t-[28px] sm:rounded-2xl shadow-xl w-full max-w-5xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto animate-fadeIn pb-[env(safe-area-inset-bottom)]">
                <div className="mx-auto mt-3 mb-1 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
                {/* Header */}
                <div className="flex justify-between items-center border-b dark:border-gray-700 px-4 sm:px-6 py-3.5 sm:py-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white pr-4 truncate">
                    {selectedProduct.name}
                  </h2>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white rounded-lg"
                  >
                    ✕
                  </button>
                </div>

                {/* Body */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 p-4 sm:p-6">
                  {/* Left Side - Image Preview */}
                  <div className="flex flex-col items-center">
                    <div className="border dark:border-gray-700 rounded-xl bg-gray-100 dark:bg-gray-900 w-full flex justify-center items-center">
                      <img
                        src={`${BASE_URL}/${mainImage}`}
                        alt={selectedProduct.name}
                        className="w-full h-56 sm:h-80 object-contain rounded-xl p-3 transition-transform duration-300 hover:scale-105"
                      />
                    </div>

                    <div className="relative mt-4">
                      <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className="flex gap-3 overflow-x-auto no-scrollbar px-8 py-1"
                        style={{ scrollBehavior: "smooth" }}
                      >
                        {selectedProduct.images?.map(
                          (img: any, idx: number) => (
                            <img
                              key={idx}
                              src={`${BASE_URL}/${img.imageUrl}`}
                              alt={`Thumbnail ${idx + 1}`}
                              className="w-16 h-16 rounded-lg object-cover border hover:border-blue-500 cursor-pointer transition-transform duration-200 active:scale-95 sm:hover:scale-110"
                              onClick={() => setMainImage(img.imageUrl)}
                              onMouseEnter={() => setMainImage(img.imageUrl)}
                            />
                          ),
                        )}
                      </div>

                      {canScrollLeft && (
                        <button
                          onClick={() => scrollThumbnails("left")}
                          className="absolute left-1 top-1/2 -translate-y-1/2 bg-gray-700 bg-opacity-70 hover:bg-opacity-100 dark:bg-white dark:bg-opacity-70 dark:hover:bg-opacity-100 rounded-full p-2 shadow-md dark:shadow-gray-300 transition"
                        >
                          <ChevronLeftIcon className="w-5 h-5 text-white dark:text-gray-900" />
                        </button>
                      )}

                      {canScrollRight && (
                        <button
                          onClick={() => scrollThumbnails("right")}
                          className="absolute right-1 top-1/2 -translate-y-1/2 bg-gray-700 bg-opacity-70 hover:bg-opacity-100 dark:bg-white dark:bg-opacity-70 dark:hover:bg-opacity-100 rounded-full p-2 shadow-md dark:shadow-gray-300 transition"
                        >
                          <ChevronRightIcon className="w-5 h-5 text-white dark:text-gray-900" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right Side - Product Info */}
                  <div className="flex flex-col justify-between p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <div>
                      {/* Price */}
                      <p className="text-2xl font-semibold text-gray-800 mb-2 dark:text-white">
                        {selectedProduct.price != null
                          ? `${user?.currencySymbol} ${selectedProduct.price.toLocaleString()}`
                          : "–"}
                      </p>

                      {/* Code */}
                      <p className="text-gray-500 text-sm mb-4">
                        Code: {selectedProduct.code ?? "–"}
                      </p>

                      {/* Description */}
                      <p className="text-gray-700 mb-4 leading-relaxed">
                        {selectedProduct.description ??
                          "No description available."}
                      </p>

                      {/* Product Details */}
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li>
                          <span className="font-medium">Stock Quantity:</span>{" "}
                          {selectedProduct.stockQuantity ?? "–"}
                        </li>
                        <li className="mb-2">
                          <span className="font-medium text-gray-700">
                            Price:
                          </span>{" "}
                          <span className="text-gray-900">
                            {user?.currencySymbol}
                            {selectedProduct.price?.toLocaleString() || 0}
                          </span>
                          {selectedProduct?.convertedPrice ? (
                            <span className="text-gray-500 text-xs ml-2">
                              ({user?.MainCurrencySymbol}{" "}
                              {selectedProduct.convertedPrice.toLocaleString()})
                            </span>
                          ) : null}
                        </li>

                        <li className="mb-2">
                          <span className="font-medium text-gray-700">
                            Tax:
                          </span>{" "}
                          <span className="text-gray-900">
                            {user?.currencySymbol}
                            {selectedProduct.taxAmount?.toLocaleString() || 0}
                          </span>
                          {selectedProduct?.convertedTaxAmount ? (
                            <span className="text-gray-500 text-xs ml-2">
                              ({user?.MainCurrencySymbol}{" "}
                              {selectedProduct.convertedTaxAmount.toLocaleString()}
                              )
                            </span>
                          ) : null}
                        </li>

                        <li className="mb-2">
                          <span className="font-medium text-gray-700">
                            Courier Charge:
                          </span>{" "}
                          <span className="text-gray-900">
                            {user?.currencySymbol}
                            {selectedProduct.courierCharge?.toLocaleString() ||
                              0}
                          </span>
                          {selectedProduct?.convertedCourierCharge ? (
                            <span className="text-gray-500 text-xs ml-2">
                              ({user?.MainCurrencySymbol}{" "}
                              {selectedProduct.convertedCourierCharge.toLocaleString()}
                              )
                            </span>
                          ) : null}
                        </li>

                        <li className="mb-2">
                          <span className="font-medium text-gray-700">
                            Extra Charge:
                          </span>{" "}
                          <span className="text-gray-900">
                            {user?.currencySymbol}
                            {selectedProduct.extraCharge?.toLocaleString() || 0}
                          </span>
                          {selectedProduct?.convertedExtraCharge ? (
                            <span className="text-gray-500 text-xs ml-2">
                              ({user?.MainCurrencySymbol}{" "}
                              {selectedProduct.convertedExtraCharge.toLocaleString()}
                              )
                            </span>
                          ) : null}
                        </li>
                      </ul>
                    </div>

                    {/* Quantity Selector */}
                    <div className="mt-4">
                      <label className="block text-gray-700 mb-1 dark:text-gray-200">
                        Quantity
                      </label>

                      {maxQty === 0 ? (
                        <p className="text-red-600 font-semibold">
                          Out of stock
                        </p>
                      ) : (
                        <>
                          <input
                            type="number"
                            min={1}
                            max={maxQty}
                            value={quantity}
                            onChange={handleQuantityChange}
                            className="w-24 px-2 py-1 border text-center dark:bg-gray-700 dark:text-white border-gray-300 rounded appearance-none
          [&::-webkit-outer-spin-button]:appearance-none
          [&::-webkit-inner-spin-button]:appearance-none
          [&::-moz-appearance]:textfield"
                          />
                          <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">
                            Max available: {maxQty}
                          </p>
                        </>
                      )}
                    </div>

                    {/* Total Price */}

                    <div className="mt-4 flex flex-col gap-1 text-gray-800 dark:text-white">
                      {/* Main Total */}
                      <div className="text-lg font-semibold">
                        Total:{" "}
                        {selectedProduct.price
                          ? `${user?.currencySymbol} ${selectedProduct.price.toLocaleString()}`
                          : "–"}
                      </div>

                      {/* Converted Price */}
                      {selectedProduct.price &&
                        user?.currencySymbol !== user?.MainCurrencySymbol && (
                          <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                            ≈ {user?.MainCurrencySymbol}{" "}
                            {selectedProduct?.convertedPrice
                              .toFixed(2)
                              .toLocaleString()}
                          </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 flex gap-4">
                      <button
                        disabled={loadingAddTo}
                        onClick={() =>
                          handleAddToCart(selectedProduct, quantity)
                        }
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-black font-semibold py-2 rounded-lg transition"
                      >
                        {loadingAddTo ? "Adding..." : "Add to Cart"}
                      </button>
                      <button className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition">
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
    </div>
  );
};

export default ProductManagement;

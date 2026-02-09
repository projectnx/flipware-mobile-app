import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  Package,
  UsersRound,
  Briefcase,
  Building2,
  User,
  Users,
  ChevronUp,
  LogOut,
  Lock,
  User2,
  ShoppingCart,
  X,
} from "lucide-react";
import ThemeToggle from "../ThemeToggle";
import CountryCurrencySelector from "../../services/currencyButton";
import { apiService, BASE_URL } from "../../services/api";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { roleRoutes, useAuth } from "../../contexts/AuthContext";
import { getLocalDateTime } from "../../services/utils";
import { roleSidebarConfig } from "../../services/roleSidebarConfig";

const Header = ({
  sidebarOpen,
  setSidebarOpen,
}) => {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [notifications, setNotification] = useState([]);
  const [open, setOpen] = useState(false);
  const [openSearch, setOpenSearch] = useState(false);
  const [loadingNotification, setLoadingNotification] = useState(false);
  const clickInsideRef = useRef(false);
  const [activeTab, setActiveTab] = useState("all");
  const [globalSerchList, setGlobalSerchList] = useState([]);
  const [query, setQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const menus = roleSidebarConfig[user?.userRoleName] || [];
  const existingUser = JSON.parse(sessionStorage.getItem("userData")) || {};
  const notificationMenuRef = useRef(null);
  const [cartItems, setCartItems] = useState([]);
  const [jobs, setJobs] = useState([]);

  // ✅ Mobile UI state
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileNotificationOpen, setMobileNotificationOpen] = useState(false);

  const [hasCartItems, setHasCartItems] = useState(
    sessionStorage.getItem("cartCount") === "true",
  );

  const menuRef = useRef(null);

  useEffect(() => {
    const handleCartUpdate = () => {
      const updated = sessionStorage.getItem("cartCount") === "true";
      setHasCartItems(updated);
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleNotificationClick = async (note) => {
    if (!note?.isRead) {
      try {
        const res = await apiService.MarkNotificationRead(note.id);

        if (res?.isSuccess) {
          setMobileNotificationOpen(false);
          setOpen(false);

          navigate(`${roleRoutes[user?.userRoleName]}/client`, {
            state: { jobId: note?.jobId ? note?.jobId : note.referenceId },
          });
        }
      } catch (error) {
        console.error("Read failed");
      }
    } else {
      setMobileNotificationOpen(false);
      setOpen(false);

      navigate(`${roleRoutes[user?.userRoleName]}/client`, {
        state: { jobId: note?.jobId ? note?.jobId : note.referenceId },
      });
    }
  };

  useEffect(() => {
    if (!userMenuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  const handleNavigate = () => {
    setOpenSearch(false);
    setMobileSearchOpen(false);

    navigate("/admin/global-search", {
      state: {
        list: globalSerchList,
        query: query,
      },
    });
  };

  const GetScheduleJobList = async () => {
    try {
      const filters = {};
      const response = await apiService.getScheeduleJob(filters);

      setJobs(
        (response?.data || []).map((job) => {
          const start = new Date(job.createdAt);
          const end = new Date(
            start.getTime() + job.estimatedHours * 60 * 60 * 1000,
          );
          return {
            ...job,
            start,
            end,
          };
        }),
      );

      return response;
    } catch (error) {
      console.error("Error fetching job list:", error.message || error);
      return null;
    }
  };

  const GetJobList = async () => {
    setNotification([]);
    try {
      setLoadingNotification(true);
      const response = await apiService.UnReadnotifications(
        activeTab === "read" ? 2 : activeTab === "unread" ? 1 : 3,
      );
      setNotification(response?.data || []);
    } catch (error) {
      console.error("Error fetching notifications:", error.message || error);
    } finally {
      setLoadingNotification(false);
    }
  };

  useLayoutEffect(() => {
    GetScheduleJobList();
  }, [user?.userRoleName]);

  useLayoutEffect(() => {
    GetJobList();
  }, [activeTab]);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = () => {
      if (!clickInsideRef.current) {
        setOpen(false);
      }
      clickInsideRef.current = false;
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [open]);

  useEffect(() => {
    if (debouncedQuery) {
      let active = true;
      const fetchData = async () => {
        try {
          setLoading(true);
          setOpenSearch(true);
          const res = await apiService.getglobalsearch(debouncedQuery);

          if (!active) return;

          const d = res?.data || {};

          const finalList = [
            {
              label: "Clients",
              count: d.clientSummary?.totalClients,
              icon: <Users className="w-4 h-4 text-blue-500" />,
            },
            {
              label: "Customers",
              count: d.customerSummary?.totalCustomers,
              icon: <User className="w-4 h-4 text-green-500" />,
            },
            {
              label: "Vendors",
              count: d.vendorSummary?.totalVendors,
              icon: <Building2 className="w-4 h-4 text-purple-500" />,
            },
            {
              label: "Jobs",
              count: d.jobsSummary?.totalJobs,
              icon: <Briefcase className="w-4 h-4 text-orange-500" />,
            },
            {
              label: "Users",
              count: d.usersSummary?.totalUsers,
              icon: <UsersRound className="w-4 h-4 text-teal-500" />,
            },
            {
              label: "Products",
              count: d.productsSummary?.totalProducts,
              icon: <Package className="w-4 h-4 text-red-500" />,
            },
          ];

          setSearchResults(finalList);
          setGlobalSerchList(d);
        } catch (e) {
          console.log(e);
        } finally {
          setLoading(false);
        }
      };

      fetchData();
      return () => {
        active = false;
      };
    } else {
      setSearchResults([]);
      setOpenSearch(false);
      return;
    }
  }, [debouncedQuery]);

  const GetAddToCartItem = async () => {
    try {
      const response = await apiService.AddToCartProductList();
      setCartItems(response?.data || []);

      sessionStorage.setItem("cartCount", "false");
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Error fetching cart list:", error.message || error);
    }
  };

  useEffect(() => {
    GetAddToCartItem();
  }, [hasCartItems]);

  // ================= UI HELPERS =================
  const unreadCount = notifications?.filter((n) => !n.isRead)?.length || 0;

  return (
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
      {/* ================= TOP BAR ================= */}
      <div className="h-16 px-3 sm:px-4 lg:px-6 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-2">
          <button
  onClick={() => setSidebarOpen(true)}
  className="
    lg:hidden
    w-10 h-10
    rounded-2xl
    bg-white dark:bg-gray-900
    border border-gray-200 dark:border-gray-700
    shadow-sm
    hover:shadow-md
    hover:bg-gray-50 dark:hover:bg-gray-800
    flex items-center justify-center
    transition-all duration-200
    active:scale-95
  "
>
  <Menu className="w-5 h-5 text-gray-700 dark:text-gray-200" />
</button>


          {/* Desktop Search */}
          <div className="hidden md:flex relative w-[520px] max-w-[40vw]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />

            {searchResults.length > 0 && (
              <button
                onClick={() => setOpenSearch(!openSearch)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {openSearch ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>
            )}

            <input
              type="text"
              placeholder="Search anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => searchResults.length > 0 && setOpenSearch(true)}
              className="w-full pl-12 pr-10 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl outline-none text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/40 transition"
            />

            {/* Desktop Search Dropdown */}
            {openSearch && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl z-50 max-h-80 overflow-y-auto">
                {loading && (
                  <div className="p-4 text-gray-500 text-center text-sm">
                    Searching...
                  </div>
                )}

                {!loading &&
                  searchResults?.map((item, index) => (
                    <div
                      key={index}
                      onClick={handleNavigate}
                      className="flex items-center justify-between px-4 py-3 cursor-pointer border-b last:border-none border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="opacity-80">{item.icon}</div>
                        <span className="text-gray-800 dark:text-gray-100 font-medium">
                          {item.label}
                        </span>
                      </div>

                      <span className="min-w-[44px] text-center bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 px-3 py-1 rounded-xl text-sm font-semibold">
                        {item.count}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Mobile Search Button */}
          <button
            onClick={() => {
              setUserMenuOpen(false);
              setOpen(false);
              setMobileSearchOpen(true);
            }}
            className="md:hidden w-10 h-10 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition"
          >
            <Search className="w-5 h-5 text-gray-700 dark:text-gray-200" />
          </button>

          {/* <ThemeToggle /> */}

          <div className="hidden sm:block">
            <CountryCurrencySelector />
          </div>

          {/* Notification */}
          <button
            onClick={() => {
              setUserMenuOpen(false);
              GetJobList();

              // ✅ Desktop dropdown
              if (window.innerWidth >= 768) {
                setOpen(!open);
              } else {
                // ✅ Mobile full screen
                setMobileNotificationOpen(true);
              }
            }}
            className="w-10 h-10 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center relative transition"
          >
            <Bell className="w-5 h-5 text-gray-700 dark:text-gray-200" />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Cart */}
          {user?.userRoleName === "VendorAdmin" && (
            <button
              onClick={() => {
                navigate("/vendor/cart");
                setUserMenuOpen(false);
                setOpen(false);
              }}
              className="w-10 h-10 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center relative transition"
            >
              <ShoppingCart className="w-5 h-5 text-gray-700 dark:text-gray-200" />
              {cartItems?.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                  {cartItems.reduce(
                    (total, item) => total + (Number(item.quantity) || 0),
                    0,
                  )}
                </span>
              )}
            </button>
          )}

          {/* User Menu */}
          <div ref={menuRef} className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="w-10 h-10 rounded-2xl bg-gray-100 dark:bg-gray-800 overflow-hidden flex items-center justify-center border border-gray-200 dark:border-gray-700"
            >
              {user?.profileImage ? (
                <img
                  src={`${BASE_URL}/${user.profileImage}`}
                  alt={user?.firstName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm font-bold text-gray-700 dark:text-gray-200">
                  {user?.firstName?.charAt(0)}
                </span>
              )}
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-xl overflow-hidden z-50">
                <div className="px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {existingUser?.firstName} {existingUser?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-300 mt-0.5">
                    ({user?.displayName})
                  </p>
                </div>

                <button
                  onClick={() => {
                    navigate(`${roleRoutes[user?.userRoleName]}/settings`, {
                      state: { isEditable: "profile" },
                    });
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2"
                >
                  <User2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                  Profile Settings
                </button>

                <button
                  onClick={() => {
                    navigate(`${roleRoutes[user?.userRoleName]}/settings`, {
                      state: { isEditable: "security" },
                    });
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-900 flex items-center gap-2"
                >
                  <Lock className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                  Change Password
                </button>

                <button
                  onClick={logout}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-red-50 dark:hover:bg-red-950 flex items-center gap-2 text-red-600"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= MOBILE SEARCH SCREEN ================= */}
      {mobileSearchOpen && (
        <div className="fixed inset-0 z-[80] bg-white dark:bg-gray-950">
          <div className="h-16 px-4 flex items-center gap-3 border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={() => setMobileSearchOpen(false)}
              className="w-10 h-10 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-900 flex items-center justify-center"
            >
              <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
            </button>

            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                autoFocus
                type="text"
                placeholder="Search anything..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
          </div>

          <div className="p-3">
            {loading && (
              <div className="p-4 text-gray-500 text-center text-sm">
                Searching...
              </div>
            )}

            {!loading && searchResults.length === 0 && query && (
              <div className="p-6 text-center text-sm text-gray-500">
                No results found
              </div>
            )}

            {!loading &&
              searchResults?.map((item, index) => (
                <button
                  key={index}
                  onClick={handleNavigate}
                  className="w-full flex items-center justify-between px-4 py-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 hover:bg-gray-50 dark:hover:bg-gray-900 transition mb-2"
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span className="text-gray-800 dark:text-gray-100 font-medium">
                      {item.label}
                    </span>
                  </div>

                  <span className="min-w-[44px] text-center bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 px-3 py-1 rounded-xl text-sm font-semibold">
                    {item.count}
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* ================= MOBILE NOTIFICATION SCREEN ================= */}
      {mobileNotificationOpen && (
        <div className="fixed inset-0 z-[90] bg-white dark:bg-gray-950">
          {/* Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-gray-200 dark:border-gray-800">
            <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                Notifications
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-300">
                {unreadCount} unread
              </p>
            </div>

            <button
              onClick={() => setMobileNotificationOpen(false)}
              className="w-10 h-10 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-900 flex items-center justify-center"
            >
              <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-3 gap-2 p-3">
            {["all", "read", "unread"].map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`py-2.5 rounded-2xl text-sm font-semibold border transition ${
                  activeTab === tab
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white dark:bg-gray-950 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="px-3 pb-6 overflow-y-auto h-[calc(100vh-128px)]">
            {loadingNotification && (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-3xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 animate-pulse"
                  >
                    <div className="h-3 w-2/3 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-2 w-full bg-gray-200 dark:bg-gray-800 rounded"></div>
                  </div>
                ))}
              </div>
            )}

            {!loadingNotification &&
              notifications?.length > 0 &&
              notifications
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((note) => (
                  <button
                    key={note.id}
                    onClick={() => handleNotificationClick(note)}
                    className={`w-full text-left p-4 rounded-3xl border mb-2 transition ${
                      !note.isRead
                        ? "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900"
                        : "bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className={`text-sm line-clamp-2 ${
                            !note.isRead
                              ? "font-semibold text-gray-900 dark:text-white"
                              : "text-gray-700 dark:text-gray-200"
                          }`}
                        >
                          {note.title}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-gray-300 line-clamp-2 mt-1">
                          {note.message}
                        </p>
                      </div>

                      <span className="text-[11px] text-gray-400 whitespace-nowrap">
                        {new Date(note.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </button>
                ))}

            {!loadingNotification && notifications?.length === 0 && (
              <div className="py-12 text-center text-sm text-gray-500">
                No notifications
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= DESKTOP NOTIFICATION DROPDOWN ================= */}
      {open && (
        <div
          ref={notificationMenuRef}
          onPointerDown={() => (clickInsideRef.current = true)}
          className="hidden md:block absolute right-4 top-16 w-[420px] bg-white dark:bg-gray-950 shadow-2xl rounded-3xl border border-gray-200 dark:border-gray-800 z-50 overflow-hidden"
        >
          <div className="flex border-b border-gray-100 dark:border-gray-800 text-sm">
            {["all", "read", "unread"].map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`flex-1 py-3 capitalize font-semibold ${
                  activeTab === tab
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loadingNotification && (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="flex gap-3 p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 animate-pulse"
                  >
                    <div className="w-9 h-9 rounded-full bg-gray-300 dark:bg-gray-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-3/4" />
                      <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded w-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loadingNotification &&
              notifications?.length > 0 &&
              notifications
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((note) => (
                  <div
                    key={note.id}
                    onClick={() => handleNotificationClick(note)}
                    className={`px-4 py-3 cursor-pointer transition hover:bg-gray-50 dark:hover:bg-gray-900 ${
                      !note.isRead
                        ? "bg-blue-50/60 dark:bg-blue-950/20 border-l-4 border-blue-600"
                        : "opacity-80"
                    }`}
                  >
                    <div className="flex gap-3">
                      {!note.isRead && (
                        <span className="w-2 h-2 bg-blue-600 rounded-full mt-1 animate-pulse" />
                      )}

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm line-clamp-2 ${
                            !note.isRead
                              ? "font-semibold text-gray-900 dark:text-white"
                              : "text-gray-700 dark:text-gray-200"
                          }`}
                        >
                          {note.title}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-gray-300 line-clamp-2">
                          {note.message}
                        </p>
                      </div>

                      <span className="text-[11px] text-gray-400 whitespace-nowrap">
                        {new Date(note.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}

            {!loadingNotification && notifications?.length === 0 && (
              <div className="py-10 text-center text-sm text-gray-500">
                No notifications
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= SCHEDULE JOB DETAIL MODAL (same UI) ================= */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white dark:bg-gray-950 rounded-3xl shadow-2xl w-full max-w-3xl p-6 overflow-y-auto max-h-[90vh] border border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-center mb-6 border-b border-gray-100 dark:border-gray-800 pb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Schedule Job Detail
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="w-10 h-10 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-900 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-xs text-gray-500">Job Title</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formData.title}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Description</p>
                <p className="text-sm text-gray-700 dark:text-gray-200">
                  {formData.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.teamName && (
                  <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                    <p className="text-xs text-gray-500">Assign Team</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {formData.teamName}
                    </p>
                  </div>
                )}

                {formData.assignedUserName && (
                  <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                    <p className="text-xs text-gray-500">Assign User</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {formData?.assignedUserName}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                  <p className="text-xs text-gray-500">Start Time</p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {getLocalDateTime(formData.startedAt).toLocaleString()}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                  <p className="text-xs text-gray-500">End Time</p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {getLocalDateTime(formData.endDate).toLocaleString()}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-2">Status</p>

                {(() => {
                  const status = formData.statusName;

                  const statusStyles = {
                    Completed: "bg-green-100 text-green-700",
                    InProgress: "bg-yellow-100 text-yellow-700",
                    "in progress": "bg-blue-100 text-blue-700",
                    cancelled: "bg-red-100 text-red-700",
                    failed: "bg-red-100 text-red-700",
                  };

                  const colorClass =
                    statusStyles[status] || "bg-gray-100 text-gray-700";

                  return (
                    <span
                      className={`inline-block px-4 py-2 rounded-2xl text-sm font-semibold ${colorClass}`}
                    >
                      {formData.statusName || "Unknown"}
                    </span>
                  );
                })()}
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 transition font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;

import { useState } from "react";
import PaymentModal from "./PaymentModal";
import { apiService } from "../../services/api";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { showError } from "../../services/toast";
import PaymentWithOTT from "./PaymentWithOTT";

export default function TenantAuthModal({ isOpen, selectedPlan, onClose }) {
  const [showPayment, setShowPayment] = useState(false);
  const [finalamount, setFinalAmount] = useState({
    discount: "",
    isOTTUser: false,
    voucherID: "",
    amount: 0,
    clientID: "",
    pin: "",
    uniqueReference: "",
    voucherAmount: "",
    voucherBalance: null,

  })
  const navigate = useNavigate();
  const [uiState, setUiState] = useState("form");
  // form | loading | success
  const [errors, setErrors] = useState({});
  const [googleLogin, setGoogleLogin] = useState(null);
console.log("finalamount",finalamount)
  const [form, setForm] = useState({
    orgName: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  if (!isOpen) return null;

  /* ------------------ Helpers ------------------ */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };
  const formatPlanName = (name = "") =>
    name
      .replace(/(SME)(Plan)/g, "$1 $2")
      .replace(/_/g, " / ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const validateRegisterForm = () => {
    const newErrors = {};

    if (!form.orgName.trim())
      newErrors.orgName = "Organization name is required";
    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";

    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      newErrors.email = "Invalid email address";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ------------------ Actions ------------------ */

  const handleRegisterClick = () => {
    if (!validateRegisterForm()) return;
    if (selectedPlan?.subscriptionPlanType !== 1) {
      setShowPayment(true);
      setUiState("payment")
    } else {
      handleRegisterAfterPayment()
    }

  };


  const handleRegisterAfterPayment = async () => {
    setShowPayment(false);
    setUiState("loading");

    try {
      setShowPayment(false);

      const payload = {
        orgName: form.orgName || googleLogin?.orgName,
        firstName: form.firstName || googleLogin?.firstName,
        lastName: form.lastName || googleLogin?.lastName,
        email: form.email || googleLogin?.email,
        phone: form.phone || googleLogin?.phone,
        subscriptionPlanId: Number(selectedPlan?.id),
        paymentRefNumber: `PAY-${Date.now()}`, // demo ref
        isActive: true,
        accountProvider: googleLogin?.email ? 2 : 1,
        "ottAmount": finalamount?.voucherAmount || 0,
        "isOTTUser": finalamount?.isOTTUser || false,
        "voucherID": finalamount?.voucherID || "",
        "ottUniqueReference": finalamount?.uniqueReference || "",
        "ottClient": finalamount?.clientID ||"",
        "ottAccount": form?.orgName
      };

      const res = await apiService.createTenants(payload);
      
      if (res?.isSuccess) {
        setUiState("success");
      } else {
        showError(res?.message);
        setUiState("form");
      }
    } catch (err) {
      console.error("Registration failed:", err);
      alert("Something went wrong. Please try again.");
      setUiState("form");
    }
  };

  const handleInitializeBilling = async () => {
    try {
      setShowPayment(false);
      setUiState("loading");

      const payload = {
        email: form.email,
        amount: selectedPlan?.price
      };

      const res = await apiService.initializebilling(payload);
      
      if (res?.isSuccess) {
        handleRegisterAfterPayment()
      } else {
        showError(res?.message);
        setUiState("form");
      }

    } catch (err) {
      console.log(err);
      setUiState("form");
    }
  };

 

  const handleGoogleSignup = async (credentialResponse) => {
    try {
      const idToken = credentialResponse?.credential;

      if (!idToken) {
        showError("Google token not received. Please try again.");
        return;
      }

      setUiState("loading");

      // ✅ Single API call
      const res = await apiService.TanentSignUpWithGoogle({ idToken });
      if (res?.isSuccess) {
        setShowPayment(true);
        setGoogleLogin(res?.data);
        if (selectedPlan?.subscriptionPlanType !== 1) {
          setUiState("payment");
          console.log("Google Signup Response:", res?.data);
        } else {
          handleRegisterAfterPayment();
        }
        // setForm(res?.data)
      } else {
        showError(res?.message);
        setUiState("form");
      }
    } catch (err) {
      console.log("Google Signup Error:", err);

      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Google authentication failed. Please try again.";

      showError(msg);
      setUiState("form");
    }
  };

  /* ------------------ UI ------------------ */

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      {/* PAYMENT MODAL */}
      {showPayment && (
        <PaymentWithOTT
          form={form}
          selectedPlan={selectedPlan}
          amount={selectedPlan?.price}
          setFinalAmount={setFinalAmount}
          PlanName={formatPlanName(selectedPlan?.subscriptionPlanTypeName)}
          onSuccess={handleInitializeBilling}
          onClose={() => {
            setShowPayment(false);
            setUiState("form");
          }}
        />
      )}

      {/* LOADING MODAL */}
      {uiState === "loading" && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-sm rounded-t-[28px] bg-white p-6 text-center shadow-2xl sm:rounded-3xl">
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 sm:hidden" />
            <div className="animate-spin h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
            <h3 className="text-lg font-semibold">Creating your Account…</h3>
            <p className="text-sm text-gray-500 mt-2">
              Please wait, this may take a few seconds
            </p>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {uiState === "success" && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-[28px] bg-white p-6 text-center shadow-2xl sm:rounded-3xl sm:p-8">
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 sm:hidden" />
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-green-600 text-2xl">✓</span>
            </div>

            <h3 className="text-xl font-semibold text-gray-900">
              Account Created Successfully 🎉
            </h3>

            <p className="text-sm text-gray-600 mt-3">
              Your Account <strong>{form.orgName}</strong> has been created.
            </p>

            <p className="text-sm text-gray-600 mt-2">
              Please check your email <strong>{form.email}</strong> for login
              credentials and further instructions.
            </p>

            <button
              onClick={() => {
                setUiState("form"); // reset internal state
                onClose(); // close modal cleanly
                navigate("/login"); // then navigate
              }}
              className="mt-6 h-12 w-full rounded-2xl bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-700"
            >
              Go to Login
            </button>
          </div>
        </div>
      )}

      {/* MAIN FORM */}
      {uiState === "form" && (
        <div className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-white p-5 pt-3 shadow-2xl sm:rounded-3xl sm:p-8">
          <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 sm:hidden" />
          <h3 className="text-2xl font-semibold text-center">Sign Up</h3>
          <p className="text-sm text-center text-gray-500 mt-2">
            Start your tenant Account
          </p>

          {/* Selected Plan */}
          {selectedPlan && (
            <div className="mt-6 rounded-xl border bg-indigo-50 p-4">
              <p className="text-xs uppercase font-semibold text-indigo-600">
                Selected Plan
              </p>

              <div className="flex justify-between gap-4 mt-2">
                <h4 className="font-semibold dark:text-black">
                  {formatPlanName(selectedPlan.subscriptionPlanTypeName)}
                </h4>
                <div className="text-right">
                  <p className="text-xl font-bold text-indigo-600">
                    ZAR {selectedPlan.price} {selectedPlan.price2 ? "-" : ""}{" "}
                    {selectedPlan.price2 ? selectedPlan.price2 : ""}
                  </p>
                  <p className="text-xs text-gray-500">
                    {selectedPlan.subscriptionTypeName}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Form */}
          <div className="mt-6 space-y-4">
            {["orgName", "firstName", "lastName", "phone", "email"].map(
              (field) => (
                <div key={field}>
                  <input
                    name={field}
                    placeholder={field.replace(/([A-Z])/g, " $1")}
                    value={form[field]}
                    onChange={handleChange}
                    className={`form-input ${errors[field] ? "border-red-500" : ""}`}
                  />
                  {errors[field] && (
                    <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
                  )}
                </div>
              ),
            )}
          </div>

          <button
            onClick={handleRegisterClick}
            className="mt-7 h-12 w-full rounded-2xl bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-700"
          >
            Sign Up
          </button>

          {/* OR Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-[1px] w-full bg-gray-200" />
            <span className="text-sm text-gray-500 font-medium">OR</span>
            <div className="h-[1px] w-full bg-gray-200" />
          </div>

          <div className="relative w-full">
            {/* Custom button (same as your UI) */}
            <button
              type="button"
              className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-gray-300 bg-white px-4 font-semibold text-gray-700 hover:bg-gray-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path
                  fill="#FFC107"
                  d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.1-.1-2.3-.4-3.5z"
                />
                <path
                  fill="#FF3D00"
                  d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
                />
                <path
                  fill="#4CAF50"
                  d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.2C29.3 36 26.8 37 24 37c-5.3 0-9.8-3.4-11.4-8.1l-6.6 5.1C9.4 40.2 16.2 44 24 44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.3 4.1-4.3 5.4l6.3 5.2C39.9 36.2 44 31 44 24c0-1.1-.1-2.3-.4-3.5z"
                />
              </svg>
              Sign up with Google
            </button>

            {/* Real Google button (invisible but clickable) */}
            <div className="absolute inset-0 opacity-0">
              <GoogleLogin
                onSuccess={handleGoogleSignup}
                onError={() => {
                  showError("Google Signup Failed");
                  setUiState("form");
                }}
                theme="outline"
                size="large"
                shape="pill"
                text="signup_with"
              />
            </div>
          </div>

          <button
            onClick={onClose}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:text-gray-700 sm:right-4 sm:top-4"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

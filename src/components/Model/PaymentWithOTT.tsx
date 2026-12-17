import React, { useEffect, useMemo, useState } from "react";
import { PaystackButton } from "react-paystack";
import { showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import { apiService, PayStack } from "../../services/api";
import { RotateCcw } from "lucide-react";

const PaymentWithOTT = ({
  form,
  amount,
  onClose,
  onSuccess,
  selectedPlan,
  PlanName,
  setFinalAmount,
}) => {
  const { user } = useAuth();

  const isDarkMode = document.documentElement.classList.contains("dark");
  const [redeemAmount, setRedeemAmount] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherChecked, setVoucherChecked] = useState(false);
  const [voucherRedeemed, setVoucherRedeemed] = useState(false);
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [voucherApplied, setVoucherApplied] = useState(false);
  const [error, setError] = useState("");
  const finalAmount = useMemo(() => {
    const discounted = Number(amount) - Number(redeemAmount || 0);
    return discounted < 0 ? 0 : discounted;
  }, [amount, redeemAmount]);

  const handleRedeemAmount = async () => {
    if (!redeemAmount) return;

    try {
      setRedeemLoading(true);

      const payload = {
        account: form?.orgName,
        amount: Number(redeemAmount),
        mobile: form?.phone,
        pin: voucherCode,
        remarks: "",
      };

      const res = await apiService.RedemVoucher(payload);

      const amount = res?.data?.amount || redeemAmount;

      setVoucherDiscount(Number(amount));
      setVoucherRedeemed(true);
      setVoucherApplied(true);
      setFinalAmount((prev) => ({
        ...prev,
        clientID: res?.data?.clientID,
        pin: res?.data?.pin,
        uniqueReference: res?.data?.uniqueReference,
        voucherAmount: res?.data?.voucherAmount,
        voucherBalance: res?.data?.voucherBalance,
      }));
    } catch (error) {
      console.error("Redeem failed:", error);
    } finally {
      setRedeemLoading(false);
    }
  };

  // Voucher Logic
  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;

    setVoucherLoading(true);

    try {
      const res = await apiService.OTTRedemption(voucherCode);

      if (res?.data?.success === "true") {
        let discount = Number(res.data.value); // 20.0000 → 20

        const planAmount = Number(amount);

        // discount plan amount se jyada nahi hona chahiye
        discount = Math.min(discount, planAmount);
        setVoucherChecked(true)
        setVoucherDiscount(discount);
        setRedeemAmount(discount);
        setFinalAmount({
          discount: discount,
          isOTTUser: discount ? true : false,
          voucherID: res.data?.serial,
          amount: planAmount,
        });
        showSuccess(`Voucher applied! -ZAR ${discount}`);
      } else {
        setVoucherDiscount(0);
        setError(res?.data?.message || "Invalid voucher code!");
      }
    } catch (err) {
      console.log(err);
      setError("Voucher apply failed!");
    } finally {
      setVoucherLoading(false);
    }
  };
  // Paystack Config

  const componentProps = {
    email: form?.email || selectedPlan?.email,
    amount: finalAmount * 100,
    currency: "ZAR",
    publicKey: PayStack,

    text: `Pay Now • ZAR ${finalAmount}`,

    onSuccess: (response) => {
      onSuccess();
    },

    
  };

  const handleResetVoucher = () => {
    setVoucherCode("");
    setRedeemAmount("");
    setVoucherDiscount(0);
    setVoucherChecked(false);
    setVoucherRedeemed(false);
    setVoucherApplied(false);
    setError("");
    setFinalAmount({
      discount: 0,
      isOTTUser: false,
      voucherID: "",
      amount: Number(amount) || 0,
    });
  };

  const handlePayByVoucher = async () => {
    if (!voucherApplied) return alert("Please apply voucher first!");
    if (finalAmount > 0)
      return alert("Voucher not enough. Please pay remaining by card.");

    showSuccess("Payment Successful via Voucher 🎉");
    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900 sm:rounded-3xl">
        {/* Header */}

        <div className="border-b border-gray-200 px-4 pb-3 pt-2 dark:border-gray-700 sm:px-6 sm:py-5">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white sm:text-2xl">
              Confirm Your Payment
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Subscription:
              <span className="font-semibold text-gray-900 dark:text-white">
                {PlanName || selectedPlan?.name}
              </span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="h-11 shrink-0 rounded-full border border-gray-200 px-4 text-gray-700 dark:border-gray-700 dark:text-gray-200"
          >
            ✕ Close
          </button>
          </div>
        </div>

        <div className="grid grid-cols-1 overflow-y-auto lg:grid-cols-3">
          {/* Billing Summary */}

          <div className="border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-950 sm:p-6 lg:col-span-1 lg:border-r">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Billing Summary
            </h3>

            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Plan</span>

                <span className="font-semibold text-gray-900 dark:text-white">
                  {PlanName || selectedPlan?.name}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">
                  Subtotal
                </span>

                <span className="font-semibold text-gray-900 dark:text-white">
                  ZAR {amount}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">
                  Voucher
                </span>

                <span className="font-semibold text-green-600">
                  -ZAR {redeemAmount}
                </span>
              </div>

              <div className="pt-4 border-t flex justify-between">
                <span className="font-black text-gray-900 dark:text-white">
                  Total
                </span>

                <span className="text-2xl font-black text-blue-600">
                  ZAR {finalAmount}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Section */}

          <div className="space-y-6 p-4 sm:p-6 lg:col-span-2">
            {/* Voucher */}

            <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
    Redeem Voucher
  </h3>

  {/* Step 1: Enter Voucher */}
  {!voucherChecked && (
    <div className="mt-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={voucherCode}
          disabled={voucherLoading}
          onChange={(e) => {
            setVoucherCode(e.target.value);
            setError("");
          }}
          placeholder="Enter voucher code"
          className={`flex-1 px-4 py-3 rounded-xl border bg-white dark:bg-gray-900 ${
            error ? "border-red-500" : ""
          }`}
        />

        <button
          disabled={voucherLoading}
          onClick={handleApplyVoucher}
          className="h-12 rounded-2xl bg-black px-4 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50"
        >
          {voucherLoading ? "Checking..." : "Apply"}
        </button>
      </div>

      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  )}

  {/* Step 2: Redeem Amount */}
  {voucherChecked && !voucherRedeemed && (
    <div className="mt-4 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
        Redeem Amount
      </h3>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="number"
          value={redeemAmount}
          onChange={(e) => setRedeemAmount(e.target.value)}
          placeholder="Enter amount"
          className="flex-1 px-3 py-2 rounded-lg border bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <button
          disabled={redeemLoading}
          onClick={handleRedeemAmount}
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-green-600 px-4 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
        >
          {redeemLoading && (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          )}
          {redeemLoading ? "Redeeming..." : "Redeem"}
        </button>
      </div>
    </div>
  )}

  {/* Step 3: Redeemed Success */}
  {voucherRedeemed && (
    <div className="mt-4 p-4 rounded-xl bg-blue-100 text-blue-700 font-semibold flex justify-between items-center">
      <span>
        ✅ Voucher redeemed. Amount: ZAR {voucherDiscount}
      </span>

      <button
        onClick={handleResetVoucher}
        className="p-2 rounded-lg text-gray-500 hover:text-red-500 hover:bg-gray-100 transition"
      >
        <RotateCcw size={16} />
      </button>
    </div>
  )}
</div>

            {/* Paystack Payment */}

            {finalAmount <= 0 && voucherRedeemed && (
              <button
                type="button"
                onClick={handlePayByVoucher}
                className="h-12 w-full rounded-2xl bg-green-600 px-4 font-bold text-white hover:bg-green-700"
              >
                Complete Payment with Voucher
              </button>
            )}

            {finalAmount > 0 && (
              <PaystackButton
                {...componentProps}
                className="h-12 w-full rounded-2xl bg-blue-600 px-4 font-bold text-white hover:bg-blue-700"
              />
            )}

            <button
              className="h-12 w-full rounded-2xl border border-gray-200 px-4 font-semibold dark:border-gray-700"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentWithOTT;

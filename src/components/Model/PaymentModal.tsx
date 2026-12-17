import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";

const PaymentModal = ({ amount, onClose, selectedPlan }) => {
    const stripe = useStripe();
    const elements = useElements();
  const { user } = useAuth();

    const handlePay = async () => {
        if (!stripe || !elements) return;
        showSuccess("Payment Successful!");
        onClose();

    }

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm p-3 sm:items-center sm:p-4">
            <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-2xl dark:bg-gray-950 dark:text-white sm:rounded-3xl sm:p-6">
                <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
                <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Payment for {selectedPlan?.name}</h2>

                <div className="mb-4 rounded-2xl border p-4">
                    <CardElement />
                </div>

                <button
                    className="h-12 w-full rounded-2xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700"
                    onClick={handlePay}
                >
                    Pay ${user?.currencySymbol} {amount}
                </button>

                <button
                    className="mt-3 h-12 w-full rounded-2xl border border-gray-300 dark:border-gray-700 px-4 font-semibold text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                    onClick={onClose}
                >
                    Cancel
                </button>
            </div>
        </div>
    );
};

export default PaymentModal;

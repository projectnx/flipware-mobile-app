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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Payment for {selectedPlan?.name}</h2>

                <div className="border p-3 rounded-xl mb-4">
                    <CardElement />
                </div>

                <button
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700"
                    onClick={handlePay}
                >
                    Pay ${user?.currencySymbol} {amount}
                </button>

                <button
                    className="w-full mt-3 py-2 text-gray-600 border border-gray-300 rounded-xl hover:bg-gray-50"
                    onClick={onClose}
                >
                    Cancel
                </button>
            </div>
        </div>
    );
};

export default PaymentModal;

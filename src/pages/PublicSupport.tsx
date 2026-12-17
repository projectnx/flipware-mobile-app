// src/pages/PublicSupportPage.jsx
import { useEffect, useState } from "react";
import { apiService } from "../services/api";
import { showSuccess, showError } from "../services/toast";
import { useNavigate } from "react-router-dom";
import PublicMobileHeader from "../components/PublicMobileHeader";

export default function PublicSupportPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        contactNumber: "",
        ticketType: "",
        otherType: "",
        priority: "",
        subject: "",
        message: "",
    });

    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [ticketNumber, setTicketNumber] = useState("");

    const [tickets, setTickets] = useState([]);
    const [priorities, setPriorities] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const navigate = useNavigate();

    const getTicketTypesList = async () => {
        try {
            const response = await apiService.getTicketTypes();
            setTickets(response);
        } catch (error) {
            console.error("Error fetching ticket types:", error);
        }
    };

    const getTicketPrioritiesList = async () => {
        try {
            const response = await apiService.getTicketPriorities();
            setPriorities(response);
        } catch (error) {
            console.error("Error fetching priorities:", error);
        }
    };

    const getTicketStatusList = async () => {
        try {
            const response = await apiService.getTicketStatus();
            setStatuses(response);
        } catch (error) {
            console.error("Error fetching statuses:", error);
        }
    };

    useEffect(() => {
        getTicketTypesList();
        getTicketPrioritiesList();
        getTicketStatusList();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await apiService.createSupport(formData);
            showSuccess("Submitted successfully!");
            const number = response?.data?.ticketNumber || "N/A";
            setTicketNumber(number);
            setShowModal(true);
            setFormData({
                name: "",
                email: "",
                contactNumber: "",
                ticketType: "",
                otherType: "",
                priority: "",
                subject: "",
                message: "",
            });
        } catch (err) {
            console.error("Error creating support:", err);
            showError(err?.response?.data?.message || "Failed to submit support ticket");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f5f7fb] dark:bg-slate-950 pb-8">
            <PublicMobileHeader title="Support" />

            {/* Support Form */}
            <div className="mx-auto max-w-2xl px-4 pt-5 sm:pt-8">
                <div className="rounded-[24px] border border-slate-200/80 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        Send a Support Message
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-5">
                        Create a support ticket and get a tracking ID right away.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contact Number</label>
                                <input
                                    type="text"
                                    value={formData.contactNumber}
                                    onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                                    className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contact For</label>
                                <select
                                    value={formData.ticketType}
                                    onChange={(e) => setFormData({ ...formData, ticketType: Number(e.target.value) })}
                                    className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="">Select</option>
                                    {tickets.map((e) => (
                                        <option key={e.id} value={e.id}>
                                            {e.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {formData.ticketType === 99 && (
                                <div>
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Other</label>
                                    <input
                                        type="text"
                                        value={formData.otherType}
                                        onChange={(e) => setFormData({ ...formData, otherType: e.target.value })}
                                        className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Specify if 'Other'"
                                        required
                                    />
                                </div>
                            )}

                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                                    className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="">Select Priority</option>
                                    {priorities.map((e) => (
                                        <option key={e.id} value={e.id}>
                                            {e.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                                <input
                                    type="text"
                                    value={formData.subject}
                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                    className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
                            <textarea
                                rows={4}
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                className="mt-1 block w-full border rounded-xl px-3.5 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                className="h-12 w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 text-sm font-semibold text-white shadow-md transition active:scale-[0.98] disabled:opacity-50"
                                disabled={loading}
                            >
                                {loading ? "Submitting..." : "Send Message"}
                            </button>
                        </div>
                    </form>

                    {showModal && (
                        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
                            <div className="w-full max-w-md rounded-t-[28px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center shadow-2xl dark:bg-gray-800 sm:rounded-3xl sm:p-6">
                                <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
                                <h2 className="text-xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
                                    Your Ticket Number
                                </h2>

                                <p className="text-lg font-bold text-blue-600">{ticketNumber}</p>

                                <div className="mt-4 border-t dark:border-gray-700 pt-3">
                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                        <strong>Note:</strong> Please keep this Ticket Number safe. You’ll need it to
                                        check the ticket status or for future communication.
                                    </p>
                                </div>

                                <div className="mt-6 flex justify-center gap-4">
                                    <button
                                        onClick={() => navigate("/home")}
                                        className="h-12 w-full rounded-2xl bg-green-600 px-4 font-semibold text-white sm:w-auto"
                                    >
                                        Go Home
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

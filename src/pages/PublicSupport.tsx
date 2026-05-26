// src/pages/PublicSupportPage.jsx
import { useEffect, useState } from "react";
import { apiService } from "../services/api";
import { showSuccess, showError } from "../services/toast";
import JoinUsButton from "../services/joinsUsbutton";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import { Menu, X } from "lucide-react";
import Logo from "../components/PublicLogo";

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
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [ticketNumber, setTicketNumber] = useState(""); // store API ticket number

    const [tickets, setTickets] = useState([]);
    const [priorities, setPriorities] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const navigate = useNavigate()

    // Fetch ticket types
    const getTicketTypesList = async () => {
        try {
            const response = await apiService.getTicketTypes();
            setTickets(response);
        } catch (error) {
            console.error("Error fetching ticket types:", error);
        }
    };

    // Fetch priorities
    const getTicketPrioritiesList = async () => {
        try {
            const response = await apiService.getTicketPriorities();
            setPriorities(response);
        } catch (error) {
            console.error("Error fetching priorities:", error);
        }
    };

    // Fetch statuses (for future use)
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
            setShowModal(true); setFormData({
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
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 shadow border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
                <div className="container-responsive">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <div
                            className="flex items-center cursor-pointer"
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                        >
                            <Link to="/">
                                <Logo />
                            </Link>
                        </div>

                        {/* Desktop Nav */}
                        <nav className="hidden lg:flex space-x-6">
                            <Link
                                to="/service-request"
                                className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
                            >
                                Raise a Complaint
                            </Link>
                            <a
                                href="/#services"
                                className="text-gray-700 hover:text-blue-600 transition-colors"
                            >
                                Services
                            </a>
                            <a
                                href="/#features"
                                className="text-gray-700 hover:text-blue-600 transition-colors"
                            >
                                Features
                            </a>
                            <a
                                href="/#testimonials"
                                className="text-gray-700 hover:text-blue-600 transition-colors"
                            >
                                Testimonials
                            </a>
                            <Link
                                to="/pricing"
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                            >
                                Pricing
                            </Link>
                            <Link
                                to="/support"
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                            >
                                Contact
                            </Link>
                        </nav>

                        {/* Desktop Buttons */}
                        <div className="hidden lg:flex items-center space-x-4">
                            <ThemeToggle />
                            <Link
                                to="/login"
                                className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                                Sign In
                            </Link>
                            <JoinUsButton />
                        </div>

                        {/* Mobile menu toggle */}
                        <div className="lg:hidden">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="text-gray-700 dark:text-gray-300"
                            >
                                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden bg-white border-t border-gray-200 px-4 pt-4 pb-6 space-y-4 shadow-lg">
                        <Link
                            to="/service-request"
                            className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
                        >
                            Raise a Complaint
                        </Link>
                        <a
                            href="/#services"
                            className="block text-gray-700 hover:text-blue-600"
                        >
                            Services
                        </a>
                        <a
                            href="/#features"
                            className="block text-gray-700 hover:text-blue-600"
                        >
                            Features
                        </a>
                        <a
                            href="/#testimonials"
                            className="block text-gray-700 hover:text-blue-600"
                        >
                            Testimonials
                        </a>
                        <Link
                            to="/pricing"
                            className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                        >
                            Pricing
                        </Link>
                        <Link
                            to="/support"
                            className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                        >
                            Contact
                        </Link>
                        <hr className="border-gray-200" />
                        <Link to="/" className="block text-gray-700 hover:text-blue-600">
                            Home
                        </Link>
                        <Link
                            to="/login"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg block text-center transition-colors"
                        >
                            Sign In
                        </Link>
                    </div>
                )}
            </header>

            {/* Support Form */}
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 w-full max-w-3xl">
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6 text-center">
                        📝 Message us to contact
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Name */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>

                            {/* Contact Number */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contact Number</label>
                                <input
                                    type="text"
                                    value={formData.contactNumber}
                                    onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                                    className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            {/* Ticket Type */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contact For</label>
                                <select
                                    value={formData.ticketType}
                                    onChange={(e) => setFormData({ ...formData, ticketType: Number(e.target.value) })}
                                    className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="">Select </option>
                                    {tickets.map((e) => (
                                        <option key={e.id} value={e.id}>
                                            {e.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Other Type */}
                            {formData.ticketType === 99 && (
                                <div>
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Other </label>
                                    <input
                                        type="text"
                                        value={formData.otherType}
                                        onChange={(e) => setFormData({ ...formData, otherType: e.target.value })}
                                        className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Specify if 'Other'"
                                        required
                                    />
                                </div>
                            )}

                            {/* Priority */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                                    className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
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

                            {/* Subject */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                                <input
                                    type="text"
                                    value={formData.subject}
                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                    className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* Message */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
                            <textarea
                                rows={5}
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                className="mt-1 block w-full border rounded-lg px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
                                required
                            ></textarea>
                        </div>

                        {/* Submit */}
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                                disabled={loading}
                            >
                                {loading ? "Submitting..." : "Send Message"}
                            </button>
                        </div>
                    </form>

                    {showModal && (
                        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
                            <div className="w-full max-w-md rounded-t-[28px] bg-white p-5 text-center shadow-2xl dark:bg-gray-800 sm:rounded-3xl sm:p-6">
                                <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
                                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
                                    Your Ticket Number
                                </h2>

                                <p className="text-lg font-bold text-blue-600">{ticketNumber}</p>

                                <div className="mt-4 border-t pt-3">
                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                        <strong>Note:</strong> Please keep this Ticket Number safe. You’ll need it to
                                        check the ticket status or for future communication.
                                    </p>
                                </div>

                                <div className="mt-6 flex justify-center gap-4">
                                    <button
                                        onClick={() => navigate("/")}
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

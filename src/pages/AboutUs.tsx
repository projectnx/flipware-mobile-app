// pages/AboutUs.jsx
import React, { useState } from "react";
import { User, Globe, Target, Lightbulb, X, Menu } from "lucide-react";
import Footer from "../components/Footer";
import JoinUsButton from "../services/joinsUsbutton";
import { Link } from "react-router-dom";
import Logo from "../components/PublicLogo";
import ThemeToggle from "../components/ThemeToggle";

const AboutUs = () => {
     const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    let index 
    return (
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
 <header className="bg-white dark:bg-gray-800 custom:bg-custom-surface shadow-professional border-b border-gray-200 dark:border-gray-700 custom:border-gray-300 sticky top-0 z-50">
                <div className="container-responsive">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div
                            className="flex items-center cursor-pointer"
                            onClick={() => {
                                window.scrollTo({
                                    top: 0,
                                    behavior: "smooth", // enables smooth scrolling
                                });
                            }}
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
                                href="#services"
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                            >
                                Services
                            </a>
                            <a
                                href="#features"
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                            >
                                Features
                            </a>
                            <a
                                href="#testimonials"
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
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
                            <a
                                href="/#about"
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                            >
                                About Us
                            </a>
                        </nav>

                        {/* Desktop Buttons */}
                        <div className="hidden lg:flex items-center space-x-4">
                            <ThemeToggle />
                            <Link
                                to="/login"
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                            >
                                Sign In
                            </Link>
                            <JoinUsButton />
                        </div>

                        {/* Mobile menu toggle */}
                        <div className="lg:hidden">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="text-gray-700 dark:text-gray-300 custom:text-custom-text"
                            >
                                {mobileMenuOpen ? (
                                    <X className="w-6 h-6" />
                                ) : (
                                    <Menu className="w-6 h-6" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden bg-white dark:bg-gray-800 custom:bg-custom-surface border-t border-gray-200 dark:border-gray-700 custom:border-gray-300 px-4 py-5 space-y-2 shadow-professional">
                        {/* Theme */}
                        <div className="flex justify-center pb-3">
//#endregion                        </div>

                        {/* Links */}
                        <nav className="flex flex-col divide-y divide-gray-100 dark:divide-gray-700">
                            <Link
                                to="/service-request"
                                className="py-3 text-gray-700 dark:text-gray-300"
                            >
                                Raise a Complaint
                            </Link>

                            <a
                                href="#services"
                                className="py-3 text-gray-700 dark:text-gray-300"
                            >
                                Services
                            </a>

                            <a
                                href="#features"
                                className="py-3 text-gray-700 dark:text-gray-300"
                            >
                                Features
                            </a>

                            <a
                                href="#testimonials"
                                className="py-3 text-gray-700 dark:text-gray-300"
                            >
                                Testimonials
                            </a>

                            <Link
                                to="/pricing"
                                className="py-3 text-gray-700 dark:text-gray-300"
                            >
                                Pricing
                            </Link>

                            <Link
                                to="/support"
                                className="py-3 text-gray-700 dark:text-gray-300"
                            >
                                Contact
                            </Link>

                            <a
                                href="/#about"
                                className="py-3 text-gray-700 dark:text-gray-300"
                            >
                                About Us
                            </a>
                        </nav>

                        {/* Auth */}
                        <div className="pt-4 space-y-3">
                            <Link
                                to="/login"
                                className="block py-3 text-gray-700 dark:text-gray-300"
                            >
                                Sign In
                            </Link>

                            <JoinUsButton />
                        </div>
                    </div>
                )}
            </header>
            {/* HERO */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-16 px-6">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-4xl font-bold mb-3">About Flipware</h1>
                    <p className="text-blue-100 max-w-2xl">
                        Transforming operations management through innovation, transparency,
                        and scalable technology solutions.
                    </p>
                </div>
            </div>

            {/* MAIN */}
            <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">

                {/* COMPANY OVERVIEW */}
                <Section icon={Globe} title="Company Overview">
                    Flipware Ops Management Solutions is a technology-driven platform
                    designed to improve operational efficiency, accountability, and service
                    delivery across municipalities and large-scale service environments.
                </Section>

                {/* FOUNDER */}
                <Section icon={User} title="Founder & Innovator">
                    <p className="mb-3 font-medium text-gray-800">
                        Mr. Thanduxolo Aubrey Mthembu
                    </p>

                    <p>
                        Mr. Thanduxolo Aubrey Mthembu is a South African entrepreneur,
                        systems innovator, and founder of Flipware Ops Management Solutions,
                        a platform focused on improving operational efficiency, accountability,
                        and service delivery within municipalities and large-scale service
                        environments. :contentReference[oaicite:0]{index = 0}
                    </p>

                    <p>
                        With a strong background in business development and public-sector
                        problem-solving, he operates at the intersection of innovation and
                        infrastructure management. He is the original developer and provisional
                        patent holder (Application No. 2025/05784) of the Flipware Ops
                        Management System. :contentReference[oaicite:1]{index = 1}
                    </p>
                </Section>

                {/* VISION */}
                <Section icon={Target} title="Vision & Mission">
                    <p>
                        Flipware aims to redefine operational systems by creating structured,
                        transparent, and results-driven frameworks that improve service
                        delivery while reducing inefficiencies in complex environments.
                    </p>

                    <p>
                        The mission is to enhance accountability, streamline workflows,
                        and enable scalable solutions for governments and enterprises.
                    </p>
                </Section>

                {/* INNOVATION */}
                <Section icon={Lightbulb} title="Innovation & Impact">
                    <p>
                        The Flipware system was first introduced in 2019 at Innovate Durban,
                        addressing challenges such as delayed response times, lack of
                        accountability, and fragmented communication systems. :contentReference[oaicite:2]{index = 2}
                    </p>

                    <p>
                        Additional systems like the Roster Management Platform support
                        workforce coordination and service scheduling, aligning with national
                        priorities around infrastructure reliability and governance. :contentReference[oaicite:3]{index = 3}
                    </p>
                </Section>

                {/* EXPANSION */}
                <Section icon={Globe} title="Growth & Expansion">
                    <p>
                        Flipware continues to expand through partnerships with government,
                        private sector stakeholders, and technology partners across South
                        Africa and broader African markets. :contentReference[oaicite:4]{index = 4}
                    </p>

                    <p>
                        The company is also involved in multiple sectors including water
                        purification, automotive services, and digital innovation. :contentReference[oaicite:5]{index = 5}
                    </p>
                </Section>

                {/* CONTACT */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-2xl shadow-lg">
                    <h2 className="text-lg font-semibold mb-2">Contact Us</h2>
                    <p className="text-sm text-blue-100">
                        📧 contact@flipware.org <br />
                        🌐 http://flipware.org/
                    </p>
                </div>

            </div>
            <Footer/>
        </div>
    );
};

/* REUSABLE SECTION */
const Section = ({ title, children, icon: Icon }) => (
    <div className="bg-white p-6 rounded-2xl shadow border hover:shadow-lg transition">
        <div className="flex items-center gap-2 mb-3">
            {Icon && <Icon className="text-blue-600" size={20} />}
            <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        </div>

        <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            {children}
        </div>
    </div>
);

export default AboutUs;
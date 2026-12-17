// pages/AboutUs.jsx
import React from "react";
import { User, Globe, Target, Lightbulb } from "lucide-react";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import PublicMobileHeader from "../components/PublicMobileHeader";

const AboutUs = () => {
    return (
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen dark:from-slate-950 dark:to-slate-900">
            <PublicMobileHeader title="About Flipware" />
            {/* HERO */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-10 sm:py-16 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-2xl sm:text-4xl font-bold mb-2 sm:mb-3">About Flipware</h1>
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
                        environments.
                    </p>

                    <p>
                        With a strong background in business development and public-sector
                        problem-solving, he operates at the intersection of innovation and
                        infrastructure management. He is the original developer and provisional
                        patent holder (Application No. 2025/05784) of the Flipware Ops
                        Management System.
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
                        accountability, and fragmented communication systems.
                    </p>

                    <p>
                        Additional systems like the Roster Management Platform support
                        workforce coordination and service scheduling, aligning with national
                        priorities around infrastructure reliability and governance.
                    </p>
                </Section>

                {/* EXPANSION */}
                <Section icon={Globe} title="Growth & Expansion">
                    <p>
                        Flipware continues to expand through partnerships with government,
                        private sector stakeholders, and technology partners across South
                        Africa and broader African markets.
                    </p>

                    <p>
                        The company is also involved in multiple sectors including water
                        purification, automotive services, and digital innovation.
                    </p>
                </Section>

                {/* CONTACT */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-2xl shadow-lg">
                    <h2 className="text-lg font-semibold mb-2">Contact Us</h2>
                    <p className="text-sm text-blue-100">
                        📧 contact@flipware.org <br />
                        🌐 https://flipware.org/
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
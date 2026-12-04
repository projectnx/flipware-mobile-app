import { useEffect, useRef, useState } from "react";
import ThemeToggle from "../components/ThemeToggle";
import { Link } from "react-router-dom";
import Logo from "../components/PublicLogo";
import Footer from "../components/Footer";
import JoinUsButton from "../services/joinsUsbutton";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";

const videos = [
     {
        title: "Flipware – Transforming Digital Trust",
        url: "/main1.mp4"
    }, {
        title: "RFlipware_ Digital Transformation_720p_captio",
        url: "/main2.mp4"
    },
    {
        title: "Roaster System Overview",
        url: "/v0.mp4"
    },
    {
        title: "Roaster System Overview",
        url: "/RoasterSystem Tutorial.mp4"
    },
    {
        title: "Tenant Admin Tutorial",
        url: "/RoasterSystem Tenant Admin Tutorial.mp4"
    },
    {
        title: "Vendor Module Tutorial",
        url: "/RoasterSystem Vendor Module Tutorial.mp4"
    },
    {
        title: "Field Technician Tutorial",
        url: "/RoasterSystem_ Field Technician Tutorial.mp4"
    },

];

const FAQ_DATA =
{
    "title": "Roaster System –  FAQ & Product Videos",
    "sections": [
        {
            "category": "General System Overview",
            "faqs": [
                {
                    "id": 1,
                    "question": "What is the Roaster System?",
                    "answer": "The Roaster System is a comprehensive service management platform designed to manage operational workflows such as service requests, job assignments, staff scheduling, vendor coordination, and customer service tracking. It centralizes all service activities into a single platform to improve efficiency, transparency, and response time."
                },
                {
                    "id": 2,
                    "question": "Who can use the Roaster System?",
                    "answer": "The platform supports multiple user roles including System Administrators, Branch Managers, Staff or Field Engineers, Vendors or Service Providers, and Customers. Each role has controlled access based on permissions and responsibilities."
                },
                {
                    "id": 3,
                    "question": "What are the key features of the Roaster System?",
                    "answer": "Key modules include Dashboard and Analytics, Job or Task Management, Staff and Team Management, Schedule Management, Vendor Management, Customer Management, Product and Asset Management, Branch Monitoring, Support Ticket Management, Live Tracking, and Reporting and Insights."
                },
                {
                    "id": 4,
                    "question": "Is the Roaster System cloud-based?",
                    "answer": "Yes. The Roaster System is designed as a web-based SaaS platform, allowing users to access it securely from anywhere using a web browser."
                },
                {
                    "id": 5,
                    "question": "Can the system support multiple branches?",
                    "answer": "Yes. The system includes Branch Management and Branch Visibility modules, enabling organizations to monitor operations across multiple locations from a centralized dashboard."
                }
            ]
        },
        {
            "category": "Administrator & Management",
            "faqs": [
                {
                    "id": 6,
                    "question": "What can administrators manage in the system?",
                    "answer": "Administrators can manage staff accounts, branch configuration, vendor onboarding, customer records, job workflows, product and asset inventory, pricing and quotations, and system settings and permissions."
                },
                {
                    "id": 7,
                    "question": "How does Staff Management work?",
                    "answer": "Administrators can add new staff members, assign roles and permissions, allocate teams, monitor staff performance, and assign jobs or service requests. This ensures proper workforce management across all operations."
                },
                {
                    "id": 8,
                    "question": "What is Schedule Management?",
                    "answer": "Schedule Management allows administrators and managers to plan staff work schedules, assign technicians to jobs, prevent resource conflicts, and improve service delivery timelines."
                },
                {
                    "id": 9,
                    "question": "Can jobs be monitored across different branches?",
                    "answer": "Yes. The Branch Monitoring module allows management to track job status, staff performance, and operational activity across all branches."
                },
                {
                    "id": 10,
                    "question": "Does the system provide reports?",
                    "answer": "Yes. The platform includes a Reports module that provides insights into job completion rates, staff productivity, customer requests, vendor performance, and operational efficiency."
                }
            ]
        },
        {
            "category": "Job & Service Management",
            "faqs": [
                {
                    "id": 11,
                    "question": "What is Job Management in the Roaster System?",
                    "answer": "Job Management is the core operational module used to create service tasks, assign staff or vendors, track job progress, update job status, and record service outcomes."
                },
                {
                    "id": 12,
                    "question": "What job statuses are typically used?",
                    "answer": "Jobs can typically move through stages such as Created, Assigned, In Progress, Completed, and Closed. This workflow ensures proper service lifecycle management."
                },
                {
                    "id": 13,
                    "question": "Can jobs include product or asset details?",
                    "answer": "Yes. Jobs can be associated with specific products, equipment, or assets, allowing service teams to track maintenance and service history."
                },
                {
                    "id": 14,
                    "question": "Can managers monitor job activity in real time?",
                    "answer": "Yes. The system provides Live Tracking and monitoring tools that allow managers to view job updates and staff activity in real time."
                }
            ]
        },
        {
            "category": "Vendor & Partner Management",
            "faqs": [
                {
                    "id": 15,
                    "question": "How are vendors onboarded?",
                    "answer": "Vendors can submit applications through the Vendor Application portal, after which administrators review and approve their registration."
                },
                {
                    "id": 16,
                    "question": "What can vendors do in the system?",
                    "answer": "Approved vendors can receive job assignments, update job progress, upload service reports, and communicate with the service team."
                },
                {
                    "id": 17,
                    "question": "Can vendor performance be tracked?",
                    "answer": "Yes. Vendor activity and service outcomes can be tracked, enabling organizations to evaluate vendor reliability and service quality."
                }
            ]
        },
        {
            "category": "Customer Interaction",
            "faqs": [
                {
                    "id": 18,
                    "question": "How do customers submit service requests?",
                    "answer": "Customers can submit service requests through the Service Request portal or customer dashboard."
                },
                {
                    "id": 19,
                    "question": "Can customers track service progress?",
                    "answer": "Yes. Customers can monitor the status of their service requests and receive updates on job progress."
                },
                {
                    "id": 20,
                    "question": "Does the system allow feedback from customers?",
                    "answer": "Yes. After job completion, customers can provide ratings and feedback, helping organizations improve service quality."
                }
            ]
        },
        {
            "category": "Product & Asset Management",
            "faqs": [
                {
                    "id": 21,
                    "question": "What is Product Management used for?",
                    "answer": "Product Management allows administrators to maintain records of products or equipment that may require service or maintenance."
                },
                {
                    "id": 22,
                    "question": "What is Asset Management?",
                    "answer": "Asset Management allows organizations to track physical assets such as equipment, devices, installed products, and service history. This helps maintain accurate service records."
                }
            ]
        },
        {
            "category": "Support & Issue Management",
            "faqs": [
                {
                    "id": 23,
                    "question": "What is the Support Management module?",
                    "answer": "The Support Management module allows users to create and manage support tickets related to system issues, service requests, or operational problems."
                },
                {
                    "id": 24,
                    "question": "Can users attach files to support requests?",
                    "answer": "Yes. The system allows media uploads such as images or documents to provide additional details for support tickets."
                }
            ]
        },
        {
            "category": "Security & System Configuration",
            "faqs": [
                {
                    "id": 25,
                    "question": "How is system security managed?",
                    "answer": "Security is maintained through role-based access control, user authentication, permission-based modules, and secure login access."
                },
                {
                    "id": 26,
                    "question": "What is Endpoint Detection & Response (EDR)?",
                    "answer": "EDR is an advanced security capability that helps monitor and detect potential threats or suspicious activity on endpoints connected to the system."
                },
                {
                    "id": 27,
                    "question": "Can system settings be customized?",
                    "answer": "Yes. The Settings module allows administrators to configure system preferences, operational rules, and access controls."
                }
            ]
        },
        {
            "category": "Mobile & Remote Access",
            "faqs": [
                {
                    "id": 28,
                    "question": "Does the Roaster System support mobile usage?",
                    "answer": "Yes. The system includes a Mobile Dashboard that allows staff and managers to monitor activities and manage jobs remotely."
                },
                {
                    "id": 29,
                    "question": "Can field staff update job status from the field?",
                    "answer": "Yes. Field technicians can update job status, upload service images, and submit reports directly from mobile devices."
                }
            ]
        },
        {
            "category": "Pricing & Service Plans",
            "faqs": [
                {
                    "id": 30,
                    "question": "How can customers learn about service pricing?",
                    "answer": "Customers can access pricing information through the Pricing page of the system."
                },
                {
                    "id": 31,
                    "question": "Can quotations be generated in the system?",
                    "answer": "Yes. The system supports Quotation Management, allowing administrators to create and manage service quotations for customers."
                }
            ]
        }
    ]
}


export default function FAQPage() {

    const [open, setOpen] = useState("0-0");
    const [videoIndex, setVideoIndex] = useState(0);
    const [search, setSearch] = useState("");
    const [videoModal, setVideoModal] = useState(false);
    const [activeVideo, setActiveVideo] = useState(0);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const videoRef = useRef(null);
    const filteredSections = FAQ_DATA.sections.map((section) => ({
        ...section,
        faqs: section.faqs.filter(
            (faq) =>
                faq.question.toLowerCase().includes(search.toLowerCase()) ||
                faq.answer.toLowerCase().includes(search.toLowerCase())
        )
    }));
    const sliderRef = useRef();

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.load();
            videoRef.current.play().catch(() => { });
        }
    }, [activeVideo]);

    const scrollLeft = () => {
        sliderRef.current.scrollBy({ left: -400, behavior: "smooth" });
    };

    const scrollRight = () => {
        sliderRef.current.scrollBy({ left: 400, behavior: "smooth" });
    };
  const
   scroll = (direction) => {
    const container = sliderRef.current;
    const scrollAmount = 220 * 4; // 4 cards

    if (direction === "left") {
      container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

    return (
        <div className="bg-gray-50">
            {/* MAIN HEADER */}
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
                            <ThemeToggle />
                        </div>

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

            {/* MAIN LAYOUT */}
            {/* HERO */}
            <div className="   py-4 text-center px-3">
                <h1 className="text-4xl font-bold text-gray-900">
                    Professional Management
                    System –  FAQ & Product Videos
                </h1>

                <p className="text-gray-600 mt-2">
                    Guides, tutorials and answers to common questions
                </p>

                {/* SEARCH */}

            </div>

            {/* VIDEO TUTORIALS */}
            <section className="bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* MAIN VIDEO */}
        <div className="rounded-xl overflow-hidden shadow-lg mb-8">
          <video
            ref={videoRef}
            controls
            className="w-full h-[620px] object-cover rounded-xl"
          >
            <source
              src={videos[activeVideo]?.url}
              type="video/mp4"
            />
          </video>
        </div>

        {/* TITLE */}
        <h3 className="text-xl font-semibold mb-4">
          {videos[activeVideo]?.title}
        </h3>

        {/* SLIDER CONTROLS */}
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-semibold text-lg">More Tutorials</h4>

          <div className="flex gap-2">
            <button
              onClick={() => scroll("left")}
              className="p-2 rounded-full bg-white shadow hover:bg-gray-100 transition"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() => scroll("right")}
              className="p-2 rounded-full bg-white shadow hover:bg-gray-100 transition"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* VIDEO THUMBNAILS */}
        <div
          ref={sliderRef}
          className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar snap-x"
        >
          {videos.map((video, i) => (
            <div
              key={i}
              onClick={() => setActiveVideo(i)}
              className={`min-w-[200px] snap-start cursor-pointer border rounded-lg overflow-hidden transition transform hover:scale-105
              ${
                activeVideo === i
                  ? "border-blue-500 shadow-lg"
                  : "border-gray-200"
              }`}
            >
              <video
                src={video.url}
                className="w-full h-28 object-cover"
                muted
              />

              <div className="p-2 text-sm font-medium">
                {video.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

            {/* FAQ */}
            <section className="max-w-6xl mx-auto px-6 pb-20 mt-6 font-[Inter]">

                {/* Search Box */}
                <div className="mt-6 flex justify-left">
                    <div className="w-full max-w-xl">
                        <input
                            type="text"
                            placeholder="Search FAQ..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-xl px-4 py-3 
        focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                        />
                    </div>
                </div>

                {/* FAQ Sections */}
                {filteredSections?.map((section, i) => (
                    <div key={i} className="mb-12 mt-8">

                        <h2 className="text-2xl font-bold mb-6 text-gray-900">
                            {section.category}
                        </h2>

                        <div className="divide-y border dark:border-gray-500 rounded-lg mt-10">

                            {section.faqs.map((faq, index) => (
                                <div key={`${i}-${index}`}>

                                    {/* Question */}
                                    <div className="w-full text-left px-6 py-5 flex justify-between items-center font-semibold bg-gray-50">
                                        {faq.question}
                                    </div>

                                    {/* Answer (Always Visible) */}
                                    <div className="px-6 pb-5 text-gray-600 leading-relaxed text-[15px]">
                                        {faq.answer}
                                    </div>

                                </div>
                            ))}

                        </div>

                    </div>
                ))}

            </section>
            <Footer />
        </div>
    );
}
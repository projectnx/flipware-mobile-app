import { Link } from "react-router-dom";
import logo2 from "../../public/logo2.png";

const Footer = () => {
  return (
    <>
      <footer
        className="lg:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-[11px] text-slate-500 dark:text-slate-400"
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mb-1">
          <Link to="/support" className="font-medium hover:text-blue-600">Support</Link>
          <span>•</span>
          <Link to="/privacy-policy" className="font-medium hover:text-blue-600">Privacy</Link>
          <span>•</span>
          <Link to="/terms-conditions" className="font-medium hover:text-blue-600">Terms</Link>
        </div>
        <p>© 2026 Flipware Ops • Augsta Infosystems</p>
      </footer>

      <footer
        id="contact"
        className="hidden lg:block bg-white text-gray-900 dark:bg-gray-900 dark:text-white custom:bg-custom-surface custom:text-custom-text py-16"
      >
        <div className="container-responsive ">
          {/* Top Footer Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {/* Left Section (Powered By) */}
            <div className="sm:col-span-2">
              <div className="flex flex-col items-start space-y-4">
                {/* Powered By */}
                <div className="flex flex-col items-start space-y-1">
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                    Powered By
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="h-6 md:h-8 w-auto">
                      <img
                        src={logo2}
                        alt="Augsta Logo"
                        className="h-full object-contain"
                      />
                    </div>
                    <span className="text-base font-semibold tracking-wide text-gray-900 dark:text-white custom:text-custom-heading">
                      Augsta Infosystems
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="text-left">
              <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white custom:text-custom-heading">
                Services
              </h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-300 custom:text-custom-muted">
                <li>
                  <Link to="/service-request" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    Plumbing
                  </Link>
                </li>
                <li>
                  <Link to="/service-request" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    Electrical
                  </Link>
                </li>
                <li>
                  <Link to="/service-request" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    HVAC
                  </Link>
                </li>
                <li>
                  <Link to="/service-request" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    General Maintenance
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div className="text-left">
              <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white custom:text-custom-heading">
                Company
              </h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-300 custom:text-custom-muted">
                <li>
                  <Link to="/about" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/support" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    Support
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms-conditions" className="hover:text-black dark:hover:text-white custom:hover:text-custom-text transition-colors">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="border-t border-gray-200 dark:border-gray-800 mt-12 pt-8 text-center text-sm text-gray-500 dark:text-gray-400 custom:text-custom-muted">
            <p>&copy; 2019 Ops Management System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;

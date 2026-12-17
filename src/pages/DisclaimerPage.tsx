import { useEffect, useMemo, useState } from "react";
import Logo from "../components/PublicLogo";
import { Link, useSearchParams } from "react-router-dom";
import { apiService } from "../services/api";
import { showError, showSuccess } from "../services/toast";
import ThemeToggle from "../components/ThemeToggle";

export default function DisclaimerPage() {
  const [searchParams] = useSearchParams();

  const code = useMemo(() => {
    const e = searchParams.get("code");
    return e?.trim() || "";
  }, [searchParams]);

  const [accepted, setAccepted] = useState(false);
  const [isReadTillEnd, setIsReadTillEnd] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  // Load saved acceptance
  useEffect(() => {
    if (!code) return;

    const saved = localStorage.getItem(`flipware_disclaimer_accepted_${code}`);
    if (saved === "true") {
      setAccepted(true);
      setIsReadTillEnd(true);
    }
  }, [code]);


  useEffect(() => {

    if (code) {
      const openNDA = async () => {
        try {
          await apiService.OpenCampaignContacts(code); // must return file response
        } catch (err) {
          console.log("download", err);
        }
      };
      openNDA();
    }

  }, [code]);

  useEffect(() => {
    let objectUrl = "";

    const loadNDA = async () => {
      try {
        setPdfLoading(true);

        const response = await apiService.getNDA(); // must return file response
        const blob = await response.blob();

        objectUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(objectUrl);
      } catch (err) {
        console.log("NDA download error:", err);
      } finally {
        setPdfLoading(false);
      }
    };

    loadNDA();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // ✅ Window scroll end detect (only feature)
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const fullHeight = document.documentElement.scrollHeight;

      const threshold = 140;
      const reachedEnd = scrollTop + windowHeight >= fullHeight - threshold;

      if (reachedEnd) setIsReadTillEnd(true);
    };

    onScroll();
    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleAgree = async () => {
    setApiError("");

    if (!code) {
      setApiError("Invalid campaign code");
      showError("Invalid campaign code");
      return;
    }

    if (!isReadTillEnd) {
      showError("Please scroll till the end.");
      return;
    }

    try {
      setIsSubmitting(true);

      const resData = await apiService.AcceptCampaignContacts(code);

      if (resData?.isSuccess) {
        localStorage.setItem(`flipware_disclaimer_accepted_${code}`, "true");
        setAccepted(true);
        showSuccess(resData?.message || "Accepted successfully!");
      } else {
        setAccepted(false);
        showError(resData?.message || "Failed to accept disclaimer");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Something went wrong.";

      setApiError(msg);
      showError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-3">
              <Link to="/home">
                <Logo className="h-10 w-32 object-contain" />
              </Link>

              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Disclaimer</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Flipware Ops Management System
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="flex justify-center">
                <ThemeToggle />
              </div>
              {pdfBlobUrl && (
                <a
                  href={pdfBlobUrl}
                  download="NDA.pdf"
                  className="inline-flex items-center px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition whitespace-nowrap"
                >
                  Download PDF
                </a>
              )}

            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="max-w-5xl mx-auto px-4 py-8 pb-28">
        {/* Error */}
        {apiError && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
            {apiError}
          </div>
        )}

        {/* NDA Content (Normal page) */}
        <div className="text-gray-800 leading-7">
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 text-center">
            MUTUAL NON-DISCLOSURE AGREEMENT (NDA)
          </h2>

          <p className="mt-6 text-sm text-gray-700">
            This Mutual Non-Disclosure Agreement ("Agreement") is entered into
            as of <b>24 July 2025</b>, by and between:
          </p>

          <p className="mt-4 text-sm text-gray-700">
            <b>FLIPWARE t/a Prepaid Insurance</b>, a close corporation registered
            under the laws of South Africa, having its principal place of
            business at <b>82 Smit St Fairlands</b> (hereinafter referred to as
            “Disclosing Party” or “Receiving Party”, as applicable),
          </p>

          <p className="mt-4 text-sm font-semibold text-gray-800">AND</p>

          <p className="mt-2 text-sm text-gray-700">
            <b>____________________________</b>, a company/individual organized
            and existing under the laws of <b>[Insert Jurisdiction]</b>, with a
            principal place of business at <b>____________________________</b>{" "}
            (hereinafter also referred to as “Disclosing Party” or “Receiving
            Party”, as applicable).
          </p>

          <p className="mt-5 text-sm text-gray-700">
            WHEREAS, the parties desire to disclose to one another certain
            Confidential Information (as defined below) for the purpose of
            evaluating and/or facilitating their business relationship
            concerning the development, licensing, demonstration, investment, or
            use of the proprietary software known as the{" "}
            <b>"Roster System App"</b> (the “Purpose”);
          </p>

          <p className="mt-3 text-sm text-gray-700">
            NOW, THEREFORE, in consideration of the mutual covenants and
            promises herein contained, the parties hereto agree as follows:
          </p>

          {/* Sections */}
          <div className="mt-6 space-y-6 text-sm text-gray-700">
            <section>
              <h3 className="text-base font-extrabold text-gray-900">
                1. Definition of Confidential Information
              </h3>
              <p className="mt-2">
                “Confidential Information” means any and all data or information
                disclosed by either party to the other in written, oral,
                electronic, or other form, including without limitation business
                plans, technical designs, source code, financials, operations,
                know-how, inventions, ideas, marketing, pricing, client and
                supplier information, which is identified as confidential or
                would reasonably be understood as confidential given the nature
                of the information.
              </p>
            </section>

            <section>
              <h3 className="text-base font-extrabold text-gray-900">
                2. Obligations of Confidentiality
              </h3>
              <p className="mt-2">Both parties agree to:</p>
              <ul className="mt-2 list-disc pl-5 space-y-2">
                <li>
                  (a) Keep the Confidential Information strictly confidential
                  and not disclose it to any third party without prior written
                  consent;
                </li>
                <li>(b) Use the Confidential Information solely for the Purpose;</li>
                <li>
                  (c) Restrict disclosure to employees, developers, contractors,
                  or advisors who have a strict need to know and are bound by
                  similar confidentiality obligations;
                </li>
                <li>
                  (d) Protect Confidential Information using at least the same
                  degree of care as used for their own confidential information,
                  but not less than reasonable care.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-base font-extrabold text-gray-900">
                3. Exclusions
              </h3>
              <p className="mt-2">
                Confidential Information shall not include information that:
              </p>
              <ul className="mt-2 list-disc pl-5 space-y-2">
                <li>
                  (a) Was publicly known at the time of disclosure or becomes
                  publicly known through no fault of the receiving party;
                </li>
                <li>
                  (b) Was rightfully received by the receiving party without
                  breach of any obligation;
                </li>
                <li>
                  (c) Was independently developed without access to the
                  Confidential Information;
                </li>
                <li>
                  (d) Is required to be disclosed by law, regulation, or court
                  order, provided the disclosing party is promptly notified.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-base font-extrabold text-gray-900">
                4. Ownership and No License
              </h3>
              <p className="mt-2">
                All Confidential Information remains the exclusive property of
                the Disclosing Party. No license, whether express or implied, is
                granted to the Receiving Party under any intellectual property
                rights.
              </p>
            </section>

            <section>
              <h3 className="text-base font-extrabold text-gray-900">5. Term</h3>
              <p className="mt-2">
                This Agreement shall remain in effect for a period of five (5)
                years from the date of signature or until superseded by a formal
                licensing or service agreement. Confidentiality obligations for
                disclosed information shall survive for five (5) years after the
                date of disclosure.
              </p>
            </section>

            <section>
              <h3 className="text-base font-extrabold text-gray-900">
                6. Remedies and Enforcement
              </h3>
              <p className="mt-2">
                Both parties acknowledge that any breach may result in
                irreparable harm and entitle the non-breaching party to seek
                injunctive relief and other remedies available under South
                African and international law.
              </p>
            </section>

            <section>
              <h3 className="text-base font-extrabold text-gray-900">
                7. Governing Law and Jurisdiction
              </h3>
              <p className="mt-2">
                This Agreement shall be governed by the laws of the Republic of
                South Africa, and where applicable, international intellectual
                property and trade secrecy laws. Disputes shall be submitted to
                the courts of competent jurisdiction in Durban, South Africa,
                unless the parties agree otherwise in writing.
              </p>
            </section>

            <section>
              <h3 className="text-base font-extrabold text-gray-900">
                8. Miscellaneous
              </h3>
              <ul className="mt-2 list-disc pl-5 space-y-2">
                <li>
                  (a) This Agreement constitutes the entire agreement between
                  the parties regarding confidentiality and supersedes all prior
                  communications.
                </li>
                <li>(b) Any amendment must be in writing and signed by both parties.</li>
                <li>
                  (c) If any provision is found to be unenforceable, the
                  remainder shall continue in full force.
                </li>
              </ul>
            </section>

            <section className="pt-4 border-t border-gray-200">
              <h3 className="text-base font-extrabold text-gray-900">
                IN WITNESS WHEREOF
              </h3>

              <p className="mt-2">
                The parties hereto have executed this Mutual Non-Disclosure
                Agreement as of the date first above written.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                  <p className="font-bold text-gray-900">
                    FLIPWARE t/a Prepaid Insurance
                  </p>
                  <p className="mt-2 text-sm">
                    <b>Name:</b> Thanduxolo Aubrey Mthembu
                  </p>
                  <p className="text-sm">
                    <b>Email:</b> tamthembu@prepaidinsurance.co.za
                  </p>
                  <p className="text-sm">
                    <b>Title:</b> Director
                  </p>
                  <p className="text-sm">
                    <b>Date:</b> ____________________
                  </p>
                </div>

                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                  <p className="font-bold text-gray-900">Company Name:</p>
                  <p className="mt-2 text-sm">
                    <b>Name:</b> ____________________
                  </p>
                  <p className="text-sm">
                    <b>Title:</b> ____________________
                  </p>
                  <p className="text-sm">
                    <b>Date:</b> ____________________
                  </p>
                </div>
              </div>

              <div className="mt-6 border border-gray-200 rounded-xl p-4 bg-white">
                <p className="font-bold text-gray-900">Witnesses:</p>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <p>
                    <b>Name & Signature:</b> ____________________
                    <br />
                    <b>Date:</b> ____________________
                  </p>
                  <p>
                    <b>Name & Signature:</b> ____________________
                    <br />
                    <b>Date:</b> ____________________
                  </p>
                </div>
              </div>


            </section>
          </div>
        </div>

        <footer className="mt-8 text-center text-xs text-gray-500">
          © 2026 Flipware Ops Management System. All rights reserved.
        </footer>
      </main>

      {/* ✅ Fixed Bottom Agree Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <p className="text-xs sm:text-sm text-gray-600 min-w-0 flex-1">
            {accepted ? (
              <span className="font-semibold text-green-700">
                ✅ Thank you. Your acceptance has been recorded.
              </span>
            ) : isReadTillEnd ? (
              <span className="text-gray-700">
                You reached the end. Now you can click{" "}
                <span className="font-semibold text-gray-900">Agree</span>.
              </span>
            ) : (
              <span className="text-gray-700">
                Please scroll till the end to unlock{" "}
                <span className="font-semibold text-gray-900">Agree</span>.
              </span>
            )}
          </p>

          {/* Button visible only after end */}
          <button
            disabled={!isReadTillEnd || accepted || isSubmitting || !code}
            onClick={handleAgree}
            className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            {isSubmitting ? "Submitting..." : accepted ? "Accepted" : "Agree"}
          </button>
        </div>
      </div>
    </div>
  );
}

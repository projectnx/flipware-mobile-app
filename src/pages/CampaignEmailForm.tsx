import React, { useState } from "react";

const CampaignEmailForm = () => {
  const [formData, setFormData] = useState({
    campaignName: "",
    subject: "",
    senderName: "",
    senderEmail: "",
    replyTo: "",
    audience: "",
    sendType: "now", // now | schedule
    scheduleDate: "",
    scheduleTime: "",
    message: "",
    attachment: null,
  });

  const audiences = [
    { id: "all_users", name: "All Users" },
    { id: "new_users", name: "New Users" },
    { id: "paid_users", name: "Paid Users" },
    { id: "inactive_users", name: "Inactive Users" },
  ];

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "attachment") {
      setFormData({ ...formData, attachment: files?.[0] || null });
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (type) => {
    // type: draft | test | send
    console.log("Action:", type);
    console.log("Form Data:", formData);

    alert(`Campaign action: ${type.toUpperCase()} (check console)`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Create Email Campaign
            </h1>
            <p className="text-sm text-gray-500">
              Design and send emails to your audience.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleSubmit("draft")}
              className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100"
            >
              Save Draft
            </button>

            <button
              onClick={() => handleSubmit("test")}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              Send Test
            </button>

            <button
              onClick={() => handleSubmit("send")}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Send Campaign
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Campaign Name */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Campaign Name *
              </label>
              <input
                type="text"
                name="campaignName"
                value={formData.campaignName}
                onChange={handleChange}
                placeholder="e.g. New Year Offer Campaign"
                className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Subject */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Email Subject *
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g. Get 50% OFF Today 🎉"
                className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Sender Name */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Sender Name *
              </label>
              <input
                type="text"
                name="senderName"
                value={formData.senderName}
                onChange={handleChange}
                placeholder="e.g. Augsta AI Team"
                className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Sender Email */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Sender Email *
              </label>
              <input
                type="email"
                name="senderEmail"
                value={formData.senderEmail}
                onChange={handleChange}
                placeholder="e.g. support@yourcompany.com"
                className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Reply-To */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Reply-To Email
              </label>
              <input
                type="email"
                name="replyTo"
                value={formData.replyTo}
                onChange={handleChange}
                placeholder="e.g. reply@yourcompany.com"
                className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Audience */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Select Audience *
              </label>
              <select
                name="audience"
                value={formData.audience}
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="">-- Select Audience --</option>
                {audiences.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Send Type */}
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Send Option *
              </label>

              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, sendType: "now" })}
                  className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold sm:w-auto ${
                    formData.sendType === "now"
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Send Now
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, sendType: "schedule" })
                  }
                  className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold sm:w-auto ${
                    formData.sendType === "schedule"
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Schedule
                </button>
              </div>
            </div>

            {/* Schedule Date/Time */}
            {formData.sendType === "schedule" && (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Schedule Date *
                  </label>
                  <input
                    type="date"
                    name="scheduleDate"
                    value={formData.scheduleDate}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Schedule Time *
                  </label>
                  <input
                    type="time"
                    name="scheduleTime"
                    value={formData.scheduleTime}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </>
            )}

            {/* Attachment */}
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Attachment (optional)
              </label>

              <input
                type="file"
                name="attachment"
                onChange={handleChange}
                className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm"
              />

              {formData.attachment && (
                <p className="mt-2 text-sm text-gray-600">
                  Selected File:{" "}
                  <span className="font-semibold text-gray-900">
                    {formData.attachment.name}
                  </span>
                </p>
              )}
            </div>

            {/* Message */}
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Email Content *
              </label>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={8}
                placeholder="Write your email content here..."
                className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />

              <p className="mt-2 text-xs text-gray-500">
                Tip: You can paste HTML here if your backend supports it.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-500">
          Campaign Email Form UI • React + Tailwind CSS
        </p>
      </div>
    </div>
  );
};

export default CampaignEmailForm;

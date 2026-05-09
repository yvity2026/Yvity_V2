import { ModalWrapper } from "@/app/components/layout/ModalWrapper";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const ContactModal = ({ onClose, data, advisorId }) => {
  const [contactForm, setContactForm] = useState({
    name: "",
    number: "",
    message: "",
  });

  // console.log("contact form",data)

  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const handleSendMessageToAdvisor = async () => {
    try {
      if (!contactForm.name.trim() || !contactForm.number.trim()) {
        toast.error("Name and phone number are required");
        return;
      }

      if (isSendingMessage) return;

      setIsSendingMessage(true);
      toast.loading("Sending message...", { id: "send-msg" });

      const response = await fetch(
        `/api/customer/prospects/${advisorId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: contactForm.name,
            phone_number: contactForm.number,
            note: contactForm.message,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Something went wrong");
      }

      toast.success("Message sent successfully 🎉", {
        id: "send-msg",
      });

      setContactForm({ name: "", number: "", message: "" });
      onClose();
    } catch (error) {
      toast.error(error.message || "Failed to send message", {
        id: "send-msg",
      });
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Improved icon wrapper for ultra-small screens
  const iconBase =
    "flex flex-col items-center gap-1 text-[10px] xs:text-xs sm:text-sm text-gray-600 flex-1 min-w-0";

  const iconBtn =
    "w-10 h-10 xs:w-12 xs:h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-white transition hover:scale-105 active:scale-95 shadow-sm shrink-0";

  return (
    <ModalWrapper onClose={onClose}>
      <div className="
        /* Dynamic width for all screens */
        w-[94vw] xs:w-[90vw] sm:w-[450px] md:w-[500px]
        /* Prevent overflow and handle long content */
        max-h-[92vh] overflow-y-auto
        /* Responsive padding */
        p-4 xs:p-6 sm:p-8
        bg-white rounded-2xl shadow-xl
        mx-auto relative
      ">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base xs:text-lg sm:text-xl font-bold text-[#0A4A4A] truncate pr-2">
            Contact Advisor
          </h2>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-black transition shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Quick Contact - uses gap-1 to prevent pushing content out */}
        <div className="flex justify-between items-start gap-1 sm:gap-4 mb-6">
          <div className={iconBase}>
            <a
              href={`https://wa.me/${data?.mobile}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${iconBtn} bg-green-500`}
            >
              <FaWhatsapp size={20} className="xs:size-[22px] sm:size-6" />
            </a>
            <span className="font-medium truncate w-full text-center">WhatsApp</span>
          </div>

          <div className={iconBase}>
            <a
              href={`mailto:${data?.email}`}
              className={`${iconBtn} bg-[#0A4A4A]`}
            >
              <MdEmail size={20} className="xs:size-[22px] sm:size-6" />
            </a>
            <span className="font-medium truncate w-full text-center">Email</span>
          </div>

          <div className={iconBase}>
            <a
              href={`tel:${data?.mobile}`}
              className={`${iconBtn} bg-blue-500`}
            >
              <FaPhoneAlt size={16} className="xs:size-[18px] sm:size-5" />
            </a>
            <span className="font-medium truncate w-full text-center">Call</span>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 my-4" />

        {/* Form */}
        <div className="flex flex-col gap-3 sm:gap-4">
          <h3 className="text-xs xs:text-sm sm:text-base font-semibold text-gray-700">
            Quick Contact Form
          </h3>
          
          <input
            type="text"
            placeholder="Your Name"
            value={contactForm.name}
            onChange={(e) =>
              setContactForm((p) => ({ ...p, name: e.target.value }))
            }
            className="
              w-full px-3 xs:px-4 py-2.5 xs:py-3
              text-sm sm:text-base
              rounded-xl border border-gray-200
              outline-none focus:ring-2 focus:ring-[#0A4A4A] transition-all
              bg-gray-50 focus:bg-white
            "
          />

          <input
            type="tel"
            placeholder="Phone Number"
            value={contactForm.number}
            onChange={(e) =>
              setContactForm((p) => ({ ...p, number: e.target.value }))
            }
            className="
              w-full px-3 xs:px-4 py-2.5 xs:py-3
              text-sm sm:text-base
              rounded-xl border border-gray-200
              outline-none focus:ring-2 focus:ring-[#0A4A4A] transition-all
              bg-gray-50 focus:bg-white
            "
          />

          <textarea
            placeholder="Write your message..."
            rows={3}
            value={contactForm.message}
            onChange={(e) =>
              setContactForm((p) => ({ ...p, message: e.target.value }))
            }
            className="
              w-full px-3 xs:px-4 py-2.5 xs:py-3
              text-sm sm:text-base
              rounded-xl border border-gray-200
              resize-none outline-none focus:ring-2 focus:ring-[#0A4A4A] transition-all
              bg-gray-50 focus:bg-white
            "
          />

          <button
            onClick={handleSendMessageToAdvisor}
            disabled={isSendingMessage}
            className="
              w-full py-3 sm:py-3.5
              text-sm sm:text-base font-bold
              rounded-xl bg-[#0A4A4A] text-white
              hover:bg-[#083838] active:scale-[0.98] transition-all
              disabled:opacity-60 disabled:cursor-not-allowed
              shadow-md mt-1
            "
          >
            {isSendingMessage ? "Sending..." : "Send Message"}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
};

export default ContactModal;
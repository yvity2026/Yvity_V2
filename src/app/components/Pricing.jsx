import { Check, X } from "lucide-react";
import React from "react";
import { FaCheck } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";

const Pricing = () => {
  const pricingData = [
    {
      title: "Free",
      price: "0",
      message: "Free forever, no credit card required",
      features: [
        "Basic Profile",
        "Access to limited features",
        "Basic support",
      ],
      nonFeatures: [
        "No access to premium features",
        "Limited profile customization",
        "No priority support",
      ],
      cardStyle:
        "hover:rounded-[16px] hover:border hover:border-[#0D6060] bg-white hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)] hover:transition hover:duration-500",
      buttonText: "Start Free",
      buttonStyle:
        "flex items-center justify-center gap-2 w-full rounded-full text-xs sm:text-sm md:text-base px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 border border-[#E3E3E3] bg-[#F8F6F1] hover:border-[#0D6060] hover:bg-[#F8F6F1] transition-all duration-300 active:scale-[0.98] cursor-ponter",
    },
    {
      title: "Silver",
      price: "999/year",
      features: [
        "Create a professional profile",
        "Access to all features",
        "Priority support",
      ],
      nonFeatures: [
        "No access to premium features",
        "Limited profile customization",
        "No priority support",
      ],
      cardStyle:
        "hover:rounded-[16px] hover:border hover:border-[#C0C0C0] hover:bg-white shadow-[0_0_4px_2px_rgba(192,192,192,0.25)] hover:transition hover:duration-500",
      buttonText: "Get Silver",
      buttonStyle:
        "flex items-center justify-center gap-2 w-full min-h-[44px] rounded-full text-xs sm:text-sm md:text-base px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 bg-(--primary-900,#0A4A4A) text-(--ct-as-badges-accents,#F59E0B) hover:bg-(--Primary-800,#076868) hover:text-(--ct-as-badges-accents,#F59E0B) hover:shadow-[0_4px_12px_rgba(13,96,96,0.25)] transition-all duration-300 active:scale-[0.98] cursor-pointer",
    },
    {
      title: "Gold",
      price: "2999/year",
      features: [
        "Create a premium profile",
        "Access to all features",
        "24/7 support",
      ],
      nonFeatures: [
        "No access to premium features",
        "Limited profile customization",
        "No priority support",
      ],
      cardStyle:
        "hover:rounded-[16px] hover:border hover:border-[#F59E0B] hover:bg-white hover:shadow-[0_0_4px_2px_rgba(217,119,6,0.25)] hover:transition hover:duration-500",
      buttonText: "Get Gold",
      buttonStyle:
        "flex items-center justify-center gap-2 w-full min-h-[44px] rounded-full text-xs sm:text-sm md:text-base px-4 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 bg-gradient-to-r from-[rgba(217,119,6,0.9)] to-[rgba(255,169,70,0.9)] hover:shadow-[0_4px_12px_rgba(217,119,6,0.25)] transition-all duration-300 active:scale-[0.98] cursor-pointer",
      cover: "most popular",
      coverStyle:
        "absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-(--primary-900,#0A4A4A) text-[var(--Pearl-Whitepage-background,#F8F6F1)] rounded-[16px] bg-gradient-to-r from-[#D97706] to-[#FF8900] lg:text-[10px] text-xs px-2 lg:px-3 py-1 rounded-full",
    },
  ];

  return (
    <section
      id="pricing"
      className="py-12 sm:py-16 md:py-20 flex flex-col items-center md:gap-10 xl:px-[120px] lg:py-[71px] bg-(--Pearl-Whitepage-background,#F8F6F1) overflow-x-hidden"
    >
      <div className="flex flex-col w-full max-w-300 px-4 sm:px-6 md:px-8">
        <span className="flex flex-col justify-center items-center md:gap-4 md:items-start">
          <p className="font-poppins tracking-[1.4px] text-[#F59E0B] text-2xl md:font-normal">
            Pricing
          </p>
          <p className=" text-sm md:text-[48px] font-bold leading-12.5 text-[#111827] font-cormorant">
            Simple, Tranparent Pricing
          </p>
          <p className="text-sm md:text-[16px] font-normal md:self-stretch md:leading-6.5 text-black font-nunito text-center md:text-left">
            Start free and upgrade when you’re ready. No hidden charges.
          </p>
        </span> 
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 place-items-center w-full px-[25px] lg:px-[50px] my-4 md:mt-[37px]">
          {pricingData.map((item, index) => (
            <div
              key={index}
              className={` ${item.cardStyle} relative border-2  h-auto min-h-[420px] w-full lg:max-w-[350px] p-4 sm:p-5 md:p-6 lg:p-8 flex flex-col gap-1 items-center sm:items-start text-center sm:text-left rounded-2xl transition duration-700`}
            >
              <p className="text-base md:text-lg font-semibold tracking-[1.4px] text-(--ct-as-badges-accents,#F59E0B) font-poppins leading-none">
                {item.title}
              </p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold leading-12.5 text-(--headings-important-text,#111827) font-poppins">
                ₹{item.price}
              </p>
              {item.message ? (
                <p className=" text-sm md:text-[16px] font-normal leading-[26px] text-[var(--Body-content,#374151)] font-nunito">
                  {item.message}
                </p>
              ) : (
                <p className="invisible">placeholder</p>
              )}
              {/* <p className="text-[16px] font-normal leading-[26px] text-[var(--Body-content,#374151)] font-nunito">{item.message}</p> */}
              <div className="h-1 w-full bg-gray-300"></div>
              <div className="flex flex-col justify-between gap-4 h-full w-full">
                <ul className="flex flex-col justify-start items-start gap-2 mt-2 md:pt-6">
                  {item.features.map((feature, idx) => (
                    <li
                      key={idx}
                      className="lg:text-base sm:text-md text-xs font-normal md:leading-[26px] text-slate-700 font-nunito flex items-center gap-2"
                    >
                      <FaCheck className="text-green-400" />
                      {feature}
                    </li>
                  ))}
                  {/* </ul>
                        <ul> */}
                  {item.nonFeatures.map((nonFeature, idx) => (
                    <li
                      key={idx}
                      className="lg:text-base md:text-md text-xs font-normal md:leading-[26px] text-slate-700 font-nunito flex md:items-center gap-2"
                    >
                      <RxCross2 />
                      {nonFeature}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full flex items-center justify-center gap-2 rounded-full ${item.buttonStyle}`}
                >
                  {item.buttonText}
                </button>
              </div>
              {item.cover && (
                <span
                  className={`${item.coverStyle} flex items-center gap-2 xl:gap-3 md:gap-4 `}
                >
                  <Check size={16} />
                  {item.cover}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;

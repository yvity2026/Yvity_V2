

import React from "react";

const testimonialsData = [
  {
    id: 1,
    initials: "KM",
    name: "Krishna Mohan",
    role: "LIC Advisor • Nellore",
    type: "Advisor",
    text: '"YVITY transformed how my clients perceive me. My verified profile speaks before I even meet them - 3x more inquires in 2 months!"',
    rating: 5,
    status: "Verified",
    hasAudio: false,
  },
  {
    id: 2,
    initials: "KM",
    name: "Krishna Mohan",
    role: "LIC Advisor • Nellore",
    type: "Customer",
    text: '"YVITY transformed how my clients perceive me. My verified profile speaks before I even meet them - 3x more inquires in 2 months!"',
    rating: 5,
    status: "OTP Verified",
    hasAudio: true,
    audioDuration: "1:12",
  },
  {
    id: 3,
    initials: "KM",
    name: "Krishna Mohan",
    role: "LIC Advisor • Nellore",
    type: "Advisor",
    text: '"YVITY transformed how my clients perceive me. My verified profile speaks before I even meet them - 3x more inquires in 2 months!"',
    rating: 5,
    status: "Verified",
    hasAudio: false,
  },
];

const waveHeights = [40, 70, 30, 90, 50, 100, 60, 40, 80, 30, 70, 50, 90, 40];

const Testimonials = () => {
  return (
    <section className="w-full bg-white py-16 md:py-14 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <p className="text-[#F59E0B] font-poppins text-sm md:text-base lg:text-[14px] font-semibold tracking-[1.4px] leading-none uppercase mb-4">
            Testimonials
          </p>
          <h2  className="text-[#111827] font-cormorant text-3xl sm:text-4xl md:text-5xl lg:text-[48px] font-bold leading-[50px] mb-4">
            Real Stories.{" "}
            <span className="text-[#F59E0B] italic">Real Trust.</span>
          </h2>
          <p className="text-gray-600 text-lg">
            See how YVITY is helping advisors build credibility and customers
            find trusted professionals.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {testimonialsData.map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-[#f9f8f4] rounded-2xl p-6 md:p-8 border border-[#0a4d46] flex flex-col h-full"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#0a4d46] text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                    {testimonial.initials}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#162725] text-[17px]">
                      {testimonial.name}
                    </h4>
                    <p className="text-gray-500 text-xs">{testimonial.role}</p>
                  </div>
                </div>

                {/* Dynamic Badge */}
                {testimonial.type === "Advisor" ? (
                  <span className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-medium whitespace-nowrap">
                   <img src="/svgs/fluent-emoji-flat_shield.svg" alt="Advisor" className="w-3 h-3" />
                    Advisor
                  </span>
                ) : (
                  <span className="bg-green-50 text-green-600 text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-medium whitespace-nowrap">
                                      <img src="/svgs/clarity_user-solid.svg" alt="Advisor" className="w-3 h-3" />

                    Customer
                  </span>
                )}
              </div>

              {/* Optional Audio Component */}
              {testimonial.hasAudio && (
                <div className="bg-white rounded-xl p-3 flex items-center gap-3 mb-6 shadow-sm border border-gray-100">
                  <button className="w-8 h-8 rounded-full cursor-pointer bg-[#0a4d46] flex flex-shrink-0 items-center justify-center text-white">
                    <img src="/svgs/line-md_play-filled.svg" alt="Play Audio" />
                  </button>
                  <div className="flex-1 flex items-center justify-between gap-1 h-6">
                    {waveHeights.map((height, i) => (
                      <div
                        key={i}
                        className={`w-1 rounded-full ${i < 6 ? "bg-[#0a4d46]" : "bg-gray-200"}`}
                        style={{ height: `${height}%` }}
                      ></div>
                    ))}
                  </div>
                  <span className="text-xs font-medium text-gray-500 w-8 text-right">
                    {testimonial.audioDuration}
                  </span>
                </div>
              )}

              {/* Review Text */}
              <p
                className={`text-gray-600 text-[15px] leading-relaxed italic mb-8 ${testimonial.hasAudio ? "line-clamp-3" : ""}`}
              >
                {testimonial.text}
              </p>

              {/* Card Footer (pushed to bottom) */}
              <div className="flex items-center justify-between mt-auto">
                <div className="flex text-amber-400 gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-4 h-4 fill-current"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-[#0a4d46] text-xs font-semibold flex items-center gap-1">
                 <img src= {testimonial.status === "Verified" ? "/svgs/mdi_shield-tick.svg" : "/svgs/mdi_tick.svg"} alt="Status" className="w-4 h-4" />
                  {testimonial.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

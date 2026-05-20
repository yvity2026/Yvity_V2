"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const testimonialsData = [
  {
    id: 1,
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
    name: "Priya Sharma",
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
    name: "Anitha Reddy",
    role: "LIC Advisor • Nellore",
    type: "Advisor",
    text: '"YVITY transformed how my clients perceive me. My verified profile speaks before I even meet them - 3x more inquires in 2 months!"',
    rating: 5,
    status: "Verified",
    hasAudio: false,
  },
];

const waveHeights = [40, 70, 30, 90, 50, 100, 60, 40, 80, 30, 70, 50, 90, 40];

const isApprovedTestimonial = (testimonial) =>
  String(testimonial?.status ?? "").trim().toLowerCase() === "approved";

const getSortedTestimonials = (testimonialList) => {
  if (!Array.isArray(testimonialList)) return [];

  return [...testimonialList]
    .filter(isApprovedTestimonial)
    .sort((a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0))
    .slice(0, 6);
};

const renderAvatar = (testimonial) => {
  if (testimonial.avatarUrl) {
    return (
      <img
        src={testimonial.avatarUrl}
        alt={testimonial.name}
        className="w-12 h-12 rounded-full object-cover flex-shrink-0"
      />
    );
  }

  return (
    <div className="w-12 h-12 rounded-full bg-[#0a4d46] text-white flex items-center justify-center font-poppins font-bold text-[12px] sm:text-[13px] md:text-[14px] lg:text-[16px] flex-shrink-0">
      {testimonial.name
        .split(" ")
        .map((n) => n[0])
        .join("")}
    </div>
  );
};

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState(testimonialsData);
  const visibleTestimonials = getSortedTestimonials(testimonials);
  const shouldEnableMobileLoop = visibleTestimonials.length > 0;

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const response = await fetch("/api/testimonials");
        const result = await response.json();
        if (result?.success && Array.isArray(result.data)) {
          setTestimonials(result.data);
        }
      } catch (error) {
        console.error("Failed to load testimonials:", error);
      }
    };

    fetchTestimonials();
  }, []);

  const renderReplySection = (testimonial) => {
    if (!testimonial.replyText) return null;

    return (
      <div className="rounded-2xl border border-[#D8E6E3] bg-[#F6FBFA] px-4 py-3 mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0A4A4A]">
          YVITY
        </p>
        <p className="mt-2 text-[13px] leading-5 text-[#37514D]">
          {testimonial.replyText}
        </p>
      </div>
    );
  };

  return (
    <section
      id="testimonials"
      className="w-full sm:px-16 md:px-3 bg-white py-16 md:py-14 p-3"
    >
      <div className="max-w-384 mx-auto px-4 sm:px-6 md:px-1 lg:px-12">
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-8 lg:mb-12"
        >
          <p className="text-[#F59E0B] font-poppins text-sm md:text-base lg:text-[14px] font-semibold tracking-[1.4px] leading-none uppercase mb-4">
            Testimonials
          </p>
          <h2 className="text-[#111827] font-cormorant text-3xl sm:text-4xl md:text-5xl lg:text-[48px] font-bold leading-[50px] mb-4">
            Real Stories.{" "}
            <span className="text-[#F59E0B] italic">Real Trust.</span>
          </h2>
          <p className="text-gray-600 text-[12px] md:text-[14px] leading-6 font-poppins">
            See how YVITY is helping advisors build credibility and customers
            find trusted professionals.
          </p>
        </motion.div>

        {/* Removed pb-4 from this wrapper */}
        <div className="w-full overflow-x-auto overflow-y-hidden no-scrollbar">
          <div
            className={`
              flex lg:grid 
              lg:grid-cols-3 
              lg:gap-6 
              w-max lg:w-full 
              ${shouldEnableMobileLoop ? "animate-marquee lg:animate-none pause-on-interaction" : ""}
            `}
          >
            
            {/* --- GROUP 1 (Visible everywhere) --- */}
            <div className="flex gap-6 md:gap-3 lg:contents pr-6 md:pr-3 lg:pr-0">
              {visibleTestimonials.map((testimonial) => (
                <div
                  key={`group1-${testimonial.id}`}

                  className="w-[88vw] sm:w-[400px] md:w-[42vw] xl:w-auto flex-shrink-0 lg:flex-shrink-0 py-2"
                >
                  <div className="group relative bg-[#F8F6F1] rounded-2xl overflow-hidden p-6 md:p-4 lg:p-7 border border-[#0D6060] hover:border-transparent hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)] flex flex-col h-full transition-all duration-300">
                    <span className="absolute left-0 top-0 h-full w-[5px] bg-[#0D6060] origin-center scale-y-0 transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>

                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4 md:gap-2">
                        {renderAvatar(testimonial)}
                        <div>
                          <h4 className="font-bold text-[#162725] text-[12px] sm:text-[13px] md:text-[12px] lg:text-[16px] font-poppins">
                            {testimonial.name}
                          </h4>
                          <p className="text-gray-500 text-xs font-poppins">
                            {testimonial.role}
                          </p>
                        </div>
                      </div>

                      {testimonial.type === "Advisor" ? (
                        <span className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full flex items-center justify-center gap-1.5 font-medium whitespace-nowrap font-poppins">
                          <img
                            src="/svgs/fluent-emoji-flat_shield.svg"
                            alt="Advisor"
                            className="w-3 h-3"
                          />
                          Advisor
                        </span>
                      ) : (
                        <span className="bg-green-50 text-green-600 text-xs px-3 py-1 rounded-full flex items-center justify-center gap-1.5 font-medium whitespace-nowrap font-poppins">
                          <img
                            src="/svgs/clarity_user-solid.svg"
                            alt="Customer"
                            className="w-3 h-3"
                          />
                          Customer
                        </span>
                      )}
                    </div>

                    {testimonial.hasAudio && (
                      <div className="bg-white rounded-xl p-3 flex items-center gap-3 mb-4 shadow-sm border border-gray-100">
                        <button className="w-8 h-8 rounded-full cursor-pointer bg-[#0a4d46] flex flex-shrink-0 items-center justify-center text-white">
                          <img
                            src="/svgs/line-md_play-filled.svg"
                            alt="Play Audio"
                          />
                        </button>
                        <div className="flex-1 flex items-center gap-[3px] h-6">
                          {waveHeights.map((height, i) => {
                            const isActive = i < 5;
                            return (
                              <div
                                key={i}
                                className={`w-[2px] rounded-full transition-all duration-300 ${
                                  isActive ? "bg-[#0a4d46]" : "bg-gray-300"
                                }`}
                                style={{
                                  height: `${height}%`,
                                  opacity: isActive ? 1 : 0.6,
                                }}
                              />
                            );
                          })}
                        </div>
                        <span className="text-xs font-medium text-gray-500 w-8 text-right">
                          {testimonial.audioDuration}
                        </span>
                      </div>
                    )}

                    {(testimonial.hasAudio || testimonial.hasVideo || testimonial.hasMedia) && renderReplySection(testimonial)}

                    <p
                      className={`text-gray-600 text-[12px] lg:text-[14px] font-nunito leading-relaxed italic mb-5 ${testimonial.hasAudio ? "line-clamp-3" : ""}`}
                    >
                      {testimonial.text}
                    </p>

                    {!testimonial.hasAudio && !testimonial.hasVideo && !testimonial.hasMedia && renderReplySection(testimonial)}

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
                      <span className="text-[#0a4d46] text-xs font-semibold flex items-center gap-1 font-poppins">
                        <img
                          src={
                            testimonial.status === "approved"
                              ? "/svgs/mdi_shield-tick.svg"
                              : "/svgs/mdi_tick.svg"
                          }
                          alt="Status"
                          className="w-4 h-4"
                        />
                        {testimonial.status === "approved" ? "Verified" : "Verified"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* --- GROUP 2 (Duplicate for seamless mobile loop, hidden on desktop) --- */}
            {shouldEnableMobileLoop && (
              <div
                aria-hidden="true"
                className="flex gap-6 md:gap-3 lg:hidden pr-6 md:pr-3"
              >
                {visibleTestimonials.map((testimonial) => (
                  <div
                    key={`group2-${testimonial.id}`}
                    /* ADDED py-3 here too! */
                    className="w-[88vw] sm:w-[400px] md:w-[42vw] flex-shrink-0 py-3"
                  >
                    <div className="group relative bg-[#F8F6F1] rounded-2xl overflow-hidden p-6 md:p-4 lg:p-7 border border-[#0D6060] hover:border-transparent hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)] flex flex-col h-full transition-all duration-300">
                      <span className="absolute left-0 top-0 h-full w-[5px] bg-[#0D6060] origin-center scale-y-0 transition-transform duration-500 ease-in-out group-hover:scale-y-100"></span>

                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4 md:gap-2">
                          {renderAvatar(testimonial)}
                          <div>
                            <h4 className="font-bold text-[#162725] text-[12px] sm:text-[13px] md:text-[12px] lg:text-[16px] font-poppins">
                              {testimonial.name}
                            </h4>
                            <p className="text-gray-500 text-xs font-poppins">
                              {testimonial.role}
                            </p>
                          </div>
                        </div>

                        {testimonial.type === "Advisor" ? (
                          <span className="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full flex items-center justify-center gap-1.5 font-medium whitespace-nowrap font-poppins">
                            <img
                              src="/svgs/fluent-emoji-flat_shield.svg"
                              alt="Advisor"
                              className="w-3 h-3"
                            />
                            Advisor
                          </span>
                        ) : (
                          <span className="bg-green-50 text-green-600 text-xs px-3 py-1 rounded-full flex items-center justify-center gap-1.5 font-medium whitespace-nowrap font-poppins">
                            <img
                              src="/svgs/clarity_user-solid.svg"
                              alt="Customer"
                              className="w-3 h-3"
                            />
                            Customer
                          </span>
                        )}
                      </div>

                      {testimonial.hasAudio && (
                        <div className="bg-white rounded-xl p-3 flex items-center gap-3 mb-4 shadow-sm border border-gray-100">
                          <button className="w-8 h-8 rounded-full cursor-pointer bg-[#0a4d46] flex flex-shrink-0 items-center justify-center text-white">
                            <img
                              src="/svgs/line-md_play-filled.svg"
                              alt="Play Audio"
                            />
                          </button>
                          <div className="flex-1 flex items-center gap-[3px] h-6">
                            {waveHeights.map((height, i) => {
                              const isActive = i < 5;
                              return (
                                <div
                                  key={i}
                                  className={`w-[2px] rounded-full transition-all duration-300 ${
                                    isActive ? "bg-[#0a4d46]" : "bg-gray-300"
                                  }`}
                                  style={{
                                    height: `${height}%`,
                                    opacity: isActive ? 1 : 0.6,
                                  }}
                                />
                              );
                            })}
                          </div>
                          <span className="text-xs font-medium text-gray-500 w-8 text-right">
                            {testimonial.audioDuration}
                          </span>
                        </div>
                      )}

                      {(testimonial.hasAudio || testimonial.hasVideo || testimonial.hasMedia) && renderReplySection(testimonial)}

                      <p
                        className={`text-gray-600 text-[12px] lg:text-[14px] font-nunito leading-relaxed italic mb-5 ${testimonial.hasAudio ? "line-clamp-3" : ""}`}
                      >
                        {testimonial.text}
                      </p>

                      {!testimonial.hasAudio && !testimonial.hasVideo && !testimonial.hasMedia && renderReplySection(testimonial)}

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
                        <span className="text-[#0a4d46] text-xs font-semibold flex items-center gap-1 font-poppins">
                          <img
                            src={
                              testimonial.status === "approved"
                                ? "/svgs/mdi_shield-tick.svg"
                                : "/svgs/mdi_tick.svg"
                            }
                            alt="Status"
                            className="w-4 h-4"
                          />
                        {testimonial.status === "approved" ? "Verified" : "Verified"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

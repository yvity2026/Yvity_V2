"use client";
import { useState } from "react";
import { motion } from 'framer-motion'
export const advisors = [
  {
    name: "Krishna Mohan",
    title: "Chief Life Planner",
    location: "Nellore, AP",
    score: 80,
    scoreLabel: "Top 10% Advisor",
    exp: "14+",
    reviews: 32,
    recs: 12,
    clients: "200+",
    tags: ["Life Insurance", "Health Insurance", "MDRT", "Founding"],
  },
  {
    name: "Priya Sharma",
    title: "Senior Financial Advisor",
    location: "Hyderabad, TS",
    score: 75,
    scoreLabel: "Top 5% Advisor",
    exp: "10+",
    reviews: 45,
    recs: 20,
    clients: "350+",
    tags: ["Life Insurance", "Health Insurance", "MDRT", "Founding"],
  },
  {
    name: "Ravi Kumar",
    title: "Insurance Consultant",
    location: "Vijayawada, AP",
    score: 70,
    scoreLabel: "Top 20% Advisor",
    exp: "8+",
    reviews: 21,
    recs: 9,
    clients: "150+",
    tags: ["Life Insurance", "Health Insurance", "MDRT", "Founding"],
  },
  {
    name: "Anitha Reddy",
    title: "Wealth & Protection Advisor",
    location: "Vizag, AP",
    score: 84,
    scoreLabel: "Top 15% Advisor",
    exp: "12+",
    reviews: 38,
    recs: 15,
    clients: "180+",
    tags: ["Life Insurance", "Health Insurance", "MDRT", "Founding"],
  },
  {
    name: "Suresh Babu",
    title: "Life & Health Specialist",
    location: "Chennai, TN",
    score: 76,
    scoreLabel: "Top 25% Advisor",
    exp: "6+",
    reviews: 18,
    recs: 7,
    clients: "120+",
    tags: ["Life Insurance", "Health Insurance", "MDRT", "Founding"],
  },
  {
    name: "Meena Iyer",
    title: "Financial Security Planner",
    location: "Bangalore, KA",
    score: 60,
    scoreLabel: "Top 8% Advisor",
    exp: "16+",
    reviews: 52,
    recs: 24,
    clients: "400+",
    tags: ["Life Insurance", "Health Insurance", "MDRT", "Founding"],
  },
];

const tagConfig = {
  "Life Insurance": {
    bg: "bg-[rgba(232,244,244,0.60)]",
    text: "text-[#0A4A4A]",
    icon: "/svgs/home/advisor_card/twemoji_shield.svg",
  },
  "Health Insurance": {
    bg: "bg-[rgba(232,244,244,0.60)]",
    text: "text-[#0A4A4A]",
    icon: "/svgs/home/advisor_card/bi_capsule.svg",
  },
  MDRT: {
    bg: "bg-[rgba(232,244,244,0.60)]",
    text: "text-[#0A4A4A]",
    icon: "/svgs/home/advisor_card/noto_trophy.svg",
  },
  Founding: {
    bg: "bg-[rgba(232,244,244,0.60)]",
    text: "text-[#0A4A4A]",
    icon: "/svgs/home/advisor_card/noto_star.svg",
  },
};

 export const AdvisorCard = ({
  name,
  title,
  location,
  score,
  scoreLabel,
  exp,
  reviews,
  recs,
  clients,
  tags,
}) => {
  return (
    <div className="bg-white rounded-[32px] p-4 sm:p-5 md:p-6 shadow-[0_0_4px_0_rgba(0,0,0,0.25)] hover:shadow-[0_0_6px_4px_rgba(255,169,70,0.25)]">
      <div className="bg-white rounded-[32px] p-5 md:p-3 border-[1.5px] border-[#f59e0b] relative group shadow-sm flex flex-col h-full font-sans">
        <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
          <div className="relative flex-shrink-0">
            <div className=" rounded-full border-[2.5px] border-[#f59e0b] flex items-center justify-center">
              <div className="w-[52px] h-[52px] sm:w-[56px] sm:h-[56px] md:w-[62px] md:h-[62px] rounded-full bg-[#115e59] text-center text-white font-poppins font-bold text-[12px] sm:text-[13px] md:text-[14px] lg:text-[16px] flex items-center justify-center justify-center">
                <p>
                  {name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </p>
              </div>
            </div>

            <div className="absolute bottom-0 right-0 bg-white rounded-full p-[2px] shadow-sm">
              <div className="bg-white rounded-full flex items-center justify-center">
                <img
                  src="/svgs/home/advisor_card/vector1.svg"
                  alt="Verified"
                  className="w-3.5 h-3.5"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-black font-poppins text-[13px] sm:text-[14px] md:text-[16px] lg:text-[16px] xl:lg:text-[15px] 2xl:text-[18px] font-semibold leading-none">
              {name}
            </h3>
            <p className="text-[#F59E0B] font-nunito text-[11px] sm:text-[12px] md:text-[14px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px] font-normal leading-none mt-2">
              {title}
            </p>
            <div className="flex items-center gap-1.5 text-[#6B7280] font-poppins text-[9px] sm:text-[10px] md:text-[12px] lg:text-[12px] xl:text-[13px] 2xl:text-[14px] font-normal leading-none mt-2">
              <img
                src="/svgs/home/advisor_card/mdi_location.svg"
                alt="Location"
                className="w-3.5 h-3.5"
              />
              {location}
            </div>
          </div>
        </div>

        {/* Diamond Line Divider */}
        <div className="flex items-center w-[90%] sm:w-[85%] md:w-[80%] mx-auto my-3 text-[#c8ada7]">
          {/* Left Diamond (Concave edges) */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="flex-shrink-0"
          >
            <path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z" />
          </svg>
          {/* Left Circle */}
          <div className="w-1.5 h-1.5 rounded-full bg-current ml-0.5"></div>
          {/* Left Line */}
          <div className="h-[1.5px] bg-current flex-1"></div>
          {/* Center Circle */}
          <div className="w-1.5 h-1.5 rounded-full bg-current mx-0"></div>
          {/* Right Line */}
          <div className="h-[1.5px] bg-current flex-1"></div>
          {/* Right Circle */}
          <div className="w-1.5 h-1.5 rounded-full bg-current mr-0.5"></div>
          {/* Right Diamond (Concave edges) */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="flex-shrink-0"
          >
            <path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z" />
          </svg>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6">
          {tags.map((tag) => {
            const config = tagConfig[tag];
            return (
              <span
                key={tag}
                className={`${config.bg} ${config.text} text-[#0A4A4A] text-[10px] sm:text-[11px] md:text-[12px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full flex items-center gap-1.5 font-medium font-nunito`}
              >
                <img src={config.icon} alt={tag} className="w-3.5 h-3.5" />
                {tag}
              </span>
            );
          })}
        </div>

        <div className="w-full h-[2px] bg-gray-400 mb-5"></div>

        <div className="mb-6 relative">
          <h4 className="text-[15px] font-extrabold text-[#707b8c] mb-2 font-poppins tracking-wide">
            YVITY Score
          </h4>

          <div className="relative flex items-center w-full">
            <div className="w-[86%] h-[10px] rounded-full bg-gray-200 overflow-hidden relative z-10">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${score}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, #F59E0B 0%, #CFA24D 35%, #7A8B4F 65%, #0D6060 100%)",
                }}
              />
            </div>

            <div className="absolute right-0 w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] md:w-[84px] md:h-[84px] rounded-full p-[3.5px] bg-gradient-to-br from-[#0a4d46] via-[#376b5d] to-[#F59E0B] shadow-[0_4px_12px_rgba(10,77,70,0.3)] z-20 flex items-center justify-center">
              <div className="w-full h-full bg-white rounded-full flex items-center justify-center p-1">
                <div className="flex items-baseline translate-y-[1px] font-poppins">
                  <span className="text-[24px] sm:text-[26px] md:text-[28px] lg:text-[31px] font-black text-[#0a4d46] leading-none tracking-tight">
                    {score}
                  </span>
                  <span className="text-[11px] sm:text-[12px] md:text-[14px] font-extrabold text-[#0a4d46] leading-none">
                    /100
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative w-[85%]">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${score}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute top-0 left-0 h-[35px] z-0 opacity-25 blur-[6px]"
              style={{
                background:
                  "linear-gradient(90deg, #F59E0B 0%, #CFA24D 35%, #7A8B4F 65%, #0D6060 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1), rgba(0,0,0,0))",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1), rgba(0,0,0,0))",
              }}
            />

            <p className="text-[#F59E0B] font-nunito text-[14px] font-bold pt-1.5 relative z-10">
              {scoreLabel}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
          <div className="flex flex-col items-center justify-center p-1 -pt-2 gap-1 px-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)]">
            <img
              src="/svgs/home/advisor_card/uim_bag.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="text-[#0A4A4A] text-center text-[10px] sm:text-[12] md:text-[13px] lg:text-[15px] font-semibold leading-none font-poppins">
              {exp}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Exp
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-1 sm:p-2.5 gap-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)] font-poppins">
            <img
              src="/svgs/home/advisor_card/noto_star.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="font-bold text-[#115e59] text-[10px] sm:text-[12] md:text-[13px] lg:text-[15px] leading-tight font-poppins">
              {reviews}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Reviews
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-1 gap-1 px-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)]">
            <img
              src="/svgs/home/advisor_card/noto_thumbs-up.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="font-bold text-[#115e59] text-[10px] sm:text-[12] md:text-[13px] lg:text-[15px] leading-tight font-poppins">
              {recs}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Recs
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-1 gap-1 px-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)]">
            <img
              src="/svgs/home/advisor_card/mdi_people.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="font-bold text-[#115e59] text-[10px] sm:text-[12] md:text-[13px] lg:text-[15px] leading-tight font-poppins">
              {clients}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Clients
            </span>
          </div>
        </div>

        {/* Button */}
        <button className="cursor-pointer font-poppins w-full py-2.5 sm:py-3 text-[13px] sm:text-[14px] md:text-[15px] rounded-full border-[1.5px] border-[#115e59] text-[#115e59] font-extrabold  hover:bg-[#076868] hover:text-[#F59E0B] transition-colors flex items-center justify-center gap-2 mt-auto mb-2">
          View Profile
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default function FindAdvisors() {
  const [searchName, setSearchName] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredAdvisors = advisors.filter((advisor) => {
    const nameMatch = advisor.name
      .toLowerCase()
      .includes(searchName.toLowerCase());

    const cityMatch = advisor.location
      .toLowerCase()
      .includes(searchCity.toLowerCase());

    let filterMatch = true;

    if (activeFilter === "top") {
      filterMatch = advisor.score >= 75; // Top Rated logic
    }

    if (activeFilter === "verified") {
      filterMatch = true; // all are verified for now
    }

    if (activeFilter === "mdrt") {
      filterMatch = advisor.tags.includes("MDRT");
    }

    return nameMatch && cityMatch && filterMatch;
  });

  return (
    <section
      id="find-advisors"
      className="w-full bg-[#F8F6F1] py-16 md:py-14 p-3 overflow-x-hidden"
    >
      <div className="max-w-384 mx-auto px-1 md:px-1 lg:px-12">
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-10"
        >
          <p className="text-[#F59E0B] text-sm font-semibold tracking-[0.15em] uppercase mb-4 font-poppins">
            FIND ADVISORS
          </p>
          <h2 className="text-4xl md:text-5xl font-bold font-cormorant text-[#111827] mb-4 leading-[1.1]">
            Discover Verified Advisors
            <br className="hidden md:block" /> Near You
          </h2>
          <p className="text-[#374151] text-[12px] sm:text-[13px] md:text-[14px] lg:text-[16px] font-nunito">
            Search from 500+ YVITY verified insurance advisors across India.
          </p>
        </motion.div>

        <div className="bg-white p-1 rounded-3xl md:rounded-full border border-gray-200 shadow-[0_2px_15px_-5px_rgba(0,0,0,0.05)] mb-8 flex flex-col md:flex-row items-center md:items-center md:divide-x md:divide-gray-600 lg:divide-gray-600 font-poppins">
          <div className="w-full md:flex-[0.5] py-3 md:py-1 pl-4 flex items-center gap-1 text-[#374151]  lg:ml-8">
            {" "}
            <img
              src="/svgs/home/advisor_card/boxicons_location.svg"
              alt="location"
              className="mr-1"
            />
            <input
              type="text"
              placeholder="City (e.g. Nellore, Hyderabad)"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              className="w-full outline-none text-[13px] placeholder-[#374151] bg-transparent text-[#374151] truncate font-medium "
            />
          </div>

          <div className="w-full md:w-auto py-3 md:py-1 px-4 flex items-center gap-1 text-gray-400 border-t md:border-t-0 border-gray-600">
            <img
              src="/svgs/home/advisor_card/material-symbols_shield-outline.svg"
              alt="services"
              className="mr-1"
            />
            <select className="w-full md:w-32 truncate outline-none text-[13px] font-medium bg-transparent cursor-pointer text-[#374151] appearance-none">
              <option>All States</option>
            </select>
          </div>

          <div className="w-full md:w-auto py-3 md:py-1 px-4 flex items-center gap-1 text-gray-400 border-t md:border-t-0 border-gray-600">
            <img
              src="/svgs/home/advisor_card/charm_square-tick.svg"
              alt="services"
              className="w-4 h-4 flex-shrink-0"
            />
            <select className="w-full md:w-32 outline-none text-[13px] font-medium bg-transparent cursor-pointer text-[#374151] appearance-none">
              <option>All Services</option>
            </select>
          </div>

          <div className="w-full md:flex-[1.5] p-4 md:p-0 md:py-1 md:pl-4 md:pr-1 flex flex-col md:flex-row items-center gap-4 md:gap-2 justify-between border-t md:border-t-0 border-gray-600">
            <div className="w-full flex items-center flex-grow overflow-hidden text-gray-400">
              <img
                src="/svgs/home/advisor_card/mdi_search.svg"
                alt="Search"
                className="mr-1"
              />

              <input
                type="text"
                placeholder="Search by name.."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-full outline-none text-[13px] placeholder-[#374151]  bg-transparent text-[#111827] truncate font-medium"
              />
            </div>
            <button className="cursor-pointer bg-[#0A4A4A] rounded-4xl hover:bg-[#076868] text-[#F59E0B] px-6 py-3 md:py-3.5 md:px-10 lg:mr-3 rounded-full text-sm font-semibold transition-colors flex z-10 flex-shrink-0 items-center gap-2 md:ml-2 w-full md:w-auto justify-center">
              Search
              <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden  items-center gap-3 mb-10 font-nunito">
          <button
            onClick={() => setActiveFilter("all")}
            className={`cursor-pointer whitespace-nowrap px-5 py-2.5 rounded-full text-[12px] font-semibold shadow-sm tracking-wide border ${
              activeFilter === "all"
                ? "bg-[#115e59] text-white"
                : "bg-white text-[#374151] border-gray-200"
            }`}
          >
            All Advisors
          </button>

          <button
            onClick={() => setActiveFilter("top")}
            className={`cursor-pointer whitespace-nowrap px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm tracking-wide border ${
              activeFilter === "top"
                ? "bg-[#115e59] text-white"
                : "bg-white text-[#374151] border-gray-200"
            }`}
          >
            <span className="text-[#facc15] text-[15px] leading-none">★</span>{" "}
            Top Rated
          </button>

          <button
            onClick={() => setActiveFilter("verified")}
            className={`cursor-pointer px-5 py-2.5  rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 shadow-sm tracking-wide border ${
              activeFilter === "verified"
                ? "bg-[#115e59] text-white"
                : "bg-white text-[#374151] border-gray-200"
            }`}
          >
            <img
              src="/svgs/home/advisor_card/material-icon-theme_verified.svg"
              alt="Verified"
              className="w-4 h-4"
            />
            Verified
          </button>

          <button
            onClick={() => setActiveFilter("mdrt")}
            className={`cursor-pointer px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm tracking-wide border ${
              activeFilter === "mdrt"
                ? "bg-[#115e59] text-white"
                : "bg-white text-[#374151] border-gray-200"
            }`}
          >
            <span className="text-[#f59e0b] text-[15px] leading-none">🏆</span>{" "}
            MDRT
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-4  lg:gap-8 px-1 md:px-2 lg:px-1 mb-12">
          {filteredAdvisors.map((advisor, index) => (
            <AdvisorCard key={index} {...advisor} />
          ))}
        </div>

        <div className="flex justify-center mt-6">
          <button className="cursor-pointer bg-[#0A4A4A] rounded-4xl hover:bg-[#076868] text-[#e28c33] flex w-[80%] sm:w-[300px] md:w-[350px] lg:w-[409px] h-[52px] px-[22px] py-[14px] justify-center items-center gap-[10px]">
            View All Advisors
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

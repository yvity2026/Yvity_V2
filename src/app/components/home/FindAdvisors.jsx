"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { AdvisorCard } from "../home-features/advisor-card";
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
    score: 90,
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
      <div className="max-w-384 mx-auto px-1 md:px-1 lg:px-5 xl:px-14">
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
          <h2 className="text-[28px] leading-6 md:text-5xl font-bold font-cormorant text-[#111827] mb-4 leading-[1.1]">
            Discover Verified Advisors
            <br className="hidden lg:block" /> Near You
          </h2>
          <p className="text-[#374151] text-[12px] leading-6 sm:text-[13px] md:text-[14px] lg:text-[16px] font-poppins">
            Search from 500+ YVITY verified insurance advisors across India.
          </p>
        </motion.div>

        <div className="bg-white p-1 rounded-3xl md:rounded-full border border-gray-400 shadow-[0_2px_15px_-5px_rgba(0,0,0,0.05)] mb-8 flex flex-col md:flex-row items-center md:items-center md:divide-x font-poppins">
          <div className="w-full md:flex-[0.5] py-3 md:py-1 pl-4 flex items-center gap-1 text-[#374151]  lg:ml-8 md:border-r-gray-600">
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
              className="w-full outline-none text-[13px] md:text-[12px] xl:text-[13px] placeholder-gray bg-transparent text-[#374151] truncate font-medium"
            />
          </div>

          <div className="w-full md:w-auto py-3 md:py-1 px-4 flex items-center gap-1 text-gray-400 border-t md:border-t-0 border-gray-600">
            <img
              src="/svgs/home/advisor_card/material-symbols_shield-outline.svg"
              alt="services"
              className="mr-1"
            />
            <select className="w-full md:w-32 truncate outline-none text-[13px] md:text-[12px] font-medium bg-transparent cursor-pointer text-[#374151] appearance-none">
              <option>All States</option>
            </select>
          </div>

          <div className="w-full md:w-auto py-3 md:py-1 px-4 flex items-center gap-1 text-gray-400 border-t md:border-t-0 border-gray-600">
            <img
              src="/svgs/home/advisor_card/charm_square-tick.svg"
              alt="services"
              className="w-4 h-4 flex-shrink-0"
            />
            <select className="w-full md:w-32 outline-none text-[13px] md:text-[12px] font-medium bg-transparent cursor-pointer text-[#374151] appearance-none">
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
                className="w-full outline-none text-[13px] md:text-[12px] placeholder-gray  bg-transparent text-[#111827] truncate font-medium"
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

        <div className="w-full overflow-x-auto overflow-y-hidden px-1 md:px-2 lg:px-1 mb-12 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <div
            className={`
      flex lg:grid 
      lg:grid-cols-3 
      lg:gap-3 xl:gap-6 
      w-max lg:w-full 
      py-4
      animate-marquee lg:animate-none 
      pause-on-interaction
    `}
          >
            {/* --- GROUP 1 (Visible everywhere) --- */}
            {/* On desktop, 'lg:contents' makes this wrapper disappear so cards join the parent grid normally */}
            <div className="flex gap-8 md:gap-4 lg:contents pr-8 md:pr-4 lg:pr-0">
              {filteredAdvisors.map((advisor, index) => (
                <div
                  key={`group1-${index}`}
                  className="w-[88vw] sm:w-[400px] md:w-[46vw] lg:w-auto flex-shrink-0 lg:flex-shrink-0"
                >
                  <AdvisorCard {...advisor} />
                </div>
              ))}
            </div>

            {/* --- GROUP 2 (Duplicate for seamless mobile loop) --- */}
            {/* Hidden entirely on desktop using 'lg:hidden' */}
            <div
              aria-hidden="true"
              className="flex gap-8 md:gap-4 lg:hidden pr-8 md:pr-4"
            >
              {filteredAdvisors.map((advisor, index) => (
                <div
                  key={`group2-${index}`}
                  className="w-[88vw] sm:w-[400px] md:w-[46vw] flex-shrink-0"
                >
                  <AdvisorCard {...advisor} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-6">
          <button className="cursor-pointer bg-[#0A4A4A] rounded-4xl hover:bg-[#076868] text-[#e28c33] text-[12px] py-3 px-6 font-bold flex w-[80%]  md:w-[350px] lg:w-[409px]  md:px-[22px] md:py-[14px] justify-center items-center gap-[10px]">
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

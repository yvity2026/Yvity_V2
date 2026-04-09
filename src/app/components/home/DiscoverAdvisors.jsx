import React from "react";

const advisors = [
  {
    name: "Krishna Mohan",
    title: "Chief Life Planner",
    location: "Nellore, AP",
    score: 87,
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
    score: 91,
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
    score: 78,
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
    score: 89,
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

const AdvisorCard = ({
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
    <div className="bg-white rounded-[32px] p-5 shadow-[0_0_4px_0_rgba(0,0,0,0.25)] hover:shadow-[0_0_6px_4px_rgba(255,169,70,0.25)]">
      <div className="bg-white rounded-[32px] p-5 md:p-6 border-[1.5px] border-[#f59e0b] relative group shadow-sm flex flex-col h-full font-sans">
        {/* Header Info */}
        <div className="flex items-center gap-5">
          {/* Avatar with Double Ring */}
          <div className="relative flex-shrink-0">
            <div className=" rounded-full border-[2.5px] border-[#f59e0b] flex items-center justify-center">
              <div className="w-[62px] h-[62px] rounded-full bg-[#115e59]"></div>
            </div>
            {/* Verified Badge */}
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

          {/* Name & Details */}
          <div>
            <h3 className="text-black font-poppins text-[14px] sm:text-[15px] md:text-[16px] lg:text-[16px] xl:text-[17px] 2xl:text-[18px] font-semibold leading-none">
              {name}
            </h3>
            <p className="text-[#F59E0B] font-nunito text-[12px] sm:text-[13px] md:text-[14px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px] font-normal leading-none mt-2">
              {title}
            </p>
            <div className="flex items-center gap-1.5 text-[#6B7280] font-poppins text-[10px] sm:text-[11px] md:text-[12px] lg:text-[12px] xl:text-[13px] 2xl:text-[14px] font-normal leading-none mt-2">
              <img
                src="/svgs/home/advisor_card/mdi_location.svg"
                alt="Location"
                className="w-3.5 h-3.5"
              />
              {location}
            </div>
          </div>
        </div>

        {/* Exact Match Diamond Line Divider */}
        <div className="flex items-center w-[80%] mx-auto my-3 text-[#c8ada7]">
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
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map((tag) => {
            const config = tagConfig[tag];
            return (
              <span
                key={tag}
                className={`${config.bg} ${config.text} text-[#0A4A4A] text-[12px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-medium`}
              >
                <img src={config.icon} alt={tag} className="w-3.5 h-3.5" />
                {tag}
              </span>
            );
          })}
        </div>

        {/* Solid Line Divider */}
        <div className="w-full h-[2px] bg-gray-200 mb-5"></div>

        {/* Custom Score Bar Section */}
        <div className="mb-6 relative">
          <h4 className="text-[15px] font-extrabold text-[#707b8c] mb-2 font-poppins tracking-wide">
            YVITY Score
          </h4>

          {/* Bar & Circle Alignment Wrapper */}
          <div className="relative flex items-center w-full">
            {/* Main Gradient Bar */}
            <div
              className="w-[85%] h-[10px] rounded-full relative z-10"
              style={{
                background:
                  "linear-gradient(90deg, #F59E0B 37.7%, #0D6060 101.2%)",
              }}
            ></div>

            {/* Overlapping Gradient Border Circle */}
            <div className="absolute right-0 w-[84px] h-[84px] rounded-full p-[3.5px] bg-gradient-to-br from-[#0a4d46] via-[#376b5d] to-[#F59E0B] shadow-[0_4px_12px_rgba(10,77,70,0.3)] z-20 flex items-center justify-center">
              <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
                <div className="flex items-baseline translate-y-[1px]">
                  <span className="text-[36px] font-black text-[#0a4d46] leading-none tracking-tight">
                    {score}
                  </span>
                  <span className="text-[14px] font-extrabold text-[#0a4d46] leading-none">
                    /100
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Text & Soft Glow Wrapper */}
          <div className="relative w-[85%]">
            {/* Soft gradient glow directly under the bar */}
            <div
              className="absolute top-0 left-0 w-full h-[35px] z-0 opacity-40"
              style={{
                background:
                  "linear-gradient(90deg, #F59E0B 37.7%, #0D6060 101.2%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1), rgba(0,0,0,0))",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1), rgba(0,0,0,0))",
              }}
            ></div>

            <p className="text-[#F59E0B] font-nunito text-[14px] font-bold pt-1.5 relative z-10">
              {scoreLabel}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-3 mb-3">
          <div className="flex flex-col items-center justify-center p-2 gap-1 px-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)]">
            <img
              src="/svgs/home/advisor_card/uim_bag.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="text-[#0A4A4A] text-center font-poppins text-[13px] sm:text-[14px] md:text-[15px] font-semibold leading-none">
              {exp}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Exp
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 gap-1 px-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)]">
            <img
              src="/svgs/home/advisor_card/noto_star.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="font-bold text-[#115e59] text-[17px] leading-tight">
              {reviews}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Reviews
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 gap-1 px-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)]">
            <img
              src="/svgs/home/advisor_card/noto_thumbs-up.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="font-bold text-[#115e59] text-[17px] leading-tight">
              {recs}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Recs
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 gap-1 px-1 rounded-[8px] border border-[#C7C7C7] bg-[#F8F6F1] shadow-[0_0_4px_0_rgba(0,0,0,0.25)]">
            <img
              src="/svgs/home/advisor_card/mdi_people.svg"
              alt="Reviews"
              className="w-5 h-5 text-[#facc15] mb-1"
            />
            <span className="font-bold text-[#115e59] text-[17px] leading-tight">
              {clients}
            </span>
            <span className="text-[#6B7280] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] font-normal leading-none">
              Clients
            </span>
          </div>
        </div>

        {/* Button */}
        <button className="cursor-pointer w-full py-3.5 rounded-full border-[1.5px] border-[#115e59] text-[#115e59] font-extrabold text-[15px] hover:bg-[#076868] hover:text-[#F59E0B] transition-colors flex items-center justify-center gap-2 mt-auto">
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

const DiscoverAdvisors = () => {
  return (
    <section className="w-full bg-[#fdfbf8] py-16 md:py-14 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-2">
        {/* Header */}
        <div className="mb-10">
          <p className="text-[#e28c33] text-xs font-bold tracking-[0.15em] uppercase mb-4">
            FIND ADVISORS
          </p>
          <h2 className="text-4xl md:text-5xl font-serif font-medium text-[#162725] mb-4 leading-[1.1]">
            Discover Verified Advisors
            <br className="hidden md:block" /> Near You
          </h2>
          <p className="text-gray-600 text-[15px]">
            Search from 500+ YVITY verified insurance advisors across India.
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-2 rounded-3xl md:rounded-full border border-gray-200 shadow-[0_2px_15px_-5px_rgba(0,0,0,0.05)] mb-8 flex flex-col md:flex-row items-center md:divide-x divide-gray-200">
          <div className="w-full md:flex-[1.5] py-3 md:py-1 px-4 flex items-center gap-3 text-gray-400">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="City (e.g. Nellore, Hyderabad)"
              className="w-full outline-none text-[13px] placeholder-gray-500 bg-transparent text-[#111827] truncate font-medium"
            />
          </div>

          <div className="w-full md:w-auto py-3 md:py-1 px-4 flex items-center gap-3 text-gray-400 border-t md:border-t-0 border-gray-100">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
            <select className="w-full md:w-32 outline-none text-[13px] font-medium bg-transparent cursor-pointer text-gray-500 appearance-none">
              <option>All States</option>
            </select>
          </div>

          <div className="w-full md:w-auto py-3 md:py-1 px-4 flex items-center gap-3 text-gray-400 border-t md:border-t-0 border-gray-100">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
            <select className="w-full md:w-32 outline-none text-[13px] font-medium bg-transparent cursor-pointer text-gray-500 appearance-none">
              <option>All Services</option>
            </select>
          </div>

          <div className="w-full md:flex-[1.5] p-4 md:p-0 md:py-1 md:pl-4 md:pr-1 flex flex-col md:flex-row items-center gap-4 md:gap-2 justify-between border-t md:border-t-0 border-gray-100">
            <div className="w-full flex items-center gap-3 flex-grow overflow-hidden text-gray-400">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search by name.."
                className="w-full outline-none text-[13px] placeholder-gray-500 bg-transparent text-[#111827] truncate font-medium"
              />
            </div>
            <button className="cursor-pointer bg-[#115e59] hover:bg-[#0f5132] text-white px-6 py-3 md:py-2.5 rounded-full text-sm font-semibold transition-colors flex z-10 flex-shrink-0 items-center gap-2 md:ml-2 w-full md:w-auto justify-center">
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

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-3 mb-10">
          <button className="cursor-pointer bg-[#115e59] text-white px-5 py-2.5 rounded-full text-[12px] font-semibold shadow-sm tracking-wide">
            All Advisors
          </button>
          <button className="cursor-pointer bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors tracking-wide">
            <span className="text-[#facc15] text-[15px] leading-none">★</span>{" "}
            Top Rated
          </button>
          <button className="cursor-pointer bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors tracking-wide">
            <span className="text-[#4ade80] text-[15px] leading-none font-bold">
              ✓
            </span>{" "}
            Verified
          </button>
          <button className="cursor-pointer bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors tracking-wide">
            <span className="text-[#f59e0b] text-[15px] leading-none">🏆</span>{" "}
            MDRT
          </button>
        </div>

        {/* Advisors Grid — mapped from data */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {advisors.map((advisor, index) => (
            <AdvisorCard key={index} {...advisor} />
          ))}
        </div>

        {/* View All Button */}
        <div className="flex justify-center mt-6">
          <button className="cursor-pointer bg-[#0A4A4A] hover:bg-[#076868] text-[#e28c33] px-8 py-3.5 rounded-full text-sm font-bold transition-colors flex items-center gap-2 tracking-wide shadow-[0_0_8px_2px_rgba(13,96,96,0.25)]">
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
};

export default DiscoverAdvisors;

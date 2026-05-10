"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AdvisorCard } from "../home-features/advisor-card";

export default function FindAdvisorsClient({ advisors }) {
  const [results, setResults] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [searchCity, setSearchCity] = useState("");
  // const [searchState, setSearchState] = useState("");
  const [searchService, setSearchService] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isServiceMenuOpen, setIsServiceMenuOpen] = useState(false);
  const serviceMenuRef = useRef(null);

  // const stateOptions = useMemo(
  //   () =>
  //     [...new Set(advisors.map((advisor) => advisor.state).filter(Boolean))].sort(),
  //   [advisors]
  // );
  const serviceOptions = useMemo(
    () =>
      [
        ...new Set(
          advisors.flatMap((advisor) => advisor.serviceTypes ?? []).filter(Boolean)
        ),
      ].sort(),
    [advisors]
  );

  useEffect(() => {
    function handlePointerDown(event) {
      if (!serviceMenuRef.current?.contains(event.target)) {
        setIsServiceMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const runSearch = useCallback(async ({
    city = "",
    service = "",
    name = "",
    signal,
  } = {}) => {
    const params = new URLSearchParams();

    if (city.trim()) {
      params.set("city", city.trim());
    }

    // if (searchState) {
    //   params.set("state", searchState);
    // }

    if (service) {
      params.set("service", service);
    }

    if (name.trim()) {
      params.set("name", name.trim());
    }

    setIsSearching(true);
    setSearchError("");

    try {
      const response = await fetch(`/api/advisors/search?${params.toString()}`, {
        signal,
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Search failed");
      }

      setResults(payload.advisors ?? []);
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }

      setSearchError(error.message || "Search failed");
      setResults([]);
    } finally {
      if (!signal?.aborted) {
        setIsSearching(false);
      }
    }
  }, []);

  useEffect(() => {
    const trimmedCity = searchCity.trim();
    const trimmedName = searchName.trim();

    if (!trimmedCity && !trimmedName && !searchService) {
      return undefined;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      runSearch({
        city: trimmedCity,
        service: searchService,
        name: trimmedName,
        signal: controller.signal,
      });
    }, 350);

    return () => {
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [runSearch, searchCity, searchName, searchService]);

  const hasSearchInputs =
    Boolean(searchName.trim()) ||
    Boolean(searchCity.trim()) ||
    Boolean(searchService);

  const advisorsToDisplay = hasSearchInputs ? results ?? [] : advisors;

  const filteredAdvisors = advisorsToDisplay.filter((advisor) => {
    let filterMatch = true;

    if (activeFilter === "top") {
      filterMatch = advisor.score >= 75;
    }

    if (activeFilter === "verified") {
      filterMatch = advisor.showVerifiedBadge === true;
    }

    if (activeFilter === "mdrt") {
      filterMatch = advisor.tags.includes("MDRT");
    }

    if (activeFilter === "cot") {
      filterMatch = advisor.tags.includes("COT");
    }

    if (activeFilter === "tot") {
      filterMatch = advisor.tags.includes("TOT");
    }

    return filterMatch;
  });

  const hasActiveFilters =
    activeFilter !== "all" || hasSearchInputs;

  const displayedAdvisors = hasActiveFilters
    ? filteredAdvisors.slice(0, 15)
    : filteredAdvisors.slice(0, 9);

  return (
    <section
      id="find-advisors"
      className="w-full bg-[#F8F6F1] py-10 md:py-14 p-3 overflow-x-hidden"
    >
      <div className="max-w-384 mx-auto px-0 lg:px-3 xl:px-8">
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
            <br className="hidden lg:block" /> Near You
          </h2>
          <p className="text-[#374151] text-[12px] leading-6 sm:text-[13px] md:text-[14px] lg:text-[16px] font-poppins">
            Search from 500+ YVITY verified insurance advisors across India.
          </p>
        </motion.div>

        <div className="bg-white p-1 rounded-3xl md:rounded-full border border-gray-400 shadow-[0_2px_15px_-5px_rgba(0,0,0,0.05)] mb-8 flex flex-col md:flex-row items-center md:items-center md:divide-x font-poppins">
          <div className="w-full md:flex-[0.5] py-3 md:py-1 pl-4 flex items-center gap-1 text-[#374151] lg:ml-8 border-r-gray-600">
            <img
              src="/svgs/home/advisor_card/boxicons_location.svg"
              alt="location"
              className="mr-1"
            />
            <input
              type="text"
              placeholder="City (e.g. Nellore, Hyderabad)"
              value={searchCity}
              onChange={(e) => {
                setSearchCity(e.target.value);
                setIsSearching(false);
                setSearchError("");
              }}
              className="w-full outline-none text-[13px] md:text-[12px] xl:text-[13px] placeholder-gray bg-transparent text-[#374151] truncate font-medium"
            />
          </div>

          {/* State filter temporarily disabled
          <div className="w-full md:w-auto py-3 md:py-1 px-4 flex items-center gap-1 text-gray-400 border-t md:border-t-0 border-gray-600">
            <img
              src="/svgs/home/advisor_card/material-symbols_shield-outline.svg"
              alt="services"
              className="mr-1"
            />
            <select
              value={searchState}
              onChange={(e) => setSearchState(e.target.value)}
              className="w-full md:w-32 truncate outline-none text-[13px] md:text-[12px] font-medium bg-transparent cursor-pointer text-[#374151] appearance-none"
            >
              <option value="">All States</option>
              {stateOptions.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
          */}

          <div
            ref={serviceMenuRef}
            className="relative w-full md:w-auto py-3 md:py-4 px-4 md:px-5 flex items-center gap-1 text-gray-400 border-t md:border-t-0 border-gray-600"
          >
            <img
              src="/svgs/home/advisor_card/charm_square-tick.svg"
              alt="services"
              className="w-4 h-4 flex-shrink-0"
            />

            <button
              type="button"
              onClick={() => setIsServiceMenuOpen((open) => !open)}
              className="w-full md:w-36 flex items-center justify-between gap-2 text-left outline-none text-[13px] md:text-[12px] font-medium bg-transparent cursor-pointer text-[#374151]"
            >
              <span className="truncate">
                {searchService || "All Services"}
              </span>
              <svg
                className={`h-4 w-4 flex-shrink-0 text-[#6B7280] transition-transform ${
                  isServiceMenuOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.512a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {isServiceMenuOpen ? (
              <div className="absolute left-0 top-full z-30 mt-2 w-[220px] overflow-hidden rounded-2xl border border-[#D7D7D7] bg-white shadow-[0_16px_40px_rgba(17,24,39,0.12)]">
                <button
                  type="button"
                  onClick={() => {
                    setSearchService("");
                    setIsServiceMenuOpen(false);
                    setIsSearching(false);
                    setSearchError("");
                  }}
                  className={`flex w-full items-center px-4 py-3 text-left text-[13px] font-medium font-poppins transition-colors ${
                    searchService === ""
                      ? "bg-[#0A4A4A] text-white"
                      : "text-[#374151] hover:bg-[#F8F6F1]"
                  }`}
                >
                  All Services
                </button>
                {serviceOptions.map((service) => (
                  <button
                    key={service}
                    type="button"
                    onClick={() => {
                      setSearchService(service);
                      setIsServiceMenuOpen(false);
                      setIsSearching(false);
                      setSearchError("");
                    }}
                    className={`flex w-full items-center px-4 py-3 text-left text-[13px] font-medium font-poppins transition-colors ${
                      searchService === service
                        ? "bg-[#0A4A4A] text-white"
                        : "text-[#374151] hover:bg-[#F8F6F1]"
                    }`}
                  >
                    {service}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="w-full md:flex-[1.5] p-4 md:p-0 md:py-4 md:px-5 flex items-center border-t md:border-t-0 border-gray-600">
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
                onChange={(e) => {
                  setSearchName(e.target.value);
                  setIsSearching(false);
                  setSearchError("");
                }}
                className="w-full outline-none text-[13px] md:text-[12px] placeholder-gray bg-transparent text-[#111827] truncate font-medium"
              />
            </div>
          </div>
        </div>

        {hasSearchInputs && searchError ? (
          <p className="mb-4 text-sm font-poppins text-[#B91C1C]">
            {searchError}
          </p>
        ) : null}

        {hasSearchInputs && isSearching ? (
          <p className="mb-4 text-sm font-poppins text-[#6B7280]">
            Searching...
          </p>
        ) : null}

        <div className="flex overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden items-center gap-3 mb-10 font-poppins">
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
            <span className="text-[#facc15] text-[15px] leading-none">
              {"\u2605"}
            </span>
            Top Rated
          </button>

          <button
            onClick={() => setActiveFilter("verified")}
            className={`cursor-pointer px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 shadow-sm tracking-wide border ${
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
            <span className="text-[#f59e0b] text-[15px] leading-none">
              {"\u{1F3C6}"}
            </span>
            MDRT
          </button>

          <button
            onClick={() => setActiveFilter("cot")}
            className={`cursor-pointer px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm tracking-wide border ${
              activeFilter === "cot"
                ? "bg-[#115e59] text-white"
                : "bg-white text-[#374151] border-gray-200"
            }`}
          >
            <span className="text-[#f59e0b] text-[15px] leading-none">
              {"\u{1F3C6}"}
            </span>
            COT
          </button>

          <button
            onClick={() => setActiveFilter("tot")}
            className={`cursor-pointer px-5 py-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm tracking-wide border ${
              activeFilter === "tot"
                ? "bg-[#115e59] text-white"
                : "bg-white text-[#374151] border-gray-200"
            }`}
          >
            <span className="text-[#f59e0b] text-[15px] leading-none">
              {"\u{1F3C6}"}
            </span>
            TOT
          </button>
        </div>

        <div className="mb-12 w-full overflow-x-auto overflow-y-hidden px-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {displayedAdvisors.length ? (
            <div
              className={`
                flex lg:grid
                xl:grid-cols-3
                lg:grid-cols-2
                lg:gap-3 xl:gap-5
                w-max lg:w-full
                py-2
                animate-marquee lg:animate-none
                pause-on-interaction
              `}
            >
              <div className="flex gap-5 md:gap-3 lg:contents pr-5 md:pr-3 lg:pr-0">
                {displayedAdvisors.map((advisor, index) => (
                  <div
                    key={`group1-${advisor.id ?? index}`}
                    className="w-[88vw] sm:w-[400px] md:w-[46vw] lg:w-full lg:max-w-[520px] lg:mx-auto flex-shrink-0 lg:flex-shrink-0"
                  >
                    <AdvisorCard {...advisor} />
                  </div>
                ))}
              </div>

              <div
                aria-hidden="true"
                // className="flex gap-5 md:gap-3 lg:hidden pr-5 md:pr-3"
                className="hidden"
              >
                {displayedAdvisors.map((advisor, index) => (
                  <div
                    key={`group2-${advisor.id ?? index}`}
                    className="w-[88vw] sm:w-[400px] md:w-[46vw] flex-shrink-0"
                  >
                    <AdvisorCard {...advisor} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-[#D7D7D7] bg-white px-6 py-12 text-center font-poppins text-[#374151] shadow-sm">
              No public advisors matched your search.
            </div>
          )}
        </div>

        {/* <div className="flex justify-center mt-6">
          <button
            type="button"
            onClick={resetSearch}
            className="cursor-pointer text-[10px] md:text-[16px] bg-[#0A4A4A] rounded-4xl hover:bg-[#076868] text-[#e28c33] flex w-[80%] px-6 py-3 font-bold md:px-[22px] md:py-[14px] justify-center items-center gap-[10px]"
          >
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
        </div> */}
      </div>
    </section>
  );
}

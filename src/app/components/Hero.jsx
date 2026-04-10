"use client";
import { animate, useMotionValue } from "framer-motion";
import { div } from "framer-motion/client";
import { MoveRight } from "lucide-react";
import React, { useEffect, useState } from "react";

const Hero = () => {

  const formatWithPlus = (num) => {
  if (num >= 1000) return Math.floor(num / 100) * 100 + "+";
  if (num >= 100) return Math.floor(num / 10) * 10 + "+";
  return num + "+";
};

  const CountUp = ({ value }) => {
    const motionValue = useMotionValue(0);
    const [display, setDisplay] = useState(0);

    useEffect(() => {
      const controls = animate(motionValue, value, {
        duration: 3, // seconds
        onUpdate: (v) => setDisplay(Math.floor(v)), // update displayed value
      });

      return () => controls.stop();
    }, [value, motionValue]);
    return <p className="text-3xl font-bold text-(--ct-as-badges-accents,#F59E0B)">{formatWithPlus(display)}</p>;
  };
  const CountData = [
    {
      count: 1000,
      title: "Verified Advisors",
    },
    {
      count: 5000,
      title: "Cities Covered",
    },
    {
      count: 100,
      title: "Verified reviews",
    },
  ];
  return (
    <section id="home" className="flex flex-col bg-(--Pearl-Whitepage-background,#F8F6F1) overflow-hidden pt-45.5">
      <div className="h-184 w-full md:w-300 mx-auto mt-28 grid sm:grid-cols-1 md:grid-cols-2 gap-10 items-center">
        {/* Left side Panel */}
        <div className="flex flex-col h-full justify-between gap-6">
          <span className="flex items-center gap-2.5 py-3.5 px-5.5 rounded-[30px] border border-[#D7D7D7] bg-white w-max">
            <span className="h-2 w-2 rounded-full bg-orange-300"></span>
            <p className="font-poppins text-xs md:text-sm">India's First Credibility Platform for Insurance Advisors</p>
          </span>
          <p className="text-(--ct-as-badges-accents,#F59E0B) text-xl md:text-7xl font-cormorant font-bold leading-16">One Credible Profile.</p>
          <span className="text-(--primary-900,#0A4A4A) text-2xl md:text-[64px] font-cormorant font-bold leading-16">
            <p>That Speaks</p>
            <p>Before You Do.</p>
          </span>
          <p className="w-107 leading-9 font-poppins text-(--Body-content,#374151) text-sm md:text-lg">
            “Build a verified, scored and shareable profile that showcases who
            you are, what you’ve achieved, and why clients trust you - all in
            one place.”{" "}
          </p>
          <button className="w-74.75 h-13 py-3.5 px-5.5 flex items-center gap-2 bg-(--primary-900,#0A4A4A) rounded-3xl text-(--ct-as-badges-accents,#F59E0B) hover:text-(--ct-as-badges-accents,#F59E0B) text-lg hover:rounded-[30px] hover:bg-(--Primary-800,#076868) hover:shadow-[0_0_8px_2px_rgba(13,96,96,0.25)] cursor-pointer transition duration-300">
            <p>create your Free Profile</p>
            <span>
              <MoveRight />
            </span>
          </button>
        </div>
        {/* Right side pannel */}
        <div className="md:pr-25 h-full">
          <div className="h-full"></div>
        </div>
      </div>
      {/* Count Bar */}
      <div className="grid grid-cols-1  md:grid-cols-3 items-center mt-21.25  mb-16 md:px-18.5 lg:px-37.5 bg-(--primary-900,#0A4A4A) font-poppins ">
        {CountData.map((item, index) => (
          <div key={index} className="flex flex-col md:flex-row items-center gap-4 border-r border-r-[#919191] p-4">
            <CountUp value={item.count} />
            <p className="text-sm text-(--Pearl-Whitepage-background,#F8F6F1)">{item.title}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Hero;

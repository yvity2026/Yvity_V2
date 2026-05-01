"use client";
import { animate, useMotionValue, motion } from "framer-motion";
import { div } from "framer-motion/client";
import { MoveRight } from "lucide-react";
import React, { useEffect, useState } from "react";
import { advisors } from "./home/FindAdvisors";
import { FaArrowRight } from "react-icons/fa";
import { AdvisorCard } from "./home-features/advisor-card";
//  import { motion, animate, useMotionValue } from "framer-motion";
// import { useEffect, useState } from "react";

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
        onUpdate: (v) => setDisplay(Math.floor(v)), // update displayed
      });

      return () => controls.stop();
    }, [value, motionValue]);
    return (
      <p className="text-3xl font-bold text-(--ct-as-badges-accents,#F59E0B)">
        {formatWithPlus(display)}
      </p>
    );
  };

  const DIGIT_HEIGHT = 40; // adjust based on font size

  const RollingDigit = ({ digit }) => {
    const y = useMotionValue(0);
    const [currentDigit, setCurrentDigit] = useState(0);

    useEffect(() => {
      const controls = animate(currentDigit, digit, {
        duration: 1.5,
        ease: "easeOut",
        onUpdate: (latest) => {
          setCurrentDigit(latest);
        },
      });

      return () => controls.stop();
    }, [digit]);

    return (
      <div className="h-[40px] overflow-hidden">
        <motion.div
          style={{ y: -(currentDigit * DIGIT_HEIGHT) }}
          className="flex flex-col"
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <div
              key={n}
              className="h-[40px] text-md md:text-xl flex items-center justify-center  lg:text-3xl font-bold text-(--ct-as-badges-accents,#F59E0B)"
            >
              {n}
            </div>
          ))}
        </motion.div>
      </div>
    );
  };

  const RollingNumber = ({ value }) => {
    const digits = String(value).split("");

    return (
      <div className="flex items-center">
        {digits.map((d, i) => (
          <RollingDigit key={i} digit={Number(d)} />
        ))}
        <span className="ml-1 text-sm md:text-2xl xl:text-3xl font-semibold text-(--ct-as-badges-accents,#F59E0B) text-[#F59E0B]">
          +
        </span>
      </div>
    );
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
    <section
      id="home"
      className="flex flex-col bg-(--Pearl-Whitepage-background,#F8F6F1) overflow-x-hidden h-full"
    >
      <div className="h-full w-full max-w-384 mx-auto px-4 md:px-6 lg:px-18 sm:px-1 mt-20 md:mt-26 lg:mt-28 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left side Panel */}
        <motion.div
          className="flex flex-col h-full gap-6 items-start lg:items-center  justify-between lg:items-start lg:col-span-7"
          initial={{ x: -100, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="flex items-center gap-2 py-1 xl:py-1 px-2 rounded-[30px] border border-[#D7D7D7] bg-white max-w-full">
            <motion.span
              className="h-2 w-2 rounded-full bg-orange-300"
              animate={{ scale: [0.5, 1, 0.5] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <p className="font-poppins text-[9px]  md:text-[13px] break-words whitespace-normal text-left md:text-sm text-[var(--primary-900,#0A4A4A)] font-semibold">
              India's First Credibility Platform for Insurance Advisors
            </p>
          </span>
          {/* text main */}
          <span className="flex flex-col gap-1 md:gap-3 text-(--primary-900,#0A4A4A) text-[35px]  md:text-[64px] font-cormorant font-bold leading-9  lg:leading-16">
            <p className="text-(--ct-as-badges-accents,#F59E0B) w-full text-left md:text-left  font-cormorant font-bold">
              Build a Credible Profile.
            </p>
            <p className="">That Speaks</p>
            <p className="">Before You Do.</p>
          </span>
          <p className="w-full leading-5 md:leading-9 font-poppins text-(--Body-content,#374151) text-left lg:text-left text-[12px] leading-4 md:text-[15px] px-1 md:px-1 md:text-lg">
            “Build a verified, scored and shareable profile that showcases who
            you are, what you’ve achieved, and why clients trust you - all in
            one place.”{" "}
          </p>
          <button className="font-poppins text-[12px] py-3 px-6 md:py-[14px] md:px-[22px]  flex items-center gap-[10px] bg-(--primary-900,#0A4A4A) rounded-3xl text-(--ct-as-badges-accents,#F59E0B) hover:text-(--ct-as-badges-accents,#F59E0B)  text-md  md:text-[16px] hover:rounded-[30px] hover:bg-(--Primary-800,#076868) hover:shadow-[0_0_8px_2px_rgba(13,96,96,0.25)] cursor-pointer transition-all duration-300">
            <p className="mx-auto font-semibold">Create Your Free Profile</p>
            <span>
              <FaArrowRight />
            </span>
          </button>
        </motion.div>
        {/* Right side pannel */}
        {/* <div className="xl:pr-25 md:mx-auto h-full lg:col-span-5"> */}
        {/* <div className="h-full z-0 relative">   Dup*/}
        {/* <AdvisorCard {...advisors[0]} /> */}
        {/* </div>  Dup */}
        {/* </div> */}
        {/* Right side pannel */}
        <motion.div
          className="xl:pr-25 md:mx-auto h-full lg:col-span-5"
          initial={{ x: 100, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          viewport={{ once: true, margin: "-100px" }}
        >
          <div className="md:w-[450px] lg:w-[400px] sm:p-4  xl:w-auto mx-auto">
            <AdvisorCard
              {...advisors[0]}
              isButtonHover={true}
              ButtonText={true}
            />
          </div>
        </motion.div>
      </div>
      {/* Count Bar */}
      <div className="grid  w-full grid-cols-3 items-center mt-4 md:mt-20 md:mb-16 md:px-4.5 lg:px-20.5 xl:px-[270px] bg-(--primary-900,#0A4A4A) font-poppins">
        {CountData.map((item, index) => (
          <div
            key={index}
            className="flex flex-col md:flex-row items-center md:gap-4 py-2"
          >
            <RollingNumber value={item.count} />

            <p className="text-[10px] font-poppins md:text-xs lg:text-sm text-(--Pearl-Whitepage-background,#F8F6F1)">
              {item.title}
            </p>
            {index !== CountData.length - 1 && (
              <span className="hidden md:block  w-0.5 h-12 bg-[#919191]"></span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Hero;

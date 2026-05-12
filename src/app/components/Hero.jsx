"use client";
import { animate, useMotionValue, motion, AnimatePresence } from "framer-motion";
import { div } from "framer-motion/client";
import { MoveRight } from "lucide-react";
import React, { useEffect, useState } from "react";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";
import { AdvisorCard } from "./home-features/advisor-card";
import RegistrationModal from "../auth/RegistrationModal";
import LoginModal from "../auth/LoginModal";
//  import { motion, animate, useMotionValue } from "framer-motion";
// import { useEffect, useState } from "react";

const Hero = ({ advisor }) => {
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % advisor.length);
  };
  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + advisor.length) % advisor.length);
  };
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
  useEffect(() => {
  if (advisor.length <= 1) return;
  
  const interval = setInterval(() => {
    setCurrentIndex((prev) => (prev + 1) % advisor.length);
  }, 4000); // Wait 4 seconds between slides
  
  return () => clearInterval(interval);
}, [advisor.length])

  return (
    <section
      id="home"
      className="flex flex-col bg-(--Pearl-Whitepage-background,#F8F6F1) overflow-x-hidden h-full  md:pt-24 lg:pt-25.5 xl:pt-28 "
    >
      <div className="h-full w-full md:max-w-384 mx-auto px-4 md:px-6 lg:px-18 sm:px-1 mt-24 md:mt-0 lg:mt-0 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-4 items-stretch ">
        {/* Left side Panel */}
        <motion.div
          className="flex flex-col h-full gap-6 items-start  justify-between lg:items-start lg:col-span-7  md:mr-20"
          initial={{ x: -100, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="flex items-center gap-2 py-1 xl:py-1 px-2 rounded-[30px] border border-[#D7D7D7] bg-white md:max-w-full">
            <motion.span
              className="h-2 w-2 rounded-full bg-orange-300"
              animate={{ scale: [0.5, 1, 0.5] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <p className="font-poppins text-[9px] md:text-[12px] lg:text-[14px] whitespace-nowrap text-left text-[var(--primary-900,#0A4A4A)] font-semibold p-0 md:p-1">
              India's First Credibility Platform for Insurance Advisors
            </p>
          </span>
          <span className="flex flex-col gap-1 md:gap-3 text-(--primary-900,#0A4A4A) text-[30px] sm:text-[55px]  md:text-[64px] font-cormorant font-bold leading-8 sm:leading-16 lg:leading-14">
            <p className="text-(--ct-as-badges-accents,#F59E0B) w-full text-left whitespace-nowrap md:whitespace-normal">
              Build a Credible Profile.
            </p>
            <p>That Speaks</p>
            <p>Before You Do.</p>
          </span>
          <p className="w-full leading-6 md:leading-9 lg:leading-8 xl:leading-9 font-poppins text-[#374151] text-left  text-[12px] md:text-[18px] px-1 md:px-1 md:text-lg">
            “Build a verified, scored and shareable profile that showcases who
            you are, what you’ve achieved, and why clients trust you - all in
            one place.”{" "}
          </p>
          <button
            onClick={() => setIsRegistrationOpen(true)}
            className="font-poppins py-3 px-6 md:px-[36px] md:py-[14px] flex items-center rounded-full gap-[10px] bg-(--primary-900,#0A4A4A) text-(--ct-as-badges-accents,#F59E0B) hover:text-(--ct-as-badges-accents,#F59E0B)  text-[13px]  md:text-lg  hover:bg-(--Primary-800,#076868) hover:shadow-[0_0_8px_2px_rgba(13,96,96,0.25)] cursor-pointer transition-all duration-300"
          >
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
{advisor?.length > 0 && (
  <motion.div
    className="p-0 xl:pr-12.5 xl:pl-12.5 flex justify-center items-center mx-auto h-full w-full lg:col-span-5 overflow-visible"
    initial={{ x: 100, opacity: 0 }}
    whileInView={{ x: 0, opacity: 1 }}
    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
    viewport={{ once: true, margin: "-100px" }}
  >
    <div className="relative w-full max-w-md mx-auto px-4 sm:px-6">
      {/* <button
        onClick={prevSlide}
        className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-white bg-opacity-50 hover:bg-opacity-75 rounded-full p-2 transition-all duration-300"
      >
        <FaArrowLeft className="text-gray-700" />
      </button> */}
      <div className="relative flex items-center justify-center min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            className="w-full"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
              duration: 0.5,
            }}
          >
            <motion.div
              animate={{
                scale: [1, 1.03, 1],
              }}
              transition={{
                duration: 0.5,
                delay: 0.2,
                ease: "easeOut",
                times: [0, 0.5, 1],
              }}
            >
              <AdvisorCard {...advisor[currentIndex]} isButtonHover={true} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      {/* <button
        onClick={nextSlide}
        className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-white bg-opacity-50 hover:bg-opacity-75 rounded-full p-2 transition-all duration-300"
      >
        <FaArrowRight className="text-gray-700" />
      </button> */}
      <div className="flex justify-center space-x-2 mt-4">
        {advisor.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-3 rounded-full transition-all duration-300 ${index === currentIndex ? 'w-6 bg-[#0A4A4A]' : 'w-3 bg-gray-300'}`}
          />
        ))}
      </div>
    </div>
  </motion.div>
)}

      </div>
      {/* Count Bar */}
      <div className="grid  w-full grid-cols-3 items-center mt-20 sm:mt-16 md:mb-0 md:pl-6 lg:px-20.5 xl:px-[270px] bg-(--primary-900,#0A4A4A) font-poppins">
        {CountData.map((item, index) => (
          <div
            key={index}
            className="flex flex-col md:flex-row items-center justify-center md:gap-4 py-2"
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

      {/* Registration Modal */}
      <RegistrationModal
        isOpen={isRegistrationOpen}
        onClose={() => setIsRegistrationOpen(false)}
        onSwitchToLogin={() => {
          setIsRegistrationOpen(false);
          setIsLoginOpen(true);
        }}
      />
      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSwitchToRegister={() => {
          setIsLoginOpen(false);
          setIsRegistrationOpen(true);
        }}
      />
    </section>
  );
};

export default Hero;

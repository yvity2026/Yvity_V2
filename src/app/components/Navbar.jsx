"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
const Navitems = [
  {
    name: "Home",
    link: "home",
  },
  { name: "How it Works", link: "how-it-works" },
  { name: "Find Advisors", link: "find-advisors" },
  { name: "Testimonials", link: "testimonials" },
  { name: "Pricing", link: "pricing" },
];

export const scrollToSection = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
};

const Navbar = () => {
  const [isopen, setIsOpen] = useState(false);
  return (
    <nav className="fixed top-0 h-14 lg:h-17.5 w-full z-50">
      {/* <div className="h-full flex items-center justify-between w-full max-w-7xl mx-auto p-4 px-8 lg:px-8.5 md:py-5 lg:py-5 rounded-[100px] border border-[#0D6060] md:mt-11 shadow-2xl md:hover:scale-105 md:transition md:duration-800 backdrop-blur-sm bg-[#FAFAFA]"> */}
      {/* <div className="relative h-full flex items-center justify-between w-full md:max-w-[770px] lg:max-w-[1026px] xl:max-w-[1282px] mx-auto p-4 md:px-4 lg:px-6.5 md:py-3 lg:py-3 rounded-[100px] border bg-gradient-to-r from-[#0D6060] to-[#F59E0B] md:mt-9 shadow-2xl md:hover:scale-105 md:transition md:duration-800 bg-[#FAFAFA]">
      <div className=" absolute z-50 h-full flex items-center justify-between w-full md:max-w-2xl lg:max-w-4xl xl:max-w-7xl mx-auto p-4 md:px-6 lg:px-8.5 md:py-5 lg:py-5 rounded-[100px] border border-[#0D6060] md:mt-11 shadow-2xl md:hover:scale-105 md:transition md:duration-800 bg-[#FAFAFA]"> */}
      <div className="relative h-full flex items-center justify-between w-full md:max-w-2xl lg:max-w-4xl xl:max-w-7xl mx-auto p-[1px]  rounded-b-[25px] sm:rounded-[100px] bg-gradient-to-r from-[#0D6060] to-[#F59E0B] md:mt-0.5 shadow-2xl md:hover:scale-105 md:transition md:duration-800">
        <div className="relative z-10 h-full flex items-center justify-between w-full mx-auto p-4 md:px-6 lg:px-8.5 md:py-5 lg:py-5 rounded-b-[25px]  sm:rounded-[100px] bg-[#FAFAFA]">
          <div className="flex items-center justify-center ">
            <Image
              src="/Landing/Navbarlogo.png"
              alt="logo"
              width={70}
              height={70}
            />
          </div>
          {/* Desktop */}
          {/* <div className="hidden md:flex md:items-center h-full md:w-full border-2 border-red-500"> */}
          <div className="hidden md:flex md:items-center h-full justify-end md:gap-4 lg:gap-8 xl:gap-16">
            {/* Navbar Items */}
            <ul className="flex items-center md:gap-2 lg:gap-5 md:text-xs lg:text-sm xl:font-medium xl:gap-10 font-poppins">
              {Navitems.map((item, index) => (
                // <li key={index} className="">
                <li
                  href={item.link}
                  key={index}
                  onClick={() => scrollToSection(item.link)}
                  className="items-stretch relative inline-block group cursor-pointer"
                >
                  {item.name}
                  <span className="absolute left-1/2 bottom-0 h-0.5 w-0 bg-[#F49F0F] transition-all duration-500 ease-out group-hover:w-full group-hover:left-0"></span>
                </li>
                // </li>
              ))}
            </ul>
            {/* Buttons */}
            <div className="flex items-center gap-3 lg:gap-4 xl:gap-6 font-poppins font-medium">
              <button className="h-6 md:text-xs lg:text-sm lg:h-9.5 flex justify-center items-center px-3 py-1.7 lg:px-5.5 lg:py-3.5 rounded-3xl leading-none border-2 border-(--Primary-700,#028382)  hover:border-2 hover:border-(--Primary-800,#076868) hover:bg-(--Primary-800,#076868) hover:text-white font-semibold cursor-pointer">
                Login
              </button>
              <button className="h-6 text-xs lg:text-sm lg:h-9.5 flex justify-center items-center px-3 py-1.7 lg:px-5.5 lg:py-3.5 rounded-3xl gap-2.5 leading-normal bg-[#F49F0F] hover:bg-[#FFAE26] hover:shadow-[2px_2px_4px_2px_rgba(217,119,6,0.25)] cursor-pointer">
                Create Profile
              </button>
            </div>
          </div>

          {/* Mobile */}
          <div className="md:hidden mr-1 max-w-full">
            <button
              onClick={() => {
                setIsOpen((prev) => !prev);
              }}
              className="text-3xl"
            >
              <Menu size={30} />
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Menu */}
      <AnimatePresence>
        {isopen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            //   className="md:hidden absolute top-17.5 left-0 w-full bg-amber-300 flex flex-col items-center gap-6 py-6"
            className="md:hidden fixed top-0 right-0 h-full w-64 bg-(--Pearl-Whitepage-background,#F8F6F1) flex flex-col items-start gap-6 py-6 px-6 z-50"
          >
            <button
              onClick={() => {
                setIsOpen((prev) => !prev);
              }}
              className="text-3xl self-end mr-4 text-gray-900 hover:text-white cursor-pointer"
            >
              <X size={30} />
            </button>
            <ul className="flex flex-col gap-6">
              {Navitems.map((item, index) => (
                <li key={index}>
                  <a
                    href={item.link}
                    onClick={(e) => {
                      e.preventDefault(); // prevent default anchor jump
                      scrollToSection(item.link);
                      setIsOpen((prev) => !prev);
                    }}
                    className="block text-lg font-medium text-gray-700 hover:text-black hover:scale-105 transition duration-300"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
            <div className="self-end flex flex-col h-full gap-2 mt-4 w-full">
              <button className="w-full h-9.5 flex justify-center items-center px-5.5 py-3.5 rounded-3xl leading-none border-2 border-(--Primary-700,#028382)  hover:border-2 hover:border-(--Primary-800,#076868) hover:bg-(--Primary-800,#076868) text-gray-700 font-semibold cursor-pointer">
                Login
              </button>
              <button className="w-full mt-3 h-9.5 flex justify-center items-center px-5.5 py-3.5 rounded-3xl gap-2.5 leading-normal bg-[#F49F0F] hover:bg-[#FFAE26] hover:shadow-[2px_2px_4px_2px_rgba(217,119,6,0.25)] cursor-pointer">
                Create Profile
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;

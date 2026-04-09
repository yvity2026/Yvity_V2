"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
const Navitems = [
  {
    name: "Home",
    link: "/",
  },
  { name: "How it Works", link: "/about" },
  { name: "Find Advisors", link: "/services" },
  { name: "Testimonials", link: "/contact" },
  { name: "Pricing", link: "/contact" },
];

const Navbar = () => {
  const [isopen, setIsOpen] = useState(false);
  return (
    <nav className="sticky top-0 h-14 lg:h-17.5 w-full z-50  md:backdrop:blur-lg">
      <div className="h-full flex items-center justify-between w-full max-w-3xl lg:max-w-325 mx-auto p-4 px-8 lg:px-8.5 md:py-5 lg:py-5 rounded-[100px] border border-[#0D6060] bg-[#FAFAFA] md:mt-11 shadow-2xl md:hover:scale-105 md:transition md:duration-800">
        <div className="flex items-center justify-center ">
          <Image
            src="/Landing/NavbarLogo.png"
            alt="logo"
            width={70}
            height={70}
          />
        </div>
        {/* Desktop */}
        {/* <div className="hidden md:flex md:items-center h-full md:w-full border-2 border-red-500"> */}
        <div className="hidden md:flex md:items-center h-full justify-end md:gap-6 lg:gap-16">
          {/* Navbar Items */}
          <ul className="flex items-center md:gap-5 md:text-sm lg:text-lg lg:gap-10">
            {Navitems.map((item, index) => (
              <li key={index} className="">
                <Link href="/">{item.name}</Link>
              </li>
            ))}
          </ul>
          {/* Buttons */}
          <div className="flex items-center gap-3 lg:gap-6">
            <button className="h-6 text-xs lg:text-lg lg:h-9.5 flex justify-center items-center px-3 py-1.7 lg:px-5.5 lg:py-3.5 rounded-3xl leading-none border-2 border-(--Primary-700,#028382)  hover:border-2 hover:border-(--Primary-800,#076868) hover:bg-(--Primary-800,#076868) hover:text-white font-semibold cursor-pointer">
              Login
            </button>
            <button className="h-6 text-xs lg:text-lg lg:h-9.5 flex justify-center items-center px-3 py-1.7 lg:px-5.5 lg:py-3.5 rounded-3xl gap-2.5 leading-normal bg-[#F49F0F] hover:bg-[#FFAE26] hover:shadow-[2px_2px_4px_2px_rgba(217,119,6,0.25)] cursor-pointer">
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
            <Menu size={35} />
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isopen && (
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.5 }}
              //   className="md:hidden absolute top-17.5 left-0 w-full bg-amber-300 flex flex-col items-center gap-6 py-6"
              className="md:hidden fixed top-0 right-0 h-full w-64 bg- flex flex-col items-start gap-6 py-6 px-6 z-50 backdrop:blur-3xl bg-black bg-opacity-30"
            >
              <button
                onClick={() => {
                  setIsOpen((prev) => !prev);
                }}
                className="text-3xl self-end mr-4 text-gray-200 hover:text-white cursor-pointer"
              >
                <X size={35} />
              </button>
              {Navitems.map((item, index) => (
                <Link key={index} href="/" className="text-lg font-medium text-gray-300 hover:text-white hover:scale-3d transition duration-300">
                  {" "}
                  {item.name}
                </Link>
              ))}
              <div className="self-end flex flex-col h-full gap-2 mt-4 w-full">
                <button className="w-full h-9.5 flex justify-center items-center px-5.5 py-3.5 rounded-3xl leading-none border-2 border-(--Primary-700,#028382)  hover:border-2 hover:border-(--Primary-800,#076868) hover:bg-(--Primary-800,#076868) text-white font-semibold cursor-pointer">
                  Login
                </button>
                <button className="w-full mt-3 h-9.5 flex justify-center items-center px-5.5 py-3.5 rounded-3xl gap-2.5 leading-normal bg-[#F49F0F] hover:bg-[#FFAE26] hover:shadow-[2px_2px_4px_2px_rgba(217,119,6,0.25)] cursor-pointer">
                  Create Profile
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;

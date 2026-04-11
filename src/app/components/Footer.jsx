"use client";
import Image from "next/image";
import React from "react";

const Footer = () => {
  const FooterItems = [
    {
      title: "Platforms",
      items: ["Find Advisors", "How YVIRY Works", "Testimonials", "Pricing", "FAQ"],
    },
    {
      title: "For Advisors",
      items: ["Create Free Profile", "Advisors Login", "Customer Login"],
    },
    {
      title: "Company",
      items: ["About YVITY", "Contact Us", "Privacy Policy", "Terms & Conditions"],
    },
  ];

  return (
    <footer className="w-full bg-(--Primary-950,#003234) py-10 md:py-13">
      
      {/* First Layer */}
      <div className="max-w-384 mx-auto px-4 sm:px-1 md:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        
        {/* Logo & Description */}
        <div className="flex flex-col gap-4 text-[#B5B5B5]">
          <Image
            src="/Landing/Navbarlogo.png"
            alt="logo"
            width={70}
            height={70}
          />

          <p className="text-sm md:text-base leading-relaxed">
            India's First Credibility Platform for Insurance Advisors — Where every Insurance Advisor builds one verified profile that proves their Identity, Visibility and Trust to every client.
          </p>

          <p className="text-sm md:text-base font-semibold text-(--ct-as-badges-accents,#F59E0B)">
            Credibility That Connects.
          </p>
        </div>

        {/* Footer Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-white">
          {FooterItems.map((item, index) => (
            <div key={index} className="flex flex-col gap-3">
              
              <h1 className="text-base md:text-lg font-bold">
                {item.title}
              </h1>

              <ul className="flex flex-col gap-2">
                {item.items.map((subitem, subindex) => (
                  <li
                    key={subindex}
                    className="text-xs md:text-sm text-[#B5B5B5] hover:text-white transition cursor-pointer"
                  >
                    {subitem}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-600/50 mt-10"></div>

      {/* Second Layer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center py-6 gap-3 text-xs md:text-sm text-gray-400 text-center md:text-left">
        <p>
          &copy; 2026 Medhaara Innovations Private Limited. All rights reserved.
        </p>
        <p>A Brand of Medhaara Innovations Pvt Ltd</p>
      </div>
    </footer>
  );
};

export default Footer;
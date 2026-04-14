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
      <div className="max-w-384 mx-auto text-wrap px-4 sm:px-1 md:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-34 xl:gap-96 w-full">
        
        {/* Logo & Description */}
        <div className="flex flex-col gap-4 text-[#B5B5B5]">
          <Image
            src="/Landing/Navbarlogo.png"
            alt="logo"
            width={70}
            height={70}
          />

          <p className="text-sm md:text-base leading-relaxed font-nunito">
            India's First Credibility Platform for Insurance Advisors — Where every Insurance Advisor builds one verified profile that proves their Identity, Visibility and Trust to every client.
          </p>

          <p className="text-sm md:text-base font-semibold text-(--ct-as-badges-accents,#F59E0B) font-nunito">
            Credibility That Connects.
          </p>
        </div>

        {/* Footer Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 justify-items-center gap-8 text-white font-poppins w-full">
          {FooterItems.map((item, index) => (
            <div key={index} className="flex flex-col gap-3">
              
              <h1 className="text-xs md:text-lg font-semibold leading-normal lg:text-sm xl:text-base">
                {item.title}
              </h1>

              <ul className="flex flex-col gap-2">
                {item.items.map((subitem, subindex) => (
                  <li
                    key={subindex}
                    className="text-xs xl:text-sm font-normal text-[#B5B5B5] hover:text-white transition cursor-pointer font-nunito self-stretch"
                  >
                    <a href={item.link}>{subitem}</a>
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
      <div className="max-w-384 mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center py-6 gap-3 text-xs md:text-sm text-gray-400 text-center md:text-left font-nunito">
        <p>
          &copy; 2026 Medhaara Innovations Private Limited. All rights reserved.
        </p>
        <p>A Brand of Medhaara Innovations Pvt Ltd</p>
      </div>
    </footer>
  );
};

export default Footer;
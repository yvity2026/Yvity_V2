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
    <footer className="w-full bg-(--Primary-950,#003234) py-13">
      {/* First Layer */}
      <div className="max-w-[1300px] mx-auto px-30 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Logo & Description */}
        <div className="flex flex-col gap-4 text-[#B5B5B5]">
          <Image src="/Landing/NavbarLogo.png" alt="logo" width={70} height={70} />
          <p className="text-sm md:text-base">
            India's First Credibility Platform for Insurance Advisors — Where every Insurance Advisor builds one verified profile that proves their Identity, Visibility and Trust to every client.
          </p>
          <p className="text-sm md:text-base font-semibold text-(--ct-as-badges-accents,#F59E0B) ">Credibility That Connects.</p>
        </div>

        {/* Footer Links */}
        <div className="flex text-white flex-wrap gap-10 md:gap-20">
          {FooterItems.map((item, index) => (
            <div key={index} className="flex flex-col gap-3 min-w-30">
              <h1 className="text-lg font-bold">{item.title}</h1>
              <ul className="flex flex-col gap-2">
                {item.items.map((subitem, subindex) => (
                  <li
                    key={subindex}
                    className="text-sm text-[#B5B5B5] hover:scale-105 hover:text-white transition duration-300  cursor-pointer"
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
      <div className="border-t border-gray-300 mt-10 max-w-7xl mx-auto"></div>

      {/* Second Layer */}
      <div className="max-w-325 mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center mt-4 gap-4 text-sm text-gray-600">
        <p>&copy; 2026 Medhaara Innovations Private Limited. All rights reserved.</p>
        <p>A Brand of Medhaara Innovations Pvt Ltd</p>
      </div>
    </footer>
  );
};

export default Footer;
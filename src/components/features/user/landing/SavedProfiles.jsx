"use client"
import React, { useEffect } from 'react';
import { IoPricetag } from 'react-icons/io5';
import { useFetchSavedProfiles } from '@/hooks/useSavedProfiles';
import { AdvisorCard } from '@/app/components/home-features/advisor-card';

const SavedProfiles = () => {
  const {
    profiles,
    isLoading,
    error,
    fetchProfiles,
  } = useFetchSavedProfiles();

  useEffect(() => {
    fetchProfiles(1, 12);
  }, [fetchProfiles]);

  const isEmpty = !isLoading && !error && profiles.length === 0;

  return (
    <section className="w-full bg-[#F9F8F3] py-8 md:py-10 sm:px-5 md:px-4 lg:px-6 xl:px-10 2xl:px-9 min-h-[400px]">
      <div className="mx-auto">
        
        {/* Title */}
        <h2 className="xl:text-[48px] md:text-4xl font-cormorant text-[#111827] font-bold ml-2 mb-10 leading-[50px]">
          My Saved <span className="text-[#F59E0B] italic font-bold">Profiles</span>
        </h2>

        {/* Content Container */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 min-h-[300px] px-2 md:px-3 py-4 w-full">
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[240px] text-[#6b7280]">
              Loading saved profiles...
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center min-h-[240px] text-[#dc2626]">
              <p className="font-medium">Unable to load saved profiles.</p>
              <p className="text-sm mt-2">{error}</p>
            </div>
          ) : isEmpty ? (
            /* Empty State */
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                {/* Rotated Tag Icon to match the screenshot */}
                <IoPricetag 
                  size={32} 
                  className="text-[#FF4D6D] transform -rotate-45" 
                />
              </div>
              
              <h3 className="text-[#374151] text-center text-[20px] font-medium font-[Poppins] leading-[16px] mb-4">
                No saved profiles yet
              </h3>
              
              <p className="text-sm text-[#6B7280] text-[14px] font-medium font-[Poppins] leading-[16px]">
                Browse advisors and tap save to bookmark them here
              </p>
            </div>
          ) : (
            /* Grid for Saved Cards */
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5 w-full p-1 md:p-2">
              {profiles.map((advisor) => (
                <AdvisorCard key={advisor.id} {...advisor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SavedProfiles;
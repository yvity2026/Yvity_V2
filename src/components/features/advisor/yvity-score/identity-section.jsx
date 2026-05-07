import { IdCard } from "lucide-react";
import { InfoBox, ProgressRow, SectionWrapper } from "./score-components";

export default function IdentitySection({ identity }) {
  return (
    <SectionWrapper
      title="Identity"
      icon={IdCard}
      score={identity.total}
      max={identity.max}
    >
      <ProgressRow
        label="Selfie Verification"
        icon="🤳"
        score={identity.selfie}
        max={10}
      />
      <ProgressRow
        label="Mobile and Email Verification"
        icon="📱"
        score={identity.mobile}
        max={5}
      />
      <ProgressRow
        label="IRDAI License"
        icon="🏛️"
        score={identity.irda}
        max={5}
      />
      <ProgressRow
        label="Intro Video"
        icon="🎥"
        score={identity.introVideo}
        max={10}
      />

      {(
        identity.missingIntroVideoPoints > 0 ||
        identity.introVideoUpgradeRequired ||
        identity.irdaUpgradeRequired ||
        identity.irdaPendingVerification
      ) && (
        <div className="pl-8 pr-2 mt-4 space-y-3">
          {identity.introVideoUpgradeRequired ? (
            <InfoBox
              title="Upgrade to Gold to unlock intro video points"
              subtitle="Intro video is available only on the Gold plan. Upgrade to earn these 10 identity points."
              badge="+10 pts available"
            />
          ) : null}

          {!identity.introVideoUpgradeRequired &&
            identity.missingIntroVideoPoints > 0 && (
            <InfoBox
              title="Add intro video to earn full points"
              subtitle="Upload a short intro video on your profile to unlock the remaining identity score."
              badge={`+${identity.missingIntroVideoPoints} pts available`}
            />
            )}

          {identity.irdaUpgradeRequired && (
            <InfoBox
              title="Upgrade plan to unlock IRDAI points"
              subtitle="Your IRDAI certificate is uploaded. Upgrade to Silver or Gold to earn these 5 identity points."
              badge="+5 pts available"
            />
          )}

          {identity.irdaPendingVerification && (
            <InfoBox
              title="IRDAI certificate uploaded"
              subtitle="IRDAI points are added after your license is verified by the YVITY team."
              badge="Verification pending"
            />
          )}
        </div>
      )}
    </SectionWrapper>
  );
}

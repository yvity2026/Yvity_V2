import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import {
  calculateTotalClients,
  calculateTotalExperienceYears,
  formatExperienceDisplay,
} from "@/lib/advisor/publicMetrics";
import {
  hasFoundingAdvisorBadge,
  hasGoldPlan,
  hasVerifiedTick,
} from "@/lib/advisor/planFeatures";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#F4F7F7",
    color: "#102A2A",
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.35,
    paddingBottom: 42,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  topCard: {
    backgroundColor: "#0A4A4A",
    borderRadius: 16,
    color: "#FFFFFF",
    padding: 18,
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
  },
  avatar: {
    borderRadius: 999,
    height: 72,
    objectFit: "cover",
    width: 72,
  },
  avatarFallback: {
    alignItems: "center",
    backgroundColor: "#E6F1EF",
    borderRadius: 999,
    color: "#0A4A4A",
    display: "flex",
    height: 72,
    justifyContent: "center",
    textAlign: "center",
    width: 72,
  },
  avatarFallbackText: {
    fontSize: 22,
    fontWeight: 700,
  },
  topContent: {
    flex: 1,
  },
  advisorName: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: 700,
    lineHeight: 1.2,
  },
  advisorMeta: {
    color: "#D4E6E2",
    fontSize: 9.5,
    marginTop: 4,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    width: "100%",
    marginTop: 8,
    justifyContent: "center",
  },
  badge: {
    alignItems: "center",
    backgroundColor: "#E8F1EE",
    borderRadius: 999,
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    color: "#0A4A4A",
    fontSize: 8,
    fontWeight: 700,
    textAlign: "center",
  },
  scoreBox: {
    alignItems: "center",
    backgroundColor: "#083A3A",
    borderRadius: 14,
    minWidth: 82,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  scoreValue: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: 700,
  },
  scoreLabel: {
    color: "#D4E6E2",
    fontSize: 8,
    marginTop: 8,
    textTransform: "uppercase",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 10,
    width: "31.5%",
  },
  statLabel: {
    color: "#5B7171",
    fontSize: 8,
    textTransform: "uppercase",
  },
  statValue: {
    color: "#0A4A4A",
    fontSize: 13,
    fontWeight: 700,
    marginTop: 3,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginTop: 12,
    padding: 14,
  },
  sectionTitle: {
    color: "#0A4A4A",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 8,
  },
  bodyText: {
    color: "#425B5B",
    fontSize: 9.5,
  },
  contactGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  contactItem: {
    backgroundColor: "#F6FAFA",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 9,
    width: "48.5%",
  },
  contactLabel: {
    color: "#6A8080",
    fontSize: 7.5,
    textTransform: "uppercase",
  },
  contactValue: {
    color: "#163232",
    fontSize: 9.5,
    fontWeight: 700,
    marginTop: 3,
  },
  itemCard: {
    borderBottomColor: "#E4ECEC",
    borderBottomWidth: 1,
    paddingBottom: 10,
    paddingTop: 10,
  },
  itemCardFirst: {
    borderTopWidth: 0,
    paddingTop: 0,
  },
  itemTitle: {
    color: "#102A2A",
    fontSize: 10.5,
    fontWeight: 700,
  },
  itemSubtitle: {
    color: "#5E7373",
    fontSize: 8.5,
    marginTop: 2,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 6,
  },
  chip: {
    backgroundColor: "#EDF5F4",
    borderRadius: 999,
    color: "#1B4E4E",
    fontSize: 7.5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  listText: {
    color: "#425B5B",
    fontSize: 8.8,
    marginTop: 5,
  },
  galleryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  galleryCard: {
    backgroundColor: "#F6FAFA",
    borderRadius: 12,
    padding: 10,
    width: "48.5%",
  },
  galleryImage: {
    borderRadius: 10,
    height: 92,
    objectFit: "cover",
    width: "100%",
  },
  galleryCaption: {
    color: "#274545",
    fontSize: 8.8,
    fontWeight: 700,
    marginTop: 6,
  },
  footerLeft: {
    bottom: 16,
    color: "#6F8484",
    fontSize: 8,
    left: 24,
    position: "absolute",
  },
  footerRight: {
    bottom: 16,
    color: "#6F8484",
    fontSize: 8,
    position: "absolute",
    right: 24,
    textAlign: "right",
  },
});

function toText(value, fallback = "-") {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return toText(value);
  }

  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatLocation(city) {
  const value = String(city || "").trim();

  if (!value) {
    return "";
  }

  if (/^nellore$/i.test(value)) {
    return "Nellore, AP";
  }

  return value;
}

function getAverageRating(items = []) {
  const ratings = items
    .map((item) => Number(item?.testimonial_rating ?? 0))
    .filter((rating) => Number.isFinite(rating) && rating > 0);

  if (!ratings.length) {
    return 0;
  }

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return Number((total / ratings.length).toFixed(1));
}

function getServiceLabels(services = []) {
  return [
    ...new Set(
      services
        .flatMap((service) => {
          const value =
            service?.service ||
            service?.service_type ||
            service?.name ||
            service?.category;

          return Array.isArray(value) ? value : [value];
        })
        .filter(Boolean),
    ),
  ];
}

function isMeaningfulProfileText(value) {
  const text = String(value || "").trim();
  const normalized = text.toLowerCase();

  if (!text) {
    return false;
  }

  if (
    ["test", "testing", "testingg", "demo", "sample", "na", "n/a"].includes(
      normalized,
    )
  ) {
    return false;
  }

  return text.length >= 20 || text.split(/\s+/).length >= 4;
}

function joinWithAnd(items = []) {
  const cleanItems = items.filter(Boolean);

  if (cleanItems.length <= 1) {
    return cleanItems[0] || "";
  }

  return `${cleanItems.slice(0, -1).join(", ")} and ${cleanItems.at(-1)}`;
}

function buildJourneyEntries(entries = []) {
  return entries.map((entry) => {
    const entryType = entry?.entry_type || "Journey";
    const title =
      entry?.title ||
      entry?.certificate_name ||
      entry?.degree_or_certificate ||
      "Journey Entry";
    const subtitle =
      entry?.organisation ||
      entry?.institution ||
      entry?.service_category ||
      entry?.custom_service_category ||
      "";
    const startYear = entry?.from_year;
    const endYear = entry?.is_ongoing
      ? "Present"
      : entry?.to_year || entry?.date || "";
    const period =
      entryType === "Certificate"
        ? String(entry?.date || "").trim()
        : startYear && endYear
          ? `${startYear} - ${endYear}`
          : startYear || endYear || "Details";

    return {
      description: entry?.description || "",
      period,
      subtitle,
      title,
      type: entryType,
    };
  });
}

function getProfileDescription(profile, advisor, services, achievements, showVerifiedTick) {
  const serviceLabels = getServiceLabels(services);
  const serviceExperienceYears = Number(calculateTotalExperienceYears(services));
  const companyNames = [
    ...new Set(services.map((service) => service?.company).filter(Boolean)),
  ];
  const achievementText = achievements
    .map((achievement) =>
      [achievement?.title, achievement?.description, achievement?.organisation]
        .filter(Boolean)
        .join(" "),
    )
    .join(" ");
  const credentialParts = [
    /lic/i.test(companyNames.join(" ")) ? "a licensed insurance advisor" : "",
    /mdrt/i.test(achievementText) ? "an MDRT qualifier" : "",
    showVerifiedTick && (advisor?.is_verified || advisor?.profile_status)
      ? "a verified Yvity advisor"
      : "",
  ].filter(Boolean);
  const credentialSentence = credentialParts.length
    ? ` I am ${joinWithAnd(credentialParts)}.`
    : "";
  const generatedDescription = `I help individuals and families with ${
    serviceLabels.slice(0, 3).join(", ") || "their insurance planning"
  }${
    serviceExperienceYears > 0
      ? ` and bring over ${serviceExperienceYears} years of experience`
      : ""
  }.${credentialSentence} My mission is to offer transparent, practical financial guidance that protects long-term goals.`;

  if (isMeaningfulProfileText(advisor?.short_bio)) {
    return advisor.short_bio.trim();
  }

  if (isMeaningfulProfileText(profile?.bio)) {
    return String(profile.bio).trim();
  }

  return generatedDescription;
}

function getProfileBadges(advisor, services, showVerifiedTick, showFoundingAdvisorBadge) {
  const serviceLabels = getServiceLabels(services);
  const badges = [];

  if (showVerifiedTick && (advisor?.is_verified || advisor?.profile_status)) {
    badges.push("Verified Advisor");
  }

  if (showFoundingAdvisorBadge) {
    badges.push("Founding Advisor");
  }

  badges.push(...serviceLabels.slice(0, 3));

  return badges;
}

function getValidImageUrl(value) {
  const url = String(value || "").trim();
  return /^https?:\/\//i.test(url) ? url : null;
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (!parts.length) {
    return "Y";
  }

  return parts.map((part) => part.charAt(0).toUpperCase()).join("");
}

function formatProfileLink(baseUrl, slugOrId) {
  if (!baseUrl || !slugOrId) {
    return "";
  }

  return `${baseUrl.replace(/\/+$/, "")}/${slugOrId}`;
}

function renderSectionItems(items, renderItem) {
  return items.map((item, index) => {
    const style = index === 0 ? [styles.itemCard, styles.itemCardFirst] : styles.itemCard;
    return (
      <View
        key={item.id || `${item.title || "item"}-${index}`}
        style={style}
        wrap={false}
      >
        {renderItem(item)}
      </View>
    );
  });
}

export default function PublicAdvisorProfileDocument({
  baseUrl,
  profileSlugOrId,
  data,
}) {
  const profileData = data?.profile || {};
  const publicData = data?.publicData || {};
  const user = profileData?.user || profileData;
  const advisor = profileData?.advisor_profiles || {};
  const services = Array.isArray(publicData?.services) ? publicData.services : [];
  const achievements = Array.isArray(publicData?.achievements)
    ? publicData.achievements
    : [];
  const gallery = Array.isArray(publicData?.gallery) ? publicData.gallery : [];
  const testimonials = Array.isArray(publicData?.testimonials)
    ? publicData.testimonials
    : [];
  const journeyEntries = buildJourneyEntries(publicData?.journey || []);
  const advisorName = toText(user?.name, "Advisor");
  const advisorLocation = formatLocation(user?.city);
  const advisorProfession = toText(
    user?.profession || advisor?.designation,
    "Insurance Advisor",
  );
  const advisorPhone = String(
    user?.mobile || user?.mobile_number || "",
  ).replace(/\D/g, "");
  const advisorEmail = String(user?.email || "").trim();
  const serviceExperienceYears = calculateTotalExperienceYears(services);
  const serviceClientCount = calculateTotalClients(services);
  const averageRating = getAverageRating(testimonials);
  const hasGoldAccess = hasGoldPlan(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const showVerifiedTick = hasVerifiedTick(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const showFoundingAdvisorBadge = hasFoundingAdvisorBadge(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const profileUrl = formatProfileLink(baseUrl, profileSlugOrId);
  const aboutText = getProfileDescription(
    user,
    advisor,
    services,
    achievements,
    showVerifiedTick,
  );
  const topBadges = getProfileBadges(
    advisor,
    services,
    showVerifiedTick,
    showFoundingAdvisorBadge,
  );
  const profileImageUrl = getValidImageUrl(user?.selfie_url);
  const introVideoUrl =
    hasGoldAccess && advisor?.intro_url ? String(advisor.intro_url).trim() : "";
  const stats = [
    {
      label: "Yvity Score",
      value: `${profileData?.advisor_score?.total ?? 0}/100`,
    },
    {
      label: "Experience",
      value: formatExperienceDisplay(serviceExperienceYears),
    },
    {
      label: "Happy Clients",
      value: `${serviceClientCount || 0}`,
    },
    {
      label: "Testimonials",
      value: `${profileData?.profile_summary?.testimonials || 0}`,
    },
    {
      label: "Recommendations",
      value: `${profileData?.profile_summary?.recommendations || 0}`,
    },
    {
      label: "Profile Views",
      value: `${profileData?.profile_summary?.profile_views || 0}`,
    },
    {
      label: "Profile Shares",
      value: `${profileData?.profile_summary?.profile_shares || 0}`,
    },
    {
      label: "Member Since",
      value:
        profileData?.profile_summary?.member_since_year ||
        user?.created_at?.slice(0, 4) ||
        "-",
    },
  ];

  return (
    <Document title={`${advisorName} Profile`}>
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.topCard} wrap={false}>
          <View style={styles.topRow}>
            {profileImageUrl ? (
              <Image alt="" src={profileImageUrl} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarFallbackText}>
                  {getInitials(advisorName)}
                </Text>
              </View>
            )}

            <View style={styles.topContent}>
              <Text style={styles.advisorName}>{advisorName}</Text>
              <Text style={styles.advisorMeta}>
                {[advisorProfession, advisorLocation].filter(Boolean).join(" | ")}
              </Text>

              {topBadges.length ? (
                <View style={styles.badgeRow}>
                  {topBadges.map((badge) => (
                    <View key={badge} style={styles.badge}>
                      <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

            <View style={styles.scoreBox}>
              <Text style={styles.scoreValue}>
                {profileData?.advisor_score?.total ?? 0}
              </Text>
              <Text style={styles.scoreLabel}>Yvity Score</Text>
            </View>
          </View>

          <View style={styles.statsGrid}>
            {stats.map((item) => (
              <View key={item.label} style={styles.statCard}>
                <Text style={styles.statLabel}>{item.label}</Text>
                <Text style={styles.statValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bodyText}>{aboutText}</Text>
        </View>

        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>Contact Details</Text>
          <View style={styles.contactGrid}>
            {advisorPhone ? (
              <View style={styles.contactItem} wrap={false}>
                <Text style={styles.contactLabel}>Mobile</Text>
                <Text style={styles.contactValue}>{advisorPhone}</Text>
              </View>
            ) : null}

            {advisorEmail ? (
              <View style={styles.contactItem} wrap={false}>
                <Text style={styles.contactLabel}>Email</Text>
                <Link src={`mailto:${advisorEmail}`} style={styles.contactValue}>
                  {advisorEmail}
                </Link>
              </View>
            ) : null}

            <View style={styles.contactItem} wrap={false}>
              <Text style={styles.contactLabel}>Location</Text>
              <Text style={styles.contactValue}>
                {toText(user?.city, "Location not shared")}
              </Text>
            </View>

            <View style={styles.contactItem} wrap={false}>
              <Text style={styles.contactLabel}>Last Updated</Text>
              <Text style={styles.contactValue}>
                {formatDate(profileData?.updated_at)}
              </Text>
            </View>

            {profileUrl ? (
              <View style={styles.contactItem} wrap={false}>
                <Text style={styles.contactLabel}>Public Profile</Text>
                <Link src={profileUrl} style={styles.contactValue}>
                  {profileUrl}
                </Link>
              </View>
            ) : null}

            {introVideoUrl ? (
              <View style={styles.contactItem} wrap={false}>
                <Text style={styles.contactLabel}>Intro Video</Text>
                <Link src={introVideoUrl} style={styles.contactValue}>
                  Watch intro video
                </Link>
              </View>
            ) : null}
          </View>
        </View>

        {services.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Services</Text>
            {renderSectionItems(services, (service) => (
              <>
                <Text style={styles.itemTitle}>
                  {toText(service?.service_type || service?.service)}
                </Text>
                <Text style={styles.itemSubtitle}>
                  {[service?.company, service?.from_year, service?.to_year || "Present"]
                    .filter(Boolean)
                    .join(" | ")}
                </Text>
                <View style={styles.chipRow}>
                  <Text style={styles.chip}>
                    {`Clients: ${service?.no_of_clients ?? 0}+`}
                  </Text>
                  <Text style={styles.chip}>
                    {`Claims: ${service?.number_of_climes ?? 0}+`}
                  </Text>
                </View>
                {service?.short_summary ? (
                  <Text style={styles.listText}>{service.short_summary}</Text>
                ) : null}
                {Array.isArray(service?.key_services) && service.key_services.length ? (
                  <Text style={styles.listText}>
                    {`Key services: ${service.key_services.join(", ")}`}
                  </Text>
                ) : null}
              </>
            ))}
          </View>
        ) : null}

        {journeyEntries.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Journey</Text>
            {renderSectionItems(journeyEntries, (entry) => (
              <>
                <Text style={styles.itemTitle}>{entry.title}</Text>
                <Text style={styles.itemSubtitle}>
                  {[entry.type, entry.subtitle, entry.period]
                    .filter(Boolean)
                    .join(" | ")}
                </Text>
                {entry.description ? (
                  <Text style={styles.listText}>{entry.description}</Text>
                ) : null}
              </>
            ))}
          </View>
        ) : null}

        {achievements.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Achievements</Text>
            {renderSectionItems(achievements, (achievement) => (
              <>
                <Text style={styles.itemTitle}>{toText(achievement?.title)}</Text>
                <Text style={styles.itemSubtitle}>
                  {[achievement?.organisation, achievement?.achievement_year]
                    .filter(Boolean)
                    .join(" | ")}
                </Text>
                {achievement?.description ? (
                  <Text style={styles.listText}>{achievement.description}</Text>
                ) : null}
              </>
            ))}
          </View>
        ) : null}

        {testimonials.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Testimonials</Text>
            <Text style={styles.bodyText}>
              {`Average rating: ${averageRating || 0} / 5 from ${testimonials.length} testimonial(s)`}
            </Text>
            {renderSectionItems(testimonials, (testimonial) => (
              <>
                <Text style={styles.itemTitle}>
                  {toText(testimonial?.name, "Client testimonial")}
                </Text>
                <Text style={styles.itemSubtitle}>
                  {`Type: ${toText(testimonial?.testimonial_type, "text")} | Rating: ${Number(testimonial?.testimonial_rating ?? 0) || 0}/5`}
                </Text>
                <Text style={styles.listText}>
                  {testimonial?.testimonial_type === "text"
                    ? toText(testimonial?.content, "No testimonial text provided")
                    : "This testimonial was submitted as audio/video on the public profile."}
                </Text>
              </>
            ))}
          </View>
        ) : null}

        {gallery.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <View style={styles.galleryGrid}>
              {gallery.slice(0, 8).map((item, index) => {
                const imageUrl = getValidImageUrl(item?.image_url);

                return (
                  <View
                    key={item?.id || `gallery-${index}`}
                    style={styles.galleryCard}
                    wrap={false}
                  >
                    {imageUrl ? (
                      <Image alt="" src={imageUrl} style={styles.galleryImage} />
                    ) : null}
                    <Text style={styles.galleryCaption}>
                      {toText(item?.caption, `Gallery Item ${index + 1}`)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        <Text
          fixed
          style={styles.footerLeft}
        >
          {"© YVITY by Medhaara Innovations. All rights reserved."}
        </Text>
        <Text
          fixed
          render={({ pageNumber, totalPages }) =>
            `Yvity profile PDF | Page ${pageNumber} of ${totalPages}`
          }
          style={styles.footerRight}
        />
      </Page>
    </Document>
  );
}

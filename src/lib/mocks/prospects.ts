export type ProspectStage =
  | "inquiry"
  | "application"
  | "interview"
  | "admit"
  | "enroll";

export interface ProspectFactor {
  label: string;
  weight: number; // -1 to 1
}

export interface Prospect {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarHue: number;
  program: string;
  source: "Website" | "Referral" | "Webinar" | "Slate" | "Inbound" | "Tour";
  stage: ProspectStage;
  leadScore: number; // 0-100
  factors: ProspectFactor[];
  lastTouchDays: number;
  nextStep: string;
  city: string;
  country: string;
  applicationCompleteness: number;
  appliedFor: string;
  fitNotes: string;
}

export const STAGE_ORDER: ProspectStage[] = [
  "inquiry",
  "application",
  "interview",
  "admit",
  "enroll",
];

export const STAGE_LABELS: Record<ProspectStage, string> = {
  inquiry: "Inquiry",
  application: "Application",
  interview: "Interview",
  admit: "Admit",
  enroll: "Enroll",
};

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const make = (
  i: number,
  name: string,
  email: string,
  program: string,
  source: Prospect["source"],
  stage: ProspectStage,
  score: number,
  factors: ProspectFactor[],
  lastDays: number,
  next: string,
  city: string,
  country: string,
  completeness: number,
  fitNotes: string,
): Prospect => ({
  id: `pro_${i.toString().padStart(3, "0")}`,
  name,
  email,
  initials: initialsOf(name),
  avatarHue: (i * 53) % 360,
  program,
  source,
  stage,
  leadScore: score,
  factors,
  lastTouchDays: lastDays,
  nextStep: next,
  city,
  country,
  applicationCompleteness: completeness,
  appliedFor: program,
  fitNotes,
});

export const PROSPECTS: Prospect[] = [
  make(1, "Adira Khoury", "adira.khoury@example.com", "MS Data Science", "Website", "inquiry", 78, [
    { label: "Stated career goal aligns with curriculum", weight: 0.4 },
    { label: "Strong undergrad GPA in CS", weight: 0.25 },
    { label: "No campus visit yet", weight: -0.15 },
  ], 1, "Send program-fit summary", "Toronto", "Canada", 22, "Quant background; healthcare-AI interest"),
  make(2, "Benjamin Owusu", "ben.owusu@example.com", "MBA", "Webinar", "application", 84, [
    { label: "Completed program-fit survey", weight: 0.3 },
    { label: "Attended live Q&A webinar", weight: 0.25 },
    { label: "Open to relocation", weight: 0.2 },
  ], 4, "Schedule fit-check call", "Accra", "Ghana", 78, "Family-business operator; 6-yr work exp"),
  make(3, "Camille Dubois", "camille.dubois@example.com", "MS Public Health", "Slate", "interview", 91, [
    { label: "Application referenced specific faculty", weight: 0.35 },
    { label: "Strong essays + recs", weight: 0.3 },
    { label: "Tour booked", weight: 0.25 },
  ], 2, "Confirm Tuesday interview", "Lyon", "France", 96, "Top of pool; epidemiology focus"),
  make(4, "Devon Yamamoto", "devon.y@example.com", "BS Computer Science", "Inbound", "inquiry", 62, [
    { label: "Browsed program 3+ times", weight: 0.2 },
    { label: "Sub-cohort GPA average", weight: -0.1 },
  ], 6, "Drip: program highlights", "Seattle", "USA", 14, "Transfer applicant exploring CS"),
  make(5, "Esme Hardin", "esme.hardin@example.com", "MA Education", "Tour", "application", 71, [
    { label: "On-campus tour completed", weight: 0.3 },
    { label: "Application 50% complete", weight: 0.1 },
  ], 5, "Nudge essay completion", "Boulder", "USA", 52, "Mid-career career-switcher"),
  make(6, "Faisal Iqbal", "faisal.iqbal@example.com", "MS Mech Eng", "Referral", "interview", 88, [
    { label: "Faculty referral", weight: 0.4 },
    { label: "Engineering Olympiad finalist", weight: 0.3 },
  ], 3, "Send interview prep packet", "Karachi", "Pakistan", 92, "Elite candidate; competitor admit risk"),
  make(7, "Greta Lindqvist", "greta.l@example.com", "MS Data Science", "Webinar", "admit", 95, [
    { label: "Admit issued — strong yield signal", weight: 0.4 },
    { label: "Engaged with admitted-students portal", weight: 0.35 },
  ], 1, "Send merit-aid offer", "Stockholm", "Sweden", 100, "Likely yield; focus on community fit"),
  make(8, "Hari Subramaniam", "hari.s@example.com", "MBA", "Inbound", "inquiry", 49, [
    { label: "Profile view on faculty page", weight: 0.1 },
    { label: "No engagement in 14 days", weight: -0.25 },
  ], 14, "Re-engage with case study", "Bangalore", "India", 8, "Cold; consider re-segment"),
  make(9, "Iris Ng", "iris.ng@example.com", "MS Public Health", "Slate", "enroll", 98, [
    { label: "Enrollment deposit received", weight: 0.5 },
    { label: "Onboarded into student portal", weight: 0.3 },
  ], 0, "Welcome packet + roommate match", "Kuala Lumpur", "Malaysia", 100, "Yielded; capstone-cohort lead"),
  make(10, "Jonas Brandt", "jonas.b@example.com", "BS Business Admin", "Website", "application", 67, [
    { label: "Stated extracurricular alignment", weight: 0.2 },
    { label: "Test scores below median", weight: -0.15 },
  ], 7, "Holistic-review call", "Berlin", "Germany", 64, "Strong narrative, soft scores"),
  make(11, "Keiko Mori", "keiko.mori@example.com", "MS Data Science", "Tour", "interview", 86, [
    { label: "On-campus interview booked", weight: 0.3 },
    { label: "Strong portfolio", weight: 0.25 },
  ], 2, "Confirm interview travel", "Tokyo", "Japan", 88, "Yield risk; consider scholarship"),
  make(12, "Lucia Romano", "lucia.r@example.com", "MA Communications", "Referral", "admit", 90, [
    { label: "Admit + scholarship offered", weight: 0.45 },
  ], 3, "Schedule yield call", "Rome", "Italy", 100, "Probable yield"),
  make(13, "Mateo Vieira", "mateo.v@example.com", "MS Mech Eng", "Webinar", "application", 73, [
    { label: "Webinar engagement high", weight: 0.25 },
  ], 9, "Send program brochure", "Lisbon", "Portugal", 70, "Engaged but undecided"),
  make(14, "Nadia Ahmadi", "nadia.a@example.com", "MS Data Science", "Inbound", "admit", 89, [
    { label: "Strong fit; admit offered", weight: 0.4 },
  ], 4, "Connect with current student", "Tehran", "Iran", 100, "International + scholarship eligible"),
  make(15, "Owen Kelly", "owen.kelly@example.com", "BS Nursing", "Tour", "inquiry", 70, [
    { label: "Family member is alum", weight: 0.2 },
  ], 8, "Drip: clinical placements", "Dublin", "Ireland", 18, "Legacy interest"),
  make(16, "Priya Banerjee", "priya.b@example.com", "MA Education", "Slate", "interview", 82, [
    { label: "Interview slot booked", weight: 0.25 },
  ], 3, "Pre-interview prep call", "Mumbai", "India", 86, "Education-policy interest"),
  make(17, "Quentin Marais", "quentin.m@example.com", "MBA", "Referral", "inquiry", 56, [
    { label: "Friend-of-alum referral", weight: 0.15 },
    { label: "Limited recent engagement", weight: -0.1 },
  ], 11, "Personal outreach from advisor", "Paris", "France", 12, "Lukewarm; rev with content"),
  make(18, "Rosa Aguilar", "rosa.aguilar@example.com", "MS Public Health", "Website", "enroll", 97, [
    { label: "Deposit + advising scheduled", weight: 0.5 },
  ], 1, "Send cohort welcome", "Lima", "Peru", 100, "Yielded; capstone signal"),
  make(19, "Samir Patel", "samir.p@example.com", "MS Data Science", "Webinar", "inquiry", 74, [
    { label: "High-intent webinar attendee", weight: 0.25 },
  ], 5, "Personalized program brief", "Mumbai", "India", 24, "ML focus; GenAI interest"),
  make(20, "Talia Rosen", "talia.r@example.com", "MA Communications", "Tour", "application", 76, [
    { label: "Tour included faculty meeting", weight: 0.3 },
  ], 6, "Essay coaching session", "Tel Aviv", "Israel", 60, "Solid mid-funnel"),
  make(21, "Umar Shah", "umar.shah@example.com", "BS Computer Science", "Inbound", "inquiry", 58, [
    { label: "Programming-club outreach", weight: 0.15 },
  ], 12, "Re-engage with capstone showcase", "Lahore", "Pakistan", 6, "Early funnel"),
  make(22, "Valeria Cruz", "valeria.c@example.com", "MS Mech Eng", "Referral", "interview", 83, [
    { label: "Strong ME GPA", weight: 0.25 },
  ], 4, "Mock interview prep", "Mexico City", "Mexico", 84, "Yield candidate"),
  make(23, "Wesley Chen", "wesley.c@example.com", "MBA", "Slate", "admit", 92, [
    { label: "Admit + financial aid match", weight: 0.45 },
  ], 2, "Connect with industry mentor", "Singapore", "Singapore", 100, "Strong yield signal"),
  make(24, "Xochitl Vega", "xochitl.v@example.com", "MA Education", "Tour", "inquiry", 69, [
    { label: "K-12 teaching background", weight: 0.2 },
  ], 9, "Send cohort spotlight", "San Antonio", "USA", 16, "Bilingual focus"),
  make(25, "Yusuf Demir", "yusuf.d@example.com", "MS Public Health", "Webinar", "application", 80, [
    { label: "Application 80% done", weight: 0.3 },
  ], 5, "Help finalize personal statement", "Istanbul", "Türkiye", 80, "Sharp essay needed"),
  make(26, "Zara Mensah", "zara.m@example.com", "MS Data Science", "Inbound", "interview", 87, [
    { label: "Strong portfolio", weight: 0.3 },
  ], 3, "Confirm interview slot", "Lagos", "Nigeria", 90, "Top-tier prospect"),
  make(27, "Ari Solberg", "ari.s@example.com", "BS Business Admin", "Tour", "inquiry", 64, [
    { label: "On-campus visit", weight: 0.2 },
  ], 7, "Drip: career outcomes", "Oslo", "Norway", 18, "Mid-funnel"),
  make(28, "Beatrice Fall", "beatrice.f@example.com", "MA Education", "Webinar", "admit", 88, [
    { label: "Admit issued", weight: 0.4 },
  ], 5, "Welcome & financial-aid review", "Dakar", "Senegal", 100, "Probable yield"),
  make(29, "Cyrus Banihashemi", "cyrus.b@example.com", "MS Mech Eng", "Slate", "enroll", 99, [
    { label: "Enrolled and onboarded", weight: 0.5 },
  ], 0, "Add to cohort Slack", "Tehran", "Iran", 100, "Yielded"),
  make(30, "Dahlia Park", "dahlia.p@example.com", "MS Data Science", "Referral", "application", 72, [
    { label: "Friend referral", weight: 0.2 },
  ], 6, "Application checklist nudge", "Seoul", "Korea", 56, "Mid funnel"),
  make(31, "Elias Brun", "elias.b@example.com", "MBA", "Inbound", "inquiry", 55, [
    { label: "Sparse engagement signals", weight: -0.2 },
  ], 13, "Re-segment as low-intent", "Geneva", "Switzerland", 10, "Cold"),
  make(32, "Farzana Karim", "farzana.k@example.com", "MS Public Health", "Tour", "interview", 85, [
    { label: "On-campus interview", weight: 0.3 },
  ], 3, "Send post-interview thank-you template", "Dhaka", "Bangladesh", 88, "Strong fit"),
  make(33, "Gianna Rossi", "gianna.r@example.com", "MA Communications", "Webinar", "admit", 91, [
    { label: "Admit and merit award", weight: 0.45 },
  ], 4, "Yield call with current student", "Milan", "Italy", 100, "Yield watch"),
  make(34, "Henrik Bauer", "henrik.b@example.com", "BS Computer Science", "Referral", "inquiry", 60, [
    { label: "Alum referral", weight: 0.15 },
  ], 10, "Drip: capstone projects", "Vienna", "Austria", 12, "Slow funnel"),
];

export const findProspect = (id: string): Prospect | undefined =>
  PROSPECTS.find((p) => p.id === id);

export const groupedByStage = (): Record<ProspectStage, Prospect[]> =>
  STAGE_ORDER.reduce(
    (acc, stage) => {
      acc[stage] = PROSPECTS.filter((p) => p.stage === stage);
      return acc;
    },
    {} as Record<ProspectStage, Prospect[]>,
  );

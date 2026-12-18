// SkillsHub catalogue (a starter set from the SkillsHub specification) and the
// rules that turn three answers into a learning path. Plain rules, no AI.

export const TRACKS = {
  digital: "Digital Citizens",
  customer: "Customer Engagement & BPO",
  trades: "Trades & Industrial Skills",
  business: "Entrepreneurship & Business Management",
  creative: "AI & Digital Skills for Creatives",
  professional: "Technical & Professional Skills",
  logistics: "Logistics & Security Skills",
} as const;

export type TrackKey = keyof typeof TRACKS;
export type Level = "Foundation" | "Intermediate" | "Advanced";

export type SkillCourse = {
  id: string;
  title: string;
  world: 1 | 2;
  track: TrackKey;
  level: Level;
  core?: boolean;
};

// Ids start with "sh_" so they never collide with the business course ids in training.ts.
export const CATALOG: SkillCourse[] = [
  { id: "sh_computer_online_essentials", title: "Computer & Online Essentials", world: 1, track: "digital", level: "Foundation", core: true },
  { id: "sh_application_essentials", title: "Application Essentials", world: 1, track: "digital", level: "Foundation", core: true },
  { id: "sh_information_literacy", title: "Information Literacy", world: 1, track: "digital", level: "Foundation" },
  { id: "sh_cyber_security_basics", title: "Cyber Security Basics", world: 1, track: "digital", level: "Foundation", core: true },
  { id: "sh_digital_communication", title: "Digital Communication", world: 1, track: "digital", level: "Foundation" },
  { id: "sh_data_protection_privacy", title: "Data Protection & Privacy", world: 1, track: "digital", level: "Foundation" },
  { id: "sh_digital_transactions", title: "Digital Transactions", world: 1, track: "digital", level: "Foundation" },
  { id: "sh_online_safety_wellbeing", title: "Online Safety & Wellbeing", world: 1, track: "digital", level: "Foundation", core: true },

  { id: "sh_customer_service_1", title: "Customer Service Level 1", world: 2, track: "customer", level: "Foundation" },
  { id: "sh_intro_bpo", title: "Introduction to BPO", world: 2, track: "customer", level: "Foundation" },
  { id: "sh_customer_service_supervisor_1", title: "Customer Service Supervisor Level 1", world: 2, track: "customer", level: "Intermediate" },

  { id: "sh_intro_furniture_making", title: "Introduction to Furniture Making", world: 2, track: "trades", level: "Foundation" },
  { id: "sh_intro_carpentry", title: "Introduction to Carpentry", world: 2, track: "trades", level: "Foundation" },
  { id: "sh_intro_plumbing", title: "Introduction to Plumbing", world: 2, track: "trades", level: "Foundation" },
  { id: "sh_intro_solar_pv", title: "Introduction to Solar & PV Systems", world: 2, track: "trades", level: "Intermediate" },

  { id: "sh_financial_literacy", title: "Financial Literacy", world: 2, track: "business", level: "Foundation" },
  { id: "sh_entrepreneurship", title: "Entrepreneurship", world: 2, track: "business", level: "Foundation" },
  { id: "sh_business_management", title: "Business Management", world: 2, track: "business", level: "Intermediate" },
  { id: "sh_business_plan_development", title: "Business Plan Development", world: 2, track: "business", level: "Intermediate" },

  { id: "sh_ai_literacy_prompting", title: "AI Literacy & Prompt Mastery", world: 2, track: "creative", level: "Foundation" },
  { id: "sh_digital_marketing_ai", title: "Digital Marketing with AI", world: 2, track: "creative", level: "Intermediate" },
  { id: "sh_data_skills_non_coders", title: "Data Skills for Non-Coders", world: 2, track: "creative", level: "Intermediate" },

  { id: "sh_monitoring_evaluation", title: "Monitoring & Evaluation", world: 2, track: "professional", level: "Intermediate" },
  { id: "sh_project_management", title: "Project Management", world: 2, track: "professional", level: "Advanced" },
  { id: "sh_public_procurement", title: "Public Procurement", world: 2, track: "professional", level: "Advanced" },

  { id: "sh_forklift_heavy_equipment", title: "Forklift & Heavy Equipment Handling", world: 2, track: "logistics", level: "Foundation" },
  { id: "sh_truck_tractor_trailer", title: "Truck & Tractor Trailer Driving", world: 2, track: "logistics", level: "Intermediate" },
];

export const GOALS = [
  { key: "digital", label: "Feel confident using phones and computers", track: "digital" },
  { key: "customer", label: "Work with customers (service, call centre)", track: "customer" },
  { key: "trades", label: "Learn a trade (carpentry, plumbing, solar)", track: "trades" },
  { key: "business", label: "Start or run a business", track: "business" },
  { key: "creative", label: "Use AI and digital tools creatively", track: "creative" },
  { key: "professional", label: "Project, proposal or procurement work", track: "professional" },
  { key: "logistics", label: "Logistics and equipment", track: "logistics" },
] as const;

export const KNOWLEDGE_OPTIONS = [
  { key: "new", label: "I am new to digital tools" },
  { key: "some", label: "I can do the basics" },
  { key: "confident", label: "I am comfortable with digital tools" },
] as const;

// Recorded for when SkillsHub delivery exists; it does not change the path yet.
export const LEARNING_STYLES = [
  { key: "videos", label: "Short videos" },
  { key: "reading", label: "Reading" },
  { key: "person", label: "With a person" },
  { key: "whatsapp", label: "On WhatsApp" },
] as const;

export type GoalKey = (typeof GOALS)[number]["key"];
export type Knowledge = (typeof KNOWLEDGE_OPTIONS)[number]["key"];

export type PathStep = { course: SkillCourse; reason: string };

const MAX_STEPS = 6;
const WORLD1 = CATALOG.filter((c) => c.world === 1);

function digitalStart(knowledge: Knowledge): SkillCourse[] {
  if (knowledge === "new") return WORLD1.filter((c) => c.core);
  if (knowledge === "some") {
    return WORLD1.filter((c) => c.id === "sh_cyber_security_basics" || c.id === "sh_digital_communication");
  }
  return [];
}

export function buildLearningPath(input: { goal: GoalKey; knowledge: Knowledge; completed: string[] }): PathStep[] {
  const goal = GOALS.find((g) => g.key === input.goal);
  if (!goal) return [];
  const done = new Set(input.completed);
  const steps: PathStep[] = [];
  const add = (course: SkillCourse, reason: string) => {
    if (done.has(course.id) || steps.some((s) => s.course.id === course.id)) return;
    steps.push({ course, reason });
  };

  if (goal.track === "digital") {
    for (const c of WORLD1.filter((x) => x.core)) add(c, "A core digital skill that everything else builds on.");
    for (const c of WORLD1.filter((x) => !x.core)) add(c, "Completes your digital foundation.");
  } else {
    const why =
      input.knowledge === "new"
        ? "You said you are new to digital tools, so we start with the essentials."
        : "A quick refresher on safe, professional digital habits before your track.";
    for (const c of digitalStart(input.knowledge)) add(c, why);
    for (const c of CATALOG.filter((x) => x.track === goal.track)) {
      add(c, `Part of the ${TRACKS[goal.track]} track, at ${c.level.toLowerCase()} level.`);
    }
  }
  return steps.slice(0, MAX_STEPS);
}

// Digital Fluency: counted from World 1 completions only (self-reported evidence).
// Proposal: thresholds to calibrate with Cohort 1.
export const FLUENCY_LABELS = { 1: "Starting", 2: "Building", 3: "Confident", 4: "Fluent" } as const;
export const FLUENCY_THRESHOLDS = { 2: 2, 3: 4, 4: 7 } as const;

export function digitalFluency(completed: string[]) {
  const done = new Set(completed);
  const count = WORLD1.filter((c) => done.has(c.id)).length;
  let level: 1 | 2 | 3 | 4 = 1;
  if (count >= FLUENCY_THRESHOLDS[4]) level = 4;
  else if (count >= FLUENCY_THRESHOLDS[3]) level = 3;
  else if (count >= FLUENCY_THRESHOLDS[2]) level = 2;
  const nextCourse = WORLD1.find((c) => !done.has(c.id)) ?? null;
  return { level, label: FLUENCY_LABELS[level], count, total: WORLD1.length, nextCourse };
}
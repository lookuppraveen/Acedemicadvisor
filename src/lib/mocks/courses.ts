export interface Course {
  id: string;
  code: string;
  title: string;
  term: string;
  enrolled: number;
  averageMastery: number;
  modules: number;
  unitsCovered: string[];
}

export const COURSES: Course[] = [
  {
    id: "c1",
    code: "BIO 250",
    title: "Cell Biology & Genetics",
    term: "Spring 2026",
    enrolled: 32,
    averageMastery: 78,
    modules: 6,
    unitsCovered: ["Cell membrane", "Mitosis", "DNA replication", "Photosynthesis", "Cellular respiration", "Genetic inheritance"],
  },
  {
    id: "c2",
    code: "CS 220",
    title: "Data Structures",
    term: "Spring 2026",
    enrolled: 28,
    averageMastery: 81,
    modules: 8,
    unitsCovered: ["Arrays & lists", "Stacks & queues", "Trees", "Graphs", "Hash tables", "Sorting", "Recursion", "Complexity"],
  },
  {
    id: "c3",
    code: "BUS 300",
    title: "Organizational Behavior",
    term: "Spring 2026",
    enrolled: 41,
    averageMastery: 72,
    modules: 5,
    unitsCovered: ["Motivation", "Team dynamics", "Leadership", "Conflict", "Change management"],
  },
  {
    id: "c4",
    code: "NUR 305",
    title: "Clinical Practicum I",
    term: "Spring 2026",
    enrolled: 18,
    averageMastery: 85,
    modules: 4,
    unitsCovered: ["Vitals", "Aseptic technique", "Documentation", "Patient communication"],
  },
];

export const findCourse = (id: string) => COURSES.find((c) => c.id === id);

// Cohort heatmap data — students × assignments × mastery
export interface CohortStudent {
  id: string;
  name: string;
  initials: string;
  hue: number;
}

export interface CohortAssignment {
  id: string;
  name: string;
  module: number;
}

export interface CohortMastery {
  studentId: string;
  assignmentId: string;
  mastery: number;
}

const STUDENT_NAMES = [
  "Maya Iyer", "Arjun Patel", "Sofia Lopez", "Jamal Brooks", "Lin Zhang",
  "Aiko Saito", "Hugo Bauer", "Nora Kim", "Eli Chen", "Sara Ahmed",
  "Tomás Reyes", "Imani Johnson", "Ravi Gupta", "Emma Cohen", "Diego Vargas",
  "Yara Nasser", "Noah Park", "Camille Dubois", "Lukas Müller", "Mei Wong",
];

export const COHORT_STUDENTS: CohortStudent[] = STUDENT_NAMES.map((name, i) => ({
  id: `cs_${i.toString().padStart(2, "0")}`,
  name,
  initials: name.split(" ").map((n) => n[0]).join("").toUpperCase(),
  hue: (i * 41) % 360,
}));

export const COHORT_ASSIGNMENTS: CohortAssignment[] = [
  { id: "a1", name: "Mod 1 quiz", module: 1 },
  { id: "a2", name: "Mod 2 quiz", module: 2 },
  { id: "a3", name: "Mod 2 lab", module: 2 },
  { id: "a4", name: "Mod 3 quiz", module: 3 },
  { id: "a5", name: "Mod 3 essay", module: 3 },
  { id: "a6", name: "Mod 4 quiz", module: 4 },
  { id: "a7", name: "Mod 4 lab", module: 4 },
  { id: "a8", name: "Mid-term", module: 4 },
];

// Deterministic mastery generation based on indices
export const COHORT_MASTERY: CohortMastery[] = COHORT_STUDENTS.flatMap((s, si) =>
  COHORT_ASSIGNMENTS.map((a, ai) => {
    const base = 70 + ((si * 7 + ai * 13) % 28);
    // Make module 4 dip
    const dip = a.module === 4 ? -18 + ((si * 5) % 14) : 0;
    const m = Math.max(20, Math.min(100, base + dip));
    return { studentId: s.id, assignmentId: a.id, mastery: m };
  }),
);

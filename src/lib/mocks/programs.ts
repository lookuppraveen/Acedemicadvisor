export const PROGRAMS = [
  "Computer Science",
  "Business Administration",
  "Nursing",
  "Mechanical Engineering",
  "Psychology",
  "Biology",
  "Education",
  "Communications",
  "Mathematics",
  "Finance",
  "Public Health",
  "Data Science",
] as const;

export type Program = (typeof PROGRAMS)[number];

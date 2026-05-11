import type { CurrentUser } from "@/lib/persona/types";

export const MOCK_CURRENT_USER: CurrentUser = {
  id: "u_001",
  name: "Maria Reyes",
  email: "maria.reyes@northstaru.edu",
  initials: "MR",
  tenant: { id: "t_northstar", name: "Northstar University" },
  roles: ["advisor", "recruiter", "faculty", "it", "admin"],
  defaultRole: "advisor",
};

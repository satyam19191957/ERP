
import type { AuthUser } from "../types/auth.types";

export const mockUser: AuthUser = {
  id: "user-001",
  name: "Alex Morgan",
  email: "demo@peldrow.com",
  role: "Administrator",

  company: {
  id: "company-001",
  name: "Peldrow Demo Ltd.",
},

  grants: [
    "settings:manage",
    "master:read",
    "master:write",
    "finance:post",
    "purchase:operate",
  ],
};

export type Permission = string;

export interface AuthCompany {
  id: string;
  name: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  grants: Permission[];
  company: AuthCompany;
}
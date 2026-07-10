import type { ROLES } from "../../types/roles.constant";

export interface ISignupUser {
  name: string;
  email: string;
  password: string;
  role: ROLES;
}

export interface ILoginUser {
  email: string;
  password: string;
}

export interface IJwtPayload {
  id: number;
  name: string;
  email: string;
  role: ROLES;
}

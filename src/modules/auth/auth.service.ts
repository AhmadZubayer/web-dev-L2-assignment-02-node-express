import bcrypt from "bcrypt";
import {
  createJwtPayload,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "./auth.utils";
import type { JwtPayload } from "jsonwebtoken";
import type { QueryResult } from "pg";
import type { ILoginUser, ISignupUser } from "./auth.interface";
import DatabaseConn from "../../db/db";

const pool = DatabaseConn.getConnectionInstance().getPool();

const getUserByEmail = async (email: string): Promise<QueryResult> => {
  return await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
};

const loginUserDB = async (payload: ILoginUser) => {
  const { email, password } = payload;
  const userData = await getUserByEmail(email);
  if (userData.rows.length === 0) {
    throw new Error("INVALID CREDENTIALS OR USER DOES NOT EXIST :(");
  }

  const user = userData.rows[0];
  const matchPass = await bcrypt.compare(password, user.password);

  if (!matchPass) {
    throw new Error("INVALID CREDENTIALS :(");
  }

  const jwtpayload = createJwtPayload(user);
  const accessToken = generateAccessToken(jwtpayload);
  const refreshToken = generateRefreshToken(jwtpayload);

  return {
    token : accessToken,
    refreshToken : refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
  };
};

const signupUserDB = async (payload: ISignupUser) => {
  const { name, email, password, role } = payload;

  const existingUser = await getUserByEmail(email);

  if (existingUser.rows.length > 0) {
    throw new Error("Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

const generateNewToken = async (token: string) => {
  if (!token) {
    throw new Error("Unauthorized Access Blocked :(");
  }

  const decoded = verifyRefreshToken(token) as JwtPayload;
  const email = decoded.email;
  const userData = await getUserByEmail(email);

  if (userData.rows.length === 0) {
    throw new Error("User not found!!");
  }

  const user = userData.rows[0];
  const jwtpayload = createJwtPayload(user);
  const accessToken = generateAccessToken(jwtpayload);
  return { accessToken };
};

export const authService = {
  getUserByEmail,
  loginUserDB,
  signupUserDB,
  generateNewToken,
};

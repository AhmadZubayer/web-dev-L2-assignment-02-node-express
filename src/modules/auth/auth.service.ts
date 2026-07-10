import Database from "../../db/db";
import bcrypt from "bcrypt";
import {
  createJwtPayload,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "./auth.utils";
import type { JwtPayload } from "jsonwebtoken";
import { QueryResult } from "pg";

const pool = Database.getConnectionInstance().getPool();

const getUserByEmail = async (email: string): Promise<QueryResult> => {
  return await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
};

const loginUserDB = async (payload: { email: string; password: string }) => {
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

  return { accessToken, refreshToken };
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
  const jwtpayload = createJwtPayload(user)
  const accessToken = generateAccessToken(jwtpayload);
  return {accessToken};
};

export const authService =  {
    getUserByEmail,
    loginUserDB,
    generateNewToken
}

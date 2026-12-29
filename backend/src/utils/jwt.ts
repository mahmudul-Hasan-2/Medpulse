import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

export type UserRole =
  "PATIENT" | "DOCTOR" | "RECEPTIONIST" | "LAB_TECH" | "ADMIN";

export interface JwtTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  tokenType: "access" | "refresh";
}

export function signAccessToken(
  payload: Omit<JwtTokenPayload, "tokenType">,
): string {
  const options: SignOptions = {};
  if (env.JWT_ACCESS_EXPIRES_IN) {
    options.expiresIn = env.JWT_ACCESS_EXPIRES_IN as NonNullable<
      SignOptions["expiresIn"]
    >;
  }
  return jwt.sign(
    { ...payload, tokenType: "access" },
    env.JWT_ACCESS_SECRET,
    options,
  );
}

export function signRefreshToken(
  payload: Omit<JwtTokenPayload, "tokenType">,
): string {
  const options: SignOptions = {};
  if (env.JWT_REFRESH_EXPIRES_IN) {
    options.expiresIn = env.JWT_REFRESH_EXPIRES_IN as NonNullable<
      SignOptions["expiresIn"]
    >;
  }
  return jwt.sign(
    { ...payload, tokenType: "refresh" },
    env.JWT_REFRESH_SECRET,
    options,
  );
}

export function verifyAccessToken(token: string): JwtTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtTokenPayload;
}

export function verifyRefreshToken(token: string): JwtTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtTokenPayload;
}

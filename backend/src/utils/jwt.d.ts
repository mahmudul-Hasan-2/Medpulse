export type UserRole = "PATIENT" | "DOCTOR" | "RECEPTIONIST" | "LAB_TECH" | "ADMIN";
export interface JwtTokenPayload {
    sub: string;
    email: string;
    role: UserRole;
    tokenType: "access" | "refresh";
}
export declare function signAccessToken(payload: Omit<JwtTokenPayload, "tokenType">): string;
export declare function signRefreshToken(payload: Omit<JwtTokenPayload, "tokenType">): string;
export declare function verifyAccessToken(token: string): JwtTokenPayload;
export declare function verifyRefreshToken(token: string): JwtTokenPayload;
//# sourceMappingURL=jwt.d.ts.map
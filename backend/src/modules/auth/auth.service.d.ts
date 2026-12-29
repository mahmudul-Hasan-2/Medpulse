import { type UserRole } from "../../utils/jwt";
export interface RegisterInput {
    email: string;
    phone?: string;
    password: string;
    fullName: string;
    role?: UserRole;
    dateOfBirth?: string;
    gender?: string;
    bloodGroup?: string;
}
export interface LoginInput {
    email: string;
    password: string;
}
export declare class AuthService {
    register(input: RegisterInput): Promise<{
        user: {
            id: string;
            email: string;
            phone: string | null;
            fullName: string;
            role: UserRole;
            isActive: boolean;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    login(input: LoginInput): Promise<{
        user: {
            id: string;
            email: string;
            phone: string | null;
            fullName: string;
            role: UserRole;
            isActive: boolean;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    refresh(refreshToken: string): Promise<{
        user: {
            id: string;
            email: string;
            phone: string | null;
            fullName: string;
            role: UserRole;
            isActive: boolean;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    me(userId: string): Promise<{
        id: string;
        email: string;
        phone: string | null;
        fullName: string;
        role: UserRole;
        isActive: boolean;
        lastLoginAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
export declare const authService: AuthService;
//# sourceMappingURL=auth.service.d.ts.map
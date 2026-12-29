export declare class BranchService {
    listBranches(includeInactive?: boolean): Promise<{
        email: string | null;
        id: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        address: string;
        city: string;
        code: string;
        isActive: boolean;
        name: string;
        phone: string;
    }[]>;
    getBranchById(id: string): Promise<{
        email: string | null;
        id: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        address: string;
        city: string;
        code: string;
        isActive: boolean;
        name: string;
        phone: string;
    }>;
    createBranch(input: {
        code: string;
        name: string;
        address: string;
        city: string;
        phone: string;
        email?: string;
        isActive?: boolean;
    }): Promise<{
        email: string | null;
        id: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        address: string;
        city: string;
        code: string;
        isActive: boolean;
        name: string;
        phone: string;
    }>;
    updateBranch(id: string, input: {
        name?: string;
        address?: string;
        city?: string;
        phone?: string;
        email?: string | null;
        isActive?: boolean;
    }): Promise<{
        email: string | null;
        id: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        address: string;
        city: string;
        code: string;
        isActive: boolean;
        name: string;
        phone: string;
    }>;
}
export declare const branchService: BranchService;
//# sourceMappingURL=branch.service.d.ts.map
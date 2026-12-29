import BigNumber from "bignumber.js";
export declare class DoctorService {
    listDoctors(filters?: {
        branchId?: string;
        specialtyId?: string;
    }): Promise<{
        id: string;
        branchId: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        specialtyId: string;
        userId: string;
        bio: string | null;
        consultationFee: BigNumber;
        isAvailable: boolean;
        licenseNumber: string;
        slotMinutes: number;
    }[]>;
    getDoctorById(id: string): Promise<{
        id: string;
        branchId: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        specialtyId: string;
        userId: string;
        bio: string | null;
        consultationFee: BigNumber;
        isAvailable: boolean;
        licenseNumber: string;
        slotMinutes: number;
    }>;
    createOrUpdateProfile(input: {
        userId: string;
        branchId: string;
        specialtyId: string;
        licenseNumber: string;
        consultationFee: string | number;
        slotMinutes?: number;
        bio?: string | null;
        isAvailable?: boolean;
    }): Promise<{
        id: string;
        branchId: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        specialtyId: string;
        userId: string;
        bio: string | null;
        consultationFee: BigNumber;
        isAvailable: boolean;
        licenseNumber: string;
        slotMinutes: number;
    }>;
    updateAvailability(id: string, input: {
        isAvailable?: boolean;
        slotMinutes?: number;
        consultationFee?: string | number;
    }): Promise<{
        id: string;
        branchId: string;
        createdAt: Date;
        deletedAt: Date | null;
        updatedAt: Date;
        specialtyId: string;
        userId: string;
        bio: string | null;
        consultationFee: BigNumber;
        isAvailable: boolean;
        licenseNumber: string;
        slotMinutes: number;
    }>;
    getAvailableSlots(doctorId: string, dateStr: string, startHour?: number, endHour?: number): Promise<{
        doctorId: string;
        date: string;
        slots: never[];
        branchId?: never;
        slotMinutes?: never;
    } | {
        doctorId: string;
        branchId: string;
        slotMinutes: number;
        date: string;
        slots: {
            start: string;
            end: string;
            available: boolean;
        }[];
    }>;
}
export declare const doctorService: DoctorService;
//# sourceMappingURL=doctor.service.d.ts.map
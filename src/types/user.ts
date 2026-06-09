import { TForeignId } from ".";

export interface TUser {
    id: number;
    name: string;
    email: string;
    phone: string;
    gender: string;
    profile_image_link: null;
    status: number;
    super_admin: boolean;
    email_verified_at: null;
    ttl: null;
    created_at: string;
    updated_at: string;
    panel_id: TForeignId | null;
    company_id: number | string | null;
    company?: {
        company_name: string;
    };
}

export interface User {
    id: number;
    name: string;
    email: string;
    phone: string;
    gender: string;
    panel_id: null;
    ttl: null;
    created_at: string;
    roles: Role[];
    mfa_status: boolean;
    isLoading?: boolean; // For UI state management during updates
    company_name?: string; // For easier access in UI, populated from API response
    company?: {
        company_name: string;
    };
    company_id?: number; // For update payloads
    status?: number | null | boolean; // For update payloads
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    created_at: null;
    updated_at: null;
    pivot: Pivot;
}

interface Pivot {
    model_type: string;
    model_id: number;
    role_id: number;
}

export type UserCreate = {
    name: string;
    email: string;
    password?: string;
    phone: string;
    gender: string;
    status?: number;
    // panel_id: number | null | string;
    role_id: number | string;
    mfa_status: boolean;
    company_id: number | string;
};

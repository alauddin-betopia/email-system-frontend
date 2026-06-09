// src/types/batch.ts (or wherever you keep your types)

export interface BatchRecordDetail {
    id: number;
    batch_import_id: number;
    first_name: string;
    name: string; // New field for full name
    middle_name: string | null;
    last_name: string;
    email: string;
    phone: string;
    phone_number: string; // New field for standardized phone number
    gender: string;
    address: string;
    national_id: string;
    drivers_license_expiry: string | null;
    date_of_birth: string | null;
    is_18_or_above: boolean;
    date_of_joining: string | null;
    employee_code: string | null;
    status: string;
    company_id: number | null;
    branch_id: number | null;
    department_id: number | null;
    designation_id: number | null;
    duplicate_reason: string | null;
    company_name?: { name: string };
    branch_name: string;
    department_name: string;
    designation_name: string;
    company?: {company_name: string};
    branch?: {name: string};
    department?: {name: string};
    designation?: {name: string};
    membership_type_name: string;
    upload_status: string | null; // e.g., 'success', 'failed'
    duplicate_status: string | null; // 'true' or 'false'
    validation_errors: string | null; // JSON string of errors/reasons
    raw_data: string | null; // JSON string of raw input
    // ... other fields
}

export interface BatchDetailsPagination {
    current_page: number;
    data: BatchRecordDetail[];
    total: number;
    per_page: number;
    // ... other pagination fields
}

// Re-using the core Batch structure from the previous file
export interface CoreBatch {
    id: number;
    code: string;
    file_name: string;
    file_path: string;
    file_size: string;
    file_type: string;
    created_at: string;
    // ... other core batch fields
}

export interface BatchDetailResponse {
    batch: CoreBatch;
    details: BatchDetailsPagination;
}
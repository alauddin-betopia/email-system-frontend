// // src/lib/api/batch.api.ts (or where you keep your API hooks)

// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import api from "@/lib/api"; // Assuming you have this imported

// const BATCH_MIGRATE_API_ENDPOINT = "/v1/batch-import/migrate"; // Assuming a /v1 prefix

// export interface MigratePayload {
//     batch_import_detail_ids: number[];
// }

// export function useMigrateBatchRecords() {
//     const queryClient = useQueryClient();

//     return useMutation({
//         mutationFn: async (payload: MigratePayload) => {
//             const { data } = await api.post(BATCH_MIGRATE_API_ENDPOINT, payload);
//             return data;
//         },
//         onSuccess: () => {
//             // Invalidate the detail query to show updated upload/duplicate statuses after migration
//             queryClient.invalidateQueries({ queryKey: ["batch-detail"], exact: false }); 
//             // Optional: Show a success notification (handled in the component below)
//         },
//         onError: (error) => {
//             // Optional: Show an error notification (handled in the component below)
//         }
//     });
// }

// // ... existing useUpdateBatchRecord and useGetBatchDetails exports

import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

// --- Types ---

export interface MigratePayload {
    batch_import_detail_ids: number[];
}

export interface MigrateAllPayload {
    batch_import_id: string;
}

// --- Endpoints ---
const BATCH_MIGRATE_SPECIFIC_ENDPOINT = "/v1/batch-import/migrate";
const BATCH_MIGRATE_ALL_ENDPOINT = "/v1/batch-import/migrate"; 

// --- Hooks ---

/**
 * Hook to migrate specific records by their individual IDs.
 * Best for small selections (e.g., < 10 records).
 */
export function useMigrateBatchRecords() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: MigratePayload) => {
            const { data } = await api.post(BATCH_MIGRATE_SPECIFIC_ENDPOINT, payload);
            return data;
        },
        onSuccess: () => {
            // Invalidate the detail query to refresh statuses
            queryClient.invalidateQueries({ queryKey: ["batch-detail"], exact: false }); 
        },
    });
}

/**
 * Hook to migrate an entire batch using the Batch Import ID.
 * Best for large selections (e.g., >= 10 records) or "Select All Across Pages".
 */
export function useMigrateAllBatchRecords() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: MigrateAllPayload) => {
            const { data } = await api.post(BATCH_MIGRATE_ALL_ENDPOINT, payload);
            return data;
        },
        onSuccess: () => {
            // Invalidate the detail query to refresh statuses
            queryClient.invalidateQueries({ queryKey: ["batch-detail"], exact: false }); 
        },
    });
}
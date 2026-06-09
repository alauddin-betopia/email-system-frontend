// // src/lib/api/batch.api.ts (Add to the same file as useGetBatchList)
// import api from "@/lib/api"; 
// import { useQuery } from "@tanstack/react-query";
// import { BatchDetailResponse } from "@/types/batch";
// import { TBatch } from "@/app/(private)/dashboard/batch-management/list/page";

// const BATCH_DETAIL_QUERY_KEY = ["batch-detail"];
// const BATCH_DETAIL_API_ENDPOINT = "/v1/batch-import/detail"; 

// interface BatchDetailParams {
//     batchImportId: string | number;
//     page: number;
//     per_page: number;
//     search: string; 
//     upload_status_filter: string; // Assuming 'upload_status' is a filterable field
//     duplicate_status_filter: string;
// }


// export function useGetBatchDetails(params: BatchDetailParams) {
//  const { batchImportId, page, per_page, search, upload_status_filter, duplicate_status_filter } = params;

//     // Construct query parameters including the new filters
//     const queryParams = {
//         page,
//         per_page,
//         search,
//         upload_status: upload_status_filter,
//         duplicate_status: duplicate_status_filter,
//     };

//     return useQuery({
//         // Include new params in the query key to trigger refetch when they change
//         queryKey: [...BATCH_DETAIL_QUERY_KEY, batchImportId, queryParams],
//         queryFn: async () => {
//         const { data } = await api.get(`${BATCH_DETAIL_API_ENDPOINT}/${batchImportId}`, {
//         params: queryParams // Pass all parameters to the API
//         });
//         return data.data as BatchDetailResponse; 
//         },
//         enabled: !!batchImportId, 
//         staleTime: 5 * 60 * 1000, 
//                 placeholderData: (previousData) => previousData,
//         });
//     }


// // Batch List Hook for reference
// const BATCH_QUERY_KEY = ["batch-list"];
// const BATCH_API_ENDPOINT = "/v1/batch-import/get"; // <-- Using the assumed V1 endpoint

// interface BatchListParams {
//     page: number;
//     per_page: number;
//     search: string;
//     status: string;
//     sort_by: string;
//     sort_direction: "asc" | "desc";
// }

// // Define the type for the successful data response
// type BatchListQueryResult = { data: TBatch[]; total: number };

// export function useGetBatchList(params: BatchListParams) {
//     // Construct query parameters
//     const queryParams = {
//         page: params.page,
//         per_page: params.per_page,
//         search: params.search,
//         status: params.status,
//         sort_by: params.sort_by,
//         sort_direction: params.sort_direction,
//     };

//     return useQuery<BatchListQueryResult>({
//         queryKey: [...BATCH_QUERY_KEY, queryParams],
//         queryFn: async () => {
//             const { data } = await api.get(BATCH_API_ENDPOINT, { params: queryParams });
//             // Assert the return type to match BatchListQueryResult
//             return data.data as BatchListQueryResult; 
//         },
//         // In V5, placeholderData handles keeping the previous data while fetching new data
//         placeholderData: (previousData) => previousData,
        
//         // --- FIX: Removed the deprecated property below ---
//         // keepPreviousData: true, // REMOVED: Causes type error in V5
//         // --------------------------------------------------

//         staleTime: 60 * 1000, // Data considered fresh for 1 minute
//     });
// }

import api from "@/lib/api"; 
import { useQuery } from "@tanstack/react-query";
import { BatchDetailResponse } from "@/types/batch";

// --- 1. Define TBatch HERE (Moved from page.tsx) ---
export interface TBatch {
    id: number;
    code: string;
    uuid: string;
    file_name: string;
    file_path: string;
    file_size: string;
    file_type: string;
    created_at: string;
    updated_at: string;
    created_by: number | { id: number; first_name: string; last_name: string } | null;
}

// --- 2. Batch Details ---
const BATCH_DETAIL_QUERY_KEY = ["batch-detail"];
const BATCH_DETAIL_API_ENDPOINT = "/v1/batch-import/detail"; 

interface BatchDetailParams {
    batchImportId: string | number;
    page: number;
    per_page: number;
    search: string; 
    upload_status_filter: string;
    duplicate_status_filter: string;
}

export function useGetBatchDetails(params: BatchDetailParams) {
    const { batchImportId, page, per_page, search, upload_status_filter, duplicate_status_filter } = params;

    const queryParams = {
        page,
        per_page,
        search,
        upload_status: upload_status_filter,
        duplicate_status: duplicate_status_filter,
    };

    return useQuery({
        queryKey: [...BATCH_DETAIL_QUERY_KEY, batchImportId, queryParams],
        queryFn: async () => {
            const { data } = await api.get(`${BATCH_DETAIL_API_ENDPOINT}/${batchImportId}`, {
                params: queryParams 
            });
            return data.data as BatchDetailResponse; 
        },
        enabled: !!batchImportId, 
        staleTime: 5 * 60 * 1000, 
        placeholderData: (previousData) => previousData,
    });
}

// --- 3. Batch List ---
const BATCH_QUERY_KEY = ["batch-list"];
const BATCH_API_ENDPOINT = "/v1/batch-import/get";

interface BatchListParams {
    page: number;
    per_page: number;
    search: string;
    status?: string; // Made optional
    sort_by: string;
    sort_direction: "asc" | "desc";
    created_by?: number; // Added this back to match your page logic
}

type BatchListQueryResult = { data: TBatch[]; total: number };

export function useGetBatchList(params: BatchListParams) {
    const queryParams = {
        page: params.page,
        per_page: params.per_page,
        search: params.search,
        status: params.status,
        sort_by: params.sort_by,
        sort_direction: params.sort_direction,
        ...(params.created_by && { created_by: params.created_by }),
    };

    return useQuery<BatchListQueryResult>({
        queryKey: [...BATCH_QUERY_KEY, queryParams],
        queryFn: async () => {
            const { data } = await api.get(BATCH_API_ENDPOINT, { params: queryParams });
            // Assert the return type
            return {
                data: data.data.data,
                total: data.data.total || data.data.data.length
            }; 
        },
        placeholderData: (previousData) => previousData,
        staleTime: 60 * 1000,
    });
}
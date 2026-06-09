
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api"; 
import { BatchRecordDetail } from "@/types/batch";
import { AxiosError } from "axios";

const BATCH_DETAIL_UPDATE_API_ENDPOINT = "/v1/batch-import-detail/update";
export interface UpdateBatchRecordVariables {
    id: number;
    payload: BatchRecordDetail;
}

export function useUpdateBatchRecord() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, payload }: UpdateBatchRecordVariables) => {
            const { data } = await api.patch(`${BATCH_DETAIL_UPDATE_API_ENDPOINT}/${id}`, payload);
            return data;
        },
        onSuccess: (_data, _variables) => {
            queryClient.invalidateQueries({ queryKey: ["batch-detail"], exact: false }); 
        },
        onError: (_error: AxiosError | Error) => { 
            // The component handles the notification, so we just absorb the error here.
        }
    });
}

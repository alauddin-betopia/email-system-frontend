import { useQuery } from "@tanstack/react-query";
import api from ".";

/* ===================== TYPES ===================== */

export interface TDashboardData {
    overview: {
        users: number;
        contacts: number;
        templates: number;
        campaigns: number;
        contact_groups: number;
    };
    campaign_status: {
        draft: number;
        scheduled: number;
        completed: number;
    };
    email_performance: {
        total: number;
        sent: number;
        pending: number;
        failed: number;
        delivery_rate: number;
    };
    recent_campaigns: Array<{
        id: number;
        uuid: string;
        code: string;
        name: string;
        subject: string;
        status: "draft" | "scheduled" | "completed";
        created_at: string;
    }>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    top_contact_groups: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    upcoming_schedules: any[];
}

export interface TDashboardResponse {
    success: boolean;
    data: TDashboardData;
}

const tag = "dashboard";

/* ===================== API CALLS ===================== */

export const useGetDashboard = () =>
    useQuery({
        queryKey: [tag, "get"],
        queryFn: async () => {
            const res = await api.get<TDashboardResponse>(`/v1/${tag}/get`);
            return res.data;
        },
        staleTime: 60 * 1000, 
    });
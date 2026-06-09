import { useQuery } from "@tanstack/react-query";
import api from ".";

/* ===================== TYPES ===================== */
export type TDashboardData = {
    total_meetings: number;
    upcoming_meetings: {
        today: number;
        this_week: number;
        this_month: number;
    };
    meeting_status_counts: Record<string, number>;
    top_users: Array<{
        user_id: number;
        count: number;
        user: { id: number; name: string; email: string };
    }>;
    unique_visitors: number;
    availability_utilization: {
        total_slots: number;
        booked_slots: number;
        utilization_rate: number;
    };
    recent_meetings: Array<{
        id: number;
        visitor_name: string | null;
        start_utc: string;
        status: string;
        user: { name: string };
        visitor?: { name: string; email: string };
    }>;
    peak_hours: Array<{ hour: string; count: number }>;
    average_meeting_duration_minutes: string;
    most_active_days: Array<{ day: string; count: number }>;
};

/* ===================== GET DASHBOARD DATA ===================== */
export const useGetMeetingDashboard = () =>
    useQuery({
        queryKey: ["meeting-dashboard"],
        queryFn: async () => {
            const res = await api.get<TDashboardData>(`/v1/dashboard/get`);
            return res.data;
        },
        // Dashboard data usually doesn't need to refresh every second
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
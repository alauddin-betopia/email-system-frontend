// hooks/useAuth.ts
import { useQuery } from "@tanstack/react-query";

export function useAuth() {
    return useQuery({
        queryKey: ["auth", "user"],
        queryFn: async () => {
            const res = await fetch("/api/auth/me"); // Next.js API route
            if (!res.ok) throw new Error("Not authenticated");
            return res.json();
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000,
        retry: false,
    });
}

export function usePermissions() {
    return useQuery({
        queryKey: ["auth", "permissions"],
        queryFn: async () => {
            const res = await fetch("/api/auth/permissions");
            return res.json();
        },
        staleTime: 5 * 60 * 1000,
    });
}

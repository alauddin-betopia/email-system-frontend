"use client";
import { useAuthStore } from "@/store/auth-store";
import axios from "axios";
import { useEffect } from "react";

export default function SessionWatcher() {
    useEffect(() => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
            axios.post("/api/auth/logout").finally(() => {
                // location.reload();
            });
        }
    }, []);

    return null;
}

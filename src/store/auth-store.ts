"use client";
import api from "@/lib/api";
import { parseErrorMessage } from "@/lib/utils/helper";
import { Permission, Role } from "@/types/auth";
import { TPanel } from "@/types/panel";
import { TUser } from "@/types/user";
import { notifications } from "@mantine/notifications";
import axios, { AxiosError } from "axios";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
type AuthState = {
    otpEmail: string;
    otpPass: string;
    isLoading: boolean;
    accessToken: string | null;
    user: TUser | null;
    permissions: Permission[];
    roles: Role[];
    panel: null | TPanel;
    isAuthenticated: () => boolean;
    logout: () => Promise<boolean>;
    login: (email: string, password: string) => Promise<void>;
    verifyOtp: (data: { otp: string }) => Promise<void>;
    setAuth: (data: {
        accessToken: string;
        user: TUser;
        roles: Role[];
        permissions: Permission[];
        panel?: TPanel;
    }) => void;
    checkAuth: (redirect?: boolean) => Promise<void>;
};

// sessionStorage convenience store for client-side API interceptor.
// Real auth persistence is via httpOnly cookie (set by Next.js API routes).
// Base64 encoding only avoids raw JSON visibility — NOT encryption.
export const sessionStore = {
    getItem: (name: string) => {
        const item = sessionStorage.getItem(name);
        if (!item) return null;
        const decoded = atob(item);
        return decoded;
    },
    setItem: (name: string, value: string) => {
        sessionStorage.setItem(name, btoa(value)); // Base64 encoding
    },
    removeItem: (name: string) => sessionStorage.removeItem(name),
};

export const useAuthStore = create<AuthState>()(
    persist<AuthState>(
        (set, get) => ({
            otpEmail: "",
            otpPass: "",
            isLoading: false,
            accessToken: null,
            user: null,
            permissions: [],
            roles: [],
            panel: null,

            isAuthenticated() {
                const { accessToken, user } = get();
                return !!accessToken && !!user;
            },
            checkAuth: async (redirect) => {
                try {
                    set({ isLoading: true });
                    const { data: userInfo } = await api.get("/v1/user/me");

                    set({
                        user: userInfo.user,
                        roles: userInfo.roles,
                        permissions: userInfo.permissions,
                        panel: userInfo.panel ?? null,
                        accessToken: get().accessToken, // keep existing token
                    });

                    if (redirect) {
                        window.location.href = "/dashboard";
                    }
                } catch (error) {
                    console.error(error);
                    set({
                        accessToken: null,
                        user: null,
                        panel: null,
                        roles: [],
                        permissions: [],
                    });
                    if (redirect) {
                        window.location.href = "/auth/login";
                    }
                } finally {
                    set({ isLoading: false });
                }
            },

            login: async (email, password) => {
                try {
                    const { data } = await axios.post('/api/auth/login', {
                        email,
                        password,
                    });
                    if (data.token) {
                        // NON MFA
                        useAuthStore.setState({
                            accessToken: data.token,
                            user: data.user,
                            roles: data.roles,
                            permissions: data.permissions,
                            panel: data?.panel ?? null,
                        });
                        notifications.show({
                            title: "Login Successful",
                            message: `Hi, ${data?.user?.name}`,
                        });

                        // redirect to Dashboard (middleware will redirect to specific page)
                        location.href = "/dashboard/mail-dashboard";
                        return;
                    }

                    useAuthStore.setState({
                        otpEmail: email,
                        otpPass: password,
                    });
                    location.href = "/auth/login/otp-verification";
                } catch (error) {
                    console.log(error);
                    notifications.show({
                        color: "red",
                        title: "Login failed",

                        message: parseErrorMessage(error as AxiosError),
                    });
                    throw error;
                }
            },
            verifyOtp: async ({ otp }) => {
                try {
                    const { data } = await axios.post(`/api/auth/verify-otp`, {
                        otp,
                        email: get().otpEmail,
                    });

                    notifications.show({
                        color: "cyan",
                        title: `Verified`,
                        message: "OTP verification successful",
                    });

                    useAuthStore.setState({
                        accessToken: data.token,
                        user: data.user,
                        roles: data.roles,
                        permissions: data.permissions,
                        panel: data?.panel ?? null,
                    });
                    notifications.show({
                        color: "cyan",
                        title: `Hi, ${get().user?.name} !`,
                        message: "You are logged in",
                    });
                } catch (error) {
                    notifications.show({
                        color: "red",
                        title: "OTP Verification failed",
                        message:
                            (error as { error: string })?.error || "Wrong OTP",
                    });
                    throw error;
                }
            },
            logout: async () => {
                let isSuccess = true;
                if (get().accessToken === null) {
                    return isSuccess;
                }
                try {
                    await axios.post("/api/auth/logout");

                    notifications.show({
                        color: "cyan",
                        title: `${get().user?.name} `,
                        message: "You are logged out.",
                    });
                    set({ accessToken: null, user: null });
                    location.href = "/auth/login";
                } catch (error) {
                    console.log(error);
                    notifications.show({
                        color: "red",
                        title: "Logout failed",
                        message:
                            "Logout failed due to some problems. Try again.",
                    });
                    isSuccess = false;
                }
                
                return isSuccess;
            },
            setAuth(data) {
                set(data);
            },
        }),
        {
            name: "auth",
            storage: createJSONStorage(() => sessionStore),
        }
    )
);

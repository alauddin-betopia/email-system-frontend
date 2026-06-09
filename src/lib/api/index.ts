import { handleErrorSilently } from "@/lib/utils/error-handler";
import { useAuthStore } from "@/store/auth-store";
import axios, {
    AxiosError,
    AxiosResponse,
    InternalAxiosRequestConfig,
} from "axios";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    timeout: 30000, // 30 seconds
    headers: {
        "Accept": "application/json",
    },
});

// Request interceptor
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = useAuthStore.getState().accessToken;
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: AxiosError) => {
        // Handle request errors
        if (process.env.NODE_ENV === "development") {
            console.error("Request Error:", error);
        }
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response: AxiosResponse) => {
        // Transform successful responses if needed
        return response;
    },
    (error: AxiosError) => {
        const { response } = error;

        // Handle specific status codes
        if (response?.status === 401) {
            // Clear auth state and redirect to login
            useAuthStore.getState().logout();
            // // Only redirect if not already on login page
            // if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            //     window.location.href = '/auth/login';
            // }
        }

        // Handle 403 Forbidden
        if (response?.status === 403) {
            if (
                typeof window !== "undefined" &&
                !window.location.pathname.includes("/unauthorized")
            ) {
                window.location.href = "/unauthorized";
            }
        }

        // Handle no-response errors (network, timeout, cancelled)
        if (!response) {
            if (error.code === "ECONNABORTED") {
                error.message =
                    "Request timed out. The server is taking too long to respond. Please try again.";
            } else if (error.code === "ERR_CANCELED") {
                error.message = "Request was cancelled.";
            } else {
                error.message =
                    "Network error. Please check your internet connection and try again.";
            }
        }

        // Log error silently (without showing notification)
        // This allows components to handle errors with their own UI
        handleErrorSilently(error);

        return Promise.reject(error);
    }
);

export default api;

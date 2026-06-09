import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Get token from cookie
export async function getAuthToken(): Promise<string | null> {
    const cookieStore = await cookies();
    return cookieStore.get("auth_token")?.value || null;
}

// Verify token with Laravel and get user data
export async function getCurrentUser() {
    const token = await getAuthToken();

    if (!token) {
        return null;
    }

    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                cache: "no-store", // Always get fresh data
            }
        );

        if (!response.ok) {
            return null;
        }

        const user = await response.json();
        return user;
    } catch (error) {
        console.error("Failed to get user:", error);
        return null;
    }
}

// Check authentication and roles
export async function requireAuth(roles?: string | string[]) {
    const user = await getCurrentUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    if (roles) {
        const requiredRoles = Array.isArray(roles) ? roles : [roles];
        const hasRole = requiredRoles.some((role) => user.roles.includes(role));

        if (!hasRole) {
            throw new Error("Forbidden");
        }
    }

    return user;
}

// Helper to make authenticated requests to Laravel
export async function fetchFromLaravel(
    endpoint: string,
    options: RequestInit = {}
) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("No authentication token");
    }

    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
        {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        }
    );

    return response;
}

export async function validateSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value || null;

    if (!token) {
        redirect("/auth/login");
    }

    // Optionally validate with backend
    const res = await fetch(`${process.env.BACKEND_URL}/auth/validate`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
    });

    if (!res.ok) {
        redirect("/login");
    }

    return await res.json(); // Returns user with roles
}

import { getURL } from "@/lib/constants";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // Call Laravel login endpoint
        const laravelResponse = await fetch(getURL(`/v1/user/login`), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({ email, password }),
        });

        if (!laravelResponse.ok) {
            const error = await laravelResponse.json();
            console.log(error, "ERRROR__");
            return NextResponse.json(
                {
                    error:
                        error.error || error.message || "Invalid credentials",
                },
                { status: 401 }
            );
        }

        const data = await laravelResponse.json();
        // Expected from Laravel: { token: 'jwt-token', user: {...} }

        if (data?.token) {
            const cookieStore = await cookies();
            // Store JWT token in HTTP-only cookie
            cookieStore.set("auth", JSON.stringify(data), {
                httpOnly: true, // Cannot be accessed by JavaScript
                secure: process.env.NODE_ENV === "production", // HTTPS only in production
                sameSite: "lax", // CSRF protection
                maxAge: 60 * 60 * 24 * 7, // 7 days
                path: "/",
            });
        }

        // Return user data (not the token)
        return NextResponse.json({
            success: true,
            ...data,
        });
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json({ error: "Login failed" }, { status: 500 });
    }
}

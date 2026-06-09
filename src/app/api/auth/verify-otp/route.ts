import { getURL } from "@/lib/constants";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, otp } = body;

        // Call Laravel login endpoint
        const laravelResponse = await fetch(getURL(`/v1/user/verify-otp`), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({ email, otp }),
        });

        if (!laravelResponse.ok) {
            const error = await laravelResponse.json();
            return NextResponse.json(
                { error: error.message || "Invalid OTP" },
                { status: 400 }
            );
        }

        const data = await laravelResponse.json();

        console.log(data, "DATA__S");
        // Expected from Laravel: { token: 'jwt-token', user: {...} }

        const cookieStore = await cookies();

        // Store JWT token in HTTP-only cookie
        cookieStore.set("auth", JSON.stringify(data), {
            httpOnly: true, // Cannot be accessed by JavaScript
            secure: process.env.NODE_ENV === "production", // HTTPS only in production
            sameSite: "lax", // CSRF protection
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: "/",
        });

        // Return user data (not the token)
        return NextResponse.json({
            success: true,
            ...data,
        });
    } catch (error) {
        console.error("WRONG OTP :", error);
        return NextResponse.json({ error: "Login failed" }, { status: 400 });
    }
}

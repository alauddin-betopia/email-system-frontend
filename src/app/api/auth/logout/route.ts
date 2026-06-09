import { getURL } from "@/lib/constants";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
    const cookieStore = await cookies();
    const authData = cookieStore.get("auth")?.value;

    const token = authData ? JSON.parse(authData).token : null;
    // Delete cookie
    cookieStore.delete("auth");
    // Optional: Call Laravel logout endpoint to invalidate token
    if (token) {
        try {
            await fetch(getURL(`/v1/user/logout`), {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
        } catch (error) {
            console.error("Laravel logout failed:", error);
        }
    }

    return NextResponse.json({ success: true });
}

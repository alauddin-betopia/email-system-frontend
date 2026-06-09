"use client";
import { MAINTENANCE_MODE } from "@/lib/constants";
import { useEffect } from "react";
import Swal from "sweetalert2";
import LoginPage from "./(public)/auth/login/page";

export default function IndexPage() {
    useEffect(() => {
        if (MAINTENANCE_MODE) {
            Swal.fire({
                title: "Under Maintenance",
                html: `<div>
                <h1 class="mb-5">
                The site will be live again on November 23 at 5:00 AM EST.
                </h1>
                    <p>
                    Thank you for your patience!
                    </p>
                </div>`,

                confirmButtonText: "Close",
                icon: "warning",
            });
        }
    }, []);
    // return <RegistrationForm action="create" data={null} isRoot />;
    return <LoginPage />;
}

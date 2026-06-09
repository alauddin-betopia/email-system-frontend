// components/ProtectedContent.tsx
"use client";

import { useRBAC } from "@/hooks/useRBAC";
import { Permission, Role } from "@/types/auth";
import { ReactNode } from "react";

interface ProtectedContentProps {
    roles?: Role[];
    permissions?: Permission[];
    fallback?: ReactNode;
    children: ReactNode;
}

export function ProtectedContent({
    roles = [],
    permissions = [],
    fallback = null,
    children,
}: ProtectedContentProps) {
    const { hasRole, hasPermissions } = useRBAC();

    const hasRequiredRole = hasRole(roles);

    const hasRequiredPermission = hasPermissions(permissions);

    console.log(hasRequiredRole, children);

    if (hasRequiredRole && hasRequiredPermission) {
        return <>{children}</>;
    }

    return <>{fallback}</>;
}

import { useAuthStore } from "@/store/auth-store";
import { Permission, Role } from "@/types/auth";

export function useRBAC() {
    const { user, roles, permissions } = useAuthStore();

    const hasRole = (assignedRoles: Role[]) => {
        if (assignedRoles.length == 0) return false;
        const role = roles[0];
        return [...assignedRoles, "Super Admin"].includes(role);
        // console.log(assignedRoles, roles);

        // return roles.some((role) => role.includes(role));
    };

    const hasPermissions = (assignedPermissions: Permission[]) => {
        if (assignedPermissions.length === 0) return true;
        if (roles.includes("Super Admin")) return true;
        return assignedPermissions.every((p) => permissions.includes(p));
    };

    // const can = (action: string, resource: string) => {
    //     return permissions?.includes(`${action}:${resource}`) ?? false;
    // };

    return {
        user,
        hasRole,
        hasPermissions,
        // can,
    };
}

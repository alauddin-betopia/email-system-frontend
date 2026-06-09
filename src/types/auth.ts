import { permissionList, roleList } from "@/lib/constants/auth.constant";

export type Permission = (typeof permissionList)[number];
export type Role = (typeof roleList)[number];

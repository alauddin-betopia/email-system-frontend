export const SERVER_BASE_API_URL = process.env.NEXT_PUBLIC_API_URL;
export const SERVER_BASE_URL = SERVER_BASE_API_URL?.replace(/\/api$/, "");

export const getURL = (path: string) => `${SERVER_BASE_API_URL}${path}`;

export const MAINTENANCE_MODE =
    process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";


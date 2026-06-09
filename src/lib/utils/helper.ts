"use client";
import { ErrorResponse } from "@/types";
import { AxiosError } from "axios";
import dayjs from "dayjs";

export const formatTimestamp = (timestamp: number | string | Date) => {
    if (!timestamp) return "";
    return dayjs(timestamp).format("DD/MM/YYYY  -  hh:mm A");
};

export const parseErrorMessage = (
    error: Error | ErrorResponse,
    fallbackMessage: string = "Something went wrong"
) => {
    if (error instanceof AxiosError) {
        return (
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message
        );
    }
    return error?.message || fallbackMessage;
};

export const wait = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

export const urlWithParams = (
    url: string,
    params: Record<string, string | number | boolean | undefined | null>
) => {
    const urlObj = new URL(url);
    Object.entries(params).forEach(([key, value]) => {
        const skip = [null, undefined, ""].includes(
            value as keyof typeof value
        );
        if (!skip) {
            urlObj.searchParams.append(key, String(value));
        }
    });
    return urlObj?.toString();
};

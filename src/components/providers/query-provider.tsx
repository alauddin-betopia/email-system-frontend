"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PropsWithChildren } from "react";

export const qc = new QueryClient({
    defaultOptions: {
        queries: {
            retryDelay: 10 * 1000,
            retry: 2,
        },
    },
});

export default function QueryProvider(props: PropsWithChildren) {
    return (
        <QueryClientProvider client={qc}>{props.children}</QueryClientProvider>
    );
}

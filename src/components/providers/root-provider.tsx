import { PropsWithChildren } from "react";
import QueryProvider from "./query-provider";
import UIProvider from "./ui-provider";

export default function RootProvider(props: PropsWithChildren) {
    return (
        <QueryProvider>
            <UIProvider>
                {props.children}
            </UIProvider>
        </QueryProvider>
    );
}

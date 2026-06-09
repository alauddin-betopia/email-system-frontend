import { MAINTENANCE_MODE } from "@/lib/constants";
import { PropsWithChildren } from "react";

export default function HideOnMaintenance(props: PropsWithChildren) {
    if (MAINTENANCE_MODE) return null;
    return <>{props.children}</>;
}

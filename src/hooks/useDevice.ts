"use client";

import { useEffect, useState } from "react";

export interface DeviceInfo {
    deviceType: "mobile" | "tablet" | "desktop";
    os: string;
    browser: string;
    screen: {
        width: number;
        height: number;
    };
    isTouch: boolean;
    ipAddress: string;
}

export default function useDeviceInfo(): DeviceInfo {
    const [info, setInfo] = useState<DeviceInfo>({
        deviceType: "desktop",
        os: "unknown",
        browser: "unknown",
        screen: { width: 0, height: 0 },
        isTouch: false,
        ipAddress: "",
    });

    useEffect(() => {
        if (typeof window === "undefined") return;

        const ua = navigator.userAgent.toLowerCase();

        // Detect OS
        const os = /windows/i.test(ua)
            ? "Windows"
            : /mac/i.test(ua)
            ? "macOS"
            : /android/i.test(ua)
            ? "Android"
            : /iphone|ipad|ipod/i.test(ua)
            ? "iOS"
            : /linux/i.test(ua)
            ? "Linux"
            : "Unknown";

        // Detect Browser
        const browser = /chrome/i.test(ua)
            ? "Chrome"
            : /firefox/i.test(ua)
            ? "Firefox"
            : /safari/i.test(ua) && !/chrome/i.test(ua)
            ? "Safari"
            : /edg/i.test(ua)
            ? "Edge"
            : /opr|opera/i.test(ua)
            ? "Opera"
            : "Unknown";

        // Detect touch
        const isTouch =
            "ontouchstart" in window || navigator.maxTouchPoints > 0;

        // Detect device type
        const width = window.innerWidth;
        const deviceType =
            width <= 768 ? "mobile" : width <= 1024 ? "tablet" : "desktop";

        // Fetch IP address from external API
        const fetchIpAddress = async () => {
            try {
                const res = await fetch("https://api.ipify.org?format=json");
                const data = await res.json();
                setInfo((prevState) => ({
                    ...prevState,
                    ipAddress: data.ip,
                }));
            } catch (error) {
                console.error("Error fetching IP address", error);
            }
        };

        fetchIpAddress();

        const updateInfo = () =>
            setInfo({
                deviceType,
                os,
                browser,
                screen: {
                    width: window.innerWidth,
                    height: window.innerHeight,
                },
                isTouch,
                ipAddress: info.ipAddress,
            });

        updateInfo();

        window.addEventListener("resize", updateInfo);
        return () => window.removeEventListener("resize", updateInfo);
    }, [info.ipAddress]);

    return info;
}

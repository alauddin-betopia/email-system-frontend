"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    IconAlertCircle,
    IconWifi,
    IconLock,
    IconServerOff,
    IconAlertTriangle,
    IconRefresh,
    IconChevronDown,
    IconChevronUp,
} from "@tabler/icons-react";

// Type definitions
export enum ErrorType {
    NETWORK = "NETWORK",
    AUTHENTICATION = "AUTHENTICATION",
    AUTHORIZATION = "AUTHORIZATION",
    VALIDATION = "VALIDATION",
    NOT_FOUND = "NOT_FOUND",
    SERVER = "SERVER",
    UNKNOWN = "UNKNOWN",
}

export enum ErrorSeverity {
    LOW = "LOW",
    MEDIUM = "MEDIUM",
    HIGH = "HIGH",
    CRITICAL = "CRITICAL",
}

export interface ErrorResponse {
    message: string;
    type: ErrorType;
    severity: ErrorSeverity;
    timestamp: string;
    errors?: Record<string, string[]>;
    details?: string | object;
}

interface ErrorDisplayProps {
    error: ErrorResponse | Error | string;
    onRetry?: () => void;
    showDetails?: boolean;
    className?: string;
    variant?: "inline" | "card" | "banner";
    autoRedirect?: boolean;
}

/**
 * Modern error display component with responsive design
 */
export function ErrorDisplay({
    error,
    onRetry,
    showDetails = false,
    className = "",
    variant = "card",
    autoRedirect = false,
}: ErrorDisplayProps) {
    const [detailsOpen, setDetailsOpen] = useState(false);
    const router = useRouter();
    const isProduction = process.env.NODE_ENV === "production";

    // Auto redirect in production if enabled
    useEffect(() => {
        if (isProduction && autoRedirect) {
            const timer = setTimeout(() => {
                router.push("/");
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isProduction, autoRedirect, router]);

    // Normalize error to ErrorResponse format
    const errorData: ErrorResponse = normalizeError(error);

    const Icon = getErrorIcon(errorData.type);
    const colorClasses = getErrorColorClasses(errorData.severity);
    const title = getErrorTitle(errorData.type);

    // In production, show simple error message
    const displayMessage = isProduction
        ? "Something went wrong. Please try again later."
        : errorData.message;

    const displayTitle = isProduction ? "Error" : title;

    if (variant === "inline") {
        return (
            <div className={`w-full ${className}`}>
                <div
                    className={`${colorClasses.bg} ${colorClasses.border} border rounded-lg p-4 shadow-sm`}
                >
                    <div className="flex gap-3">
                        <Icon
                            className={`h-5 w-5 ${colorClasses.icon} shrink-0 mt-0.5`}
                        />
                        <div className="flex-1 space-y-3">
                            <div>
                                <h4
                                    className={`font-semibold ${colorClasses.text} mb-1`}
                                >
                                    {displayTitle}
                                </h4>
                                <p className="text-sm text-gray-700">
                                    {displayMessage}
                                </p>
                                {isProduction && autoRedirect && (
                                    <p className="text-xs text-gray-600 mt-2">
                                        Redirecting to home page...
                                    </p>
                                )}
                            </div>
                            {onRetry && (
                                <button
                                    onClick={onRetry}
                                    className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-md ${colorClasses.button} transition-colors`}
                                >
                                    <IconRefresh className="h-4 w-4" />
                                    Try Again
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (variant === "banner") {
        return (
            <div className={`w-full ${className}`}>
                <div
                    className={`flex items-center justify-between p-3 sm:p-4 rounded-lg border-l-4 ${colorClasses.bg} ${colorClasses.bannerBorder}`}
                >
                    <div className="flex items-center gap-3 flex-1">
                        <Icon
                            className={`shrink-0 h-6 w-6 ${colorClasses.icon}`}
                        />
                        <div className="flex-1">
                            <p className="text-sm text-gray-700">
                                {displayMessage}
                            </p>
                            {isProduction && autoRedirect && (
                                <p className="text-xs text-gray-600 mt-1">
                                    Redirecting to home page...
                                </p>
                            )}
                        </div>
                    </div>
                    {onRetry && (
                        <button
                            onClick={onRetry}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md hover:bg-gray-100 transition-colors shrink-0 ml-2"
                        >
                            <IconRefresh className="h-4 w-4" />
                            Retry
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // Default: card variant
    return (
        <div className={`w-full ${className}`}>
            <div
                className={`bg-white rounded-xl shadow-lg border-2 ${colorClasses.cardBorder} overflow-hidden`}
            >
                {/* Header */}
                <div className={`${colorClasses.bg} p-4 sm:p-6`}>
                    <div className="flex items-start gap-3 sm:gap-4">
                        <div
                            className={`${colorClasses.iconBg} rounded-full p-2 sm:p-3 shrink-0`}
                        >
                            <Icon className={`h-7 w-7 ${colorClasses.icon}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3
                                className={`text-lg font-semibold ${colorClasses.text} mb-2`}
                            >
                                {displayTitle}
                            </h3>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {displayMessage}
                            </p>
                            {isProduction && autoRedirect && (
                                <p className="text-xs text-gray-600 mt-2">
                                    Redirecting to home page in 3 seconds...
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-6 space-y-4">
                    {!isProduction &&
                        errorData.errors &&
                        Object.keys(errorData.errors).length > 0 && (
                            <div className="space-y-2">
                                <p className="text-sm font-semibold text-gray-700">
                                    Issues found:
                                </p>
                                <ul className="space-y-1 text-sm text-gray-600">
                                    {Object.entries(errorData.errors).map(
                                        ([field, messages]) => (
                                            <React.Fragment key={field}>
                                                {messages.map(
                                                    (message, idx) => (
                                                        <li
                                                            key={`${field}-${idx}`}
                                                            className="flex items-start gap-2"
                                                        >
                                                            <IconAlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                                                            <span>
                                                                {field !==
                                                                "general" ? (
                                                                    <>
                                                                        <strong className="capitalize">
                                                                            {
                                                                                field
                                                                            }
                                                                            :
                                                                        </strong>{" "}
                                                                        {
                                                                            message
                                                                        }
                                                                    </>
                                                                ) : (
                                                                    message
                                                                )}
                                                            </span>
                                                        </li>
                                                    )
                                                )}
                                            </React.Fragment>
                                        )
                                    )}
                                </ul>
                            </div>
                        )}

                    {/* Details (development only) */}
                    {!isProduction && showDetails && errorData.details && (
                        <div>
                            <button
                                onClick={() => setDetailsOpen(!detailsOpen)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md hover:bg-gray-100 transition-colors mb-2"
                            >
                                {detailsOpen ? "Hide" : "Show"} Technical
                                Details
                                {detailsOpen ? (
                                    <IconChevronUp className="h-4 w-4" />
                                ) : (
                                    <IconChevronDown className="h-4 w-4" />
                                )}
                            </button>
                            {detailsOpen && (
                                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                                    <pre className="text-xs font-mono text-gray-700 overflow-auto max-h-60">
                                        {typeof errorData.details === "string"
                                            ? errorData.details
                                            : JSON.stringify(
                                                  errorData.details,
                                                  null,
                                                  2
                                              )}
                                    </pre>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    {onRetry && (
                        <div className="flex justify-end pt-2">
                            <button
                                onClick={onRetry}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white ${colorClasses.buttonGradient} hover:scale-105 transition-transform duration-200 shadow-md`}
                            >
                                <IconRefresh className="h-4 w-4" />
                                Try Again
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/**
 * Normalizes different error types to ErrorResponse
 */
function normalizeError(error: ErrorResponse | Error | string): ErrorResponse {
    if (typeof error === "string") {
        return {
            message: error,
            type: ErrorType.UNKNOWN,
            severity: ErrorSeverity.MEDIUM,
            timestamp: new Date().toISOString(),
        };
    }

    if (error instanceof Error) {
        return {
            message: error.message,
            type: ErrorType.UNKNOWN,
            severity: ErrorSeverity.MEDIUM,
            timestamp: new Date().toISOString(),
        };
    }

    return error;
}

/**
 * Gets appropriate icon for error type
 */
function getErrorIcon(type: ErrorType) {
    switch (type) {
        case ErrorType.NETWORK:
            return IconWifi;
        case ErrorType.AUTHENTICATION:
        case ErrorType.AUTHORIZATION:
            return IconLock;
        case ErrorType.SERVER:
            return IconServerOff;
        case ErrorType.VALIDATION:
            return IconAlertTriangle;
        default:
            return IconAlertCircle;
    }
}

/**
 * Gets color classes for error severity
 */
function getErrorColorClasses(severity: ErrorSeverity) {
    switch (severity) {
        case ErrorSeverity.LOW:
            return {
                bg: "bg-yellow-50",
                border: "border-yellow-300",
                cardBorder: "border-yellow-300",
                bannerBorder: "border-yellow-500",
                iconBg: "bg-yellow-100",
                icon: "text-yellow-600",
                text: "text-yellow-900",
                button: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border border-yellow-300",
                buttonGradient:
                    "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600",
            };
        case ErrorSeverity.MEDIUM:
            return {
                bg: "bg-orange-50",
                border: "border-orange-300",
                cardBorder: "border-orange-300",
                bannerBorder: "border-orange-500",
                iconBg: "bg-orange-100",
                icon: "text-orange-600",
                text: "text-orange-900",
                button: "bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-300",
                buttonGradient:
                    "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600",
            };
        case ErrorSeverity.HIGH:
        case ErrorSeverity.CRITICAL:
        default:
            return {
                bg: "bg-red-50",
                border: "border-red-300",
                cardBorder: "border-red-300",
                bannerBorder: "border-red-500",
                iconBg: "bg-red-100",
                icon: "text-red-600",
                text: "text-red-900",
                button: "bg-red-100 text-red-700 hover:bg-red-200 border border-red-300",
                buttonGradient:
                    "bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700",
            };
    }
}

/**
 * Gets title for error type
 */
function getErrorTitle(type: ErrorType): string {
    switch (type) {
        case ErrorType.NETWORK:
            return "Connection Error";
        case ErrorType.AUTHENTICATION:
            return "Authentication Required";
        case ErrorType.AUTHORIZATION:
            return "Access Denied";
        case ErrorType.VALIDATION:
            return "Validation Error";
        case ErrorType.NOT_FOUND:
            return "Not Found";
        case ErrorType.SERVER:
            return "Server Error";
        default:
            return "Error";
    }
}

// Demo component
export default function App() {
    const [showDemo, setShowDemo] = useState(true);

    const exampleError: ErrorResponse = {
        message:
            "Failed to connect to the server. Please check your internet connection and try again.",
        type: ErrorType.NETWORK,
        severity: ErrorSeverity.HIGH,
        timestamp: new Date().toISOString(),
        errors: {
            connection: ["Unable to reach api.example.com"],
            timeout: ["Request timed out after 30 seconds"],
        },
        details: {
            endpoint: "/api/users",
            statusCode: 0,
            attemptedAt: new Date().toISOString(),
        },
    };

    if (!showDemo) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
                <button
                    onClick={() => setShowDemo(true)}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Show Error Examples
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 sm:p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Error Display Component
                    </h1>
                    <p className="text-gray-600">
                        Modern error handling with multiple variants
                    </p>
                </div>

                <div className="space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-3">
                            Card Variant (Default)
                        </h2>
                        <ErrorDisplay
                            error={exampleError}
                            onRetry={() => alert("Retrying...")}
                            showDetails={true}
                        />
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-3">
                            Inline Variant
                        </h2>
                        <ErrorDisplay
                            error={exampleError}
                            variant="inline"
                            onRetry={() => alert("Retrying...")}
                        />
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-3">
                            Banner Variant
                        </h2>
                        <ErrorDisplay
                            error={exampleError}
                            variant="banner"
                            onRetry={() => alert("Retrying...")}
                        />
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-3">
                            Different Severities
                        </h2>
                        <div className="space-y-4">
                            <ErrorDisplay
                                error={{
                                    message: "This is a low severity warning.",
                                    type: ErrorType.VALIDATION,
                                    severity: ErrorSeverity.LOW,
                                    timestamp: new Date().toISOString(),
                                }}
                                variant="banner"
                            />
                            <ErrorDisplay
                                error={{
                                    message: "This is a medium severity issue.",
                                    type: ErrorType.AUTHENTICATION,
                                    severity: ErrorSeverity.MEDIUM,
                                    timestamp: new Date().toISOString(),
                                }}
                                variant="banner"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-center pt-4">
                    <button
                        onClick={() => setShowDemo(false)}
                        className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                    >
                        Hide Examples
                    </button>
                </div>
            </div>
        </div>
    );
}

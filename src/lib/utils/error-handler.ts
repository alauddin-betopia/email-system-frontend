import React from 'react';
import { AxiosError } from 'axios';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconWifi, IconLock } from '@tabler/icons-react';
import {
    ErrorType,
    ErrorSeverity,
    ErrorResponse,
    ApiErrorResponse
} from '@/types/error';

/**
 * Formats an error into a standardized error response
 */
export function formatError(error: unknown): ErrorResponse {
    const timestamp = new Date().toISOString();

    // Handle Axios errors
    if (isAxiosError(error)) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        const response = axiosError.response;
        const statusCode = response?.status;

        // Determine error type based on status code
        let type = ErrorType.UNKNOWN;
        let severity = ErrorSeverity.MEDIUM;

        if (!response) {
            type = ErrorType.NETWORK;
            severity = ErrorSeverity.HIGH;
        } else if (statusCode === 401) {
            type = ErrorType.AUTHENTICATION;
            severity = ErrorSeverity.HIGH;
        } else if (statusCode === 403) {
            type = ErrorType.AUTHORIZATION;
            severity = ErrorSeverity.HIGH;
        } else if (statusCode === 404) {
            type = ErrorType.NOT_FOUND;
            severity = ErrorSeverity.LOW;
        } else if (statusCode === 422 || statusCode === 400) {
            type = ErrorType.VALIDATION;
            severity = ErrorSeverity.LOW;
        } else if (statusCode && statusCode >= 500) {
            type = ErrorType.SERVER;
            severity = ErrorSeverity.CRITICAL;
        }

        // Extract error message
        const message = extractErrorMessage(response?.data);

        return {
            message,
            type,
            severity,
            statusCode,
            errors: extractValidationErrors(response?.data),
            timestamp,
            path: axiosError.config?.url,
            details: response?.data,
        };
    }

    // Handle standard Error objects
    if (error instanceof Error) {
        return {
            message: error.message || 'An unexpected error occurred',
            type: ErrorType.UNKNOWN,
            severity: ErrorSeverity.MEDIUM,
            timestamp,
        };
    }

    // Handle unknown error types
    return {
        message: 'An unexpected error occurred',
        type: ErrorType.UNKNOWN,
        severity: ErrorSeverity.MEDIUM,
        timestamp,
        details: error,
    };
}

/**
 * Checks if we should show detailed error messages
 */
function shouldShowDetailedErrors(): boolean {
    const errorMode = process.env.NEXT_PUBLIC_ERROR_MODE || 'production';
    return errorMode === 'development';
}

/**
 * Extracts a user-friendly error message from API response
 */
function extractErrorMessage(data?: ApiErrorResponse): string {
    if (!data) {
        return 'Unable to connect to the server. Please check your internet connection.';
    }

    // In production mode, return generic message for server errors
    if (!shouldShowDetailedErrors()) {
        return 'Something went wrong. Please try again later.';
    }

    // Try different message fields (development mode)
    if (data.message) return data.message;
    if (data.error) return data.error;

    // Handle validation errors
    if (data.errors) {
        if (Array.isArray(data.errors)) {
            return data.errors[0] || 'Validation error occurred';
        }
        if (typeof data.errors === 'object') {
            const firstError = Object.values(data.errors)[0];
            if (Array.isArray(firstError) && firstError.length > 0) {
                return firstError[0];
            }
        }
    }

    return 'An error occurred while processing your request';
}

/**
 * Extracts validation errors from API response
 */
function extractValidationErrors(
    data?: ApiErrorResponse
): Record<string, string[]> | undefined {
    if (!data?.errors) return undefined;

    if (Array.isArray(data.errors)) {
        return { general: data.errors };
    }

    if (typeof data.errors === 'object') {
        return data.errors;
    }

    return undefined;
}

/**
 * Type guard for Axios errors
 */
function isAxiosError(error: unknown): error is AxiosError {
    return (error as AxiosError).isAxiosError === true;
}

/**
 * Gets an appropriate icon for the error type
 */
function getErrorIcon(type: ErrorType) {
    switch (type) {
        case ErrorType.NETWORK:
            return IconWifi;
        case ErrorType.AUTHENTICATION:
        case ErrorType.AUTHORIZATION:
            return IconLock;
        default:
            return IconAlertCircle;
    }
}

/**
 * Gets a color for the error severity
 */
function getErrorColor(severity: ErrorSeverity): string {
    switch (severity) {
        case ErrorSeverity.LOW:
            return 'yellow';
        case ErrorSeverity.MEDIUM:
            return 'orange';
        case ErrorSeverity.HIGH:
            return 'red';
        case ErrorSeverity.CRITICAL:
            return 'red';
        default:
            return 'red';
    }
}

/**
 * Displays an error notification to the user
 */
export function showErrorNotification(
    error: unknown,
    options?: {
        title?: string;
        autoClose?: number | false;
    }
): void {
    const formattedError = formatError(error);
    const Icon = getErrorIcon(formattedError.type);
    const color = getErrorColor(formattedError.severity);

    notifications.show({
        title: options?.title || 'Error',
        message: formattedError.message,
        color,
        icon: Icon ? React.createElement(Icon, { size: 20 }) : undefined,
        autoClose: options?.autoClose ?? 5000,
    });
}

/**
 * Handles errors silently (logs but doesn't show notification)
 */
export function handleErrorSilently(error: unknown): ErrorResponse {
    const formattedError = formatError(error);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
        console.error('Error handled silently:', formattedError);
    }

    // You can send to error tracking service here
    // Example: sendToErrorTracking(formattedError);

    return formattedError;
}

/**
 * Main error handler that formats and displays errors
 */
export function handleError(
    error: unknown,
    options?: {
        title?: string;
        showNotification?: boolean;
        autoClose?: number | false;
    }
): ErrorResponse {
    const formattedError = formatError(error);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
        console.error('Error:', formattedError);
    }

    // Show notification if enabled (default: true)
    if (options?.showNotification !== false) {
        showErrorNotification(error, {
            title: options?.title,
            autoClose: options?.autoClose,
        });
    }

    // You can send to error tracking service here
    // Example: sendToErrorTracking(formattedError);

    return formattedError;
}

/**
 * Creates a user-friendly error message for specific error types
 */
export function getUserFriendlyMessage(error: ErrorResponse): string {
    // In production mode, show generic messages for most errors
    if (!shouldShowDetailedErrors()) {
        switch (error.type) {
            case ErrorType.NETWORK:
                return 'Unable to connect to the server. Please check your internet connection.';
            case ErrorType.AUTHENTICATION:
                return 'Your session has expired. Please log in again.';
            case ErrorType.AUTHORIZATION:
                return 'You do not have permission to perform this action.';
            default:
                return 'Something went wrong. Please try again later.';
        }
    }

    // Development mode - show detailed messages
    switch (error.type) {
        case ErrorType.NETWORK:
            return 'Unable to connect to the server. Please check your internet connection and try again.';
        case ErrorType.AUTHENTICATION:
            return 'Your session has expired. Please log in again.';
        case ErrorType.AUTHORIZATION:
            return 'You do not have permission to perform this action.';
        case ErrorType.NOT_FOUND:
            return 'The requested resource was not found.';
        case ErrorType.VALIDATION:
            return error.message || 'Please check your input and try again.';
        case ErrorType.SERVER:
            return 'An error occurred on our server. Our team has been notified and is working on a fix.';
        default:
            return error.message || 'An unexpected error occurred. Please try again later.';
    }
}

/**
 * Utility to retry a failed operation
 */
export async function retryOperation<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
): Promise<T> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;

            if (attempt < maxRetries) {
                // Wait before retrying
                await new Promise(resolve => setTimeout(resolve, delay * attempt));
            }
        }
    }

    throw lastError;
}

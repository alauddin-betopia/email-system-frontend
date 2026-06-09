import { AxiosError } from 'axios';

/**
 * Custom error types for the application
 */
export enum ErrorType {
    NETWORK = 'NETWORK',
    VALIDATION = 'VALIDATION',
    AUTHENTICATION = 'AUTHENTICATION',
    AUTHORIZATION = 'AUTHORIZATION',
    NOT_FOUND = 'NOT_FOUND',
    SERVER = 'SERVER',
    UNKNOWN = 'UNKNOWN',
}

/**
 * Error severity levels
 */
export enum ErrorSeverity {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    CRITICAL = 'CRITICAL',
}

/**
 * Standardized error response structure
 */
export interface ErrorResponse {
    message: string;
    type: ErrorType;
    severity: ErrorSeverity;
    statusCode?: number;
    errors?: Record<string, string[]>;
    timestamp: string;
    path?: string;
    details?: unknown;
}

/**
 * API error response structure
 */
export interface ApiErrorResponse {
    message?: string;
    error?: string;
    errors?: Record<string, string[]> | string[];
    statusCode?: number;
    status?: number;
}

/**
 * Extended Axios error with custom properties
 */
export type AppError = AxiosError<ApiErrorResponse> & {
    customMessage?: string;
};

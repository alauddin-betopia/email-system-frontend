'use client';

import React, { Component, ReactNode } from 'react';
import { Button, Title, Text, Stack } from '@mantine/core';
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: React.ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
    }

    static getDerivedStateFromError(error: Error): Partial<State> {
        return {
            hasError: true,
            error,
        };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);

        this.setState({
            errorInfo,
        });

        // Call custom error handler if provided
        if (this.props.onError) {
            this.props.onError(error, errorInfo);
        }

        // You can also log to an error reporting service here
        // Example: logErrorToService(error, errorInfo);
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });
    };

    render() {
        if (this.state.hasError) {
            // Use custom fallback if provided
            if (this.props.fallback) {
                return this.props.fallback;
            }

            // Default error UI
            return (
                <div className="min-h-[400px] w-full flex items-center justify-center p-4 sm:p-6 md:p-8">
                    <div className="max-w-2xl w-full">
                        <div className="bg-white rounded-2xl shadow-2xl border-2 border-red-100 p-6 sm:p-8 md:p-10">
                            {/* Icon */}
                            <div className="flex justify-center mb-6">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-pulse" />
                                    <div className="relative bg-red-50 rounded-full p-4 sm:p-5">
                                        <IconAlertTriangle
                                            size={48}
                                            className="text-red-600 w-10 h-10 sm:w-12 sm:h-12"
                                            strokeWidth={1.5}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="text-center">
                                <Title
                                    order={2}
                                    className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent"
                                >
                                    Something Went Wrong
                                </Title>

                                <Stack gap="md">
                                    <Text
                                        size="sm"
                                        className="text-gray-700 text-sm sm:text-base leading-relaxed"
                                    >
                                        We encountered an unexpected error while rendering this component.
                                        Please try refreshing the page or contact support if the problem persists.
                                    </Text>

                                    {process.env.NODE_ENV === 'development' && this.state.error && (
                                        <div className="mt-4 p-3 sm:p-4 bg-red-50 border-2 border-red-200 rounded-lg text-left">
                                            <Text size="xs" className="font-mono text-red-800 break-words text-xs sm:text-sm">
                                                <strong className="block mb-2">Error Message:</strong>
                                                {this.state.error.message}
                                            </Text>
                                            {this.state.errorInfo && (
                                                <Text size="xs" className="font-mono text-red-700 mt-3 text-xs overflow-auto max-h-40">
                                                    <strong className="block mb-2">Component Stack:</strong>
                                                    <pre className="whitespace-pre-wrap">
                                                        {this.state.errorInfo.componentStack}
                                                    </pre>
                                                </Text>
                                            )}
                                        </div>
                                    )}
                                </Stack>

                                {/* Action button */}
                                <div className="mt-6 sm:mt-8 flex justify-center">
                                    <Button
                                        size="md"
                                        leftSection={<IconRefresh size={18} />}
                                        onClick={this.handleReset}
                                        className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 border-0 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                                    >
                                        <span className="font-semibold text-sm sm:text-base">Try Again</span>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;

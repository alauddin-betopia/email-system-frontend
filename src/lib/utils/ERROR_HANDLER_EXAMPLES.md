# Error Handler Usage Examples

This document demonstrates how to use the error handling system in your components.

## Table of Contents

1. [Basic Error Handling with Notifications](#1-basic-error-handling-with-notifications)
2. [Custom Error Notification Title](#2-custom-error-notification-title)
3. [Silent Error Handling (No Notification)](#3-silent-error-handling-no-notification)
4. [Using Error Display Component](#4-using-error-display-component)
5. [Using Error Boundary](#5-using-error-boundary)
6. [Custom Error Boundary Fallback](#6-custom-error-boundary-fallback)
7. [Using with React Query](#7-using-with-react-query)
8. [Retry Operation Utility](#8-retry-operation-utility)
9. [Handling Validation Errors](#9-handling-validation-errors)
10. [Showing Only Error Notification](#10-showing-only-error-notification)
11. [Different Error Display Variants](#11-different-error-display-variants)
12. [Error Types and Custom Messages](#12-error-types-and-custom-messages)

---

## 1. Basic Error Handling with Notifications

Shows a user-friendly notification automatically when an error occurs.

```tsx
import { handleError } from '@/lib/utils/error-handler';
import api from '@/lib/api';

async function fetchData() {
    try {
        const response = await api.get('/some-endpoint');
        return response.data;
    } catch (error) {
        // This will show a user-friendly notification automatically
        handleError(error);
    }
}
```

---

## 2. Custom Error Notification Title

Customize the notification title for specific operations.

```tsx
import { handleError } from '@/lib/utils/error-handler';
import api from '@/lib/api';

async function saveData(data: any) {
    try {
        await api.post('/save', data);
    } catch (error) {
        handleError(error, {
            title: 'Failed to save data',
        });
    }
}
```

---

## 3. Silent Error Handling (No Notification)

Log errors without showing notifications to the user.

```tsx
import { handleErrorSilently } from '@/lib/utils/error-handler';
import api from '@/lib/api';

async function fetchOptionalData() {
    try {
        const response = await api.get('/optional-data');
        return response.data;
    } catch (error) {
        // Log error but don't show notification
        const errorInfo = handleErrorSilently(error);
        console.log('Optional data failed to load:', errorInfo);
        return null; // Return fallback value
    }
}
```

---

## 4. Using Error Display Component

Display errors inline with your components.

```tsx
'use client';

import { useState } from 'react';
import { ErrorDisplay } from '@/components/ui/error-display';
import { ErrorResponse } from '@/types/error';
import { handleError } from '@/lib/utils/error-handler';
import api from '@/lib/api';

function MyComponent() {
    const [error, setError] = useState<ErrorResponse | null>(null);
    const [loading, setLoading] = useState(false);

    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/data');
            // Handle success...
        } catch (err) {
            const errorInfo = handleError(err, { showNotification: false });
            setError(errorInfo);
        } finally {
            setLoading(false);
        }
    };

    if (error) {
        return (
            <ErrorDisplay
                error={error}
                onRetry={loadData}
                variant="card" // or "inline" or "banner"
                showDetails={true}
            />
        );
    }

    // Rest of component...
    return <div>Content</div>;
}
```

---

## 5. Using Error Boundary

Wrap components to catch React rendering errors.

```tsx
import ErrorBoundary from '@/components/error-boundary';

function App() {
    return (
        <ErrorBoundary
            onError={(error, errorInfo) => {
                // Send to error tracking service
                console.error('Error caught by boundary:', error, errorInfo);
            }}
        >
            <MyComponent />
        </ErrorBoundary>
    );
}
```

---

## 6. Custom Error Boundary Fallback

Provide a custom UI when errors occur.

```tsx
import ErrorBoundary from '@/components/error-boundary';

function CustomErrorFallback() {
    return (
        <div className="p-4 bg-red-50 rounded-lg">
            <h2>Oops! Something went wrong</h2>
            <button onClick={() => window.location.reload()}>
                Reload Page
            </button>
        </div>
    );
}

function AppWithCustomFallback() {
    return (
        <ErrorBoundary fallback={<CustomErrorFallback />}>
            <MyComponent />
        </ErrorBoundary>
    );
}
```

---

## 7. Using with React Query

Integrate error handling with TanStack Query.

```tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { ErrorDisplay } from '@/components/ui/error-display';
import api from '@/lib/api';

function MyQueryComponent() {
    const { data, error, isLoading, refetch } = useQuery({
        queryKey: ['data'],
        queryFn: async () => {
            const response = await api.get('/data');
            return response.data;
        },
        retry: 3,
    });

    if (error) {
        return (
            <ErrorDisplay
                error={error}
                onRetry={() => refetch()}
                variant="card"
            />
        );
    }

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return <div>{JSON.stringify(data)}</div>;
}
```

---

## 8. Retry Operation Utility

Automatically retry failed operations with exponential backoff.

```tsx
import { retryOperation, handleError } from '@/lib/utils/error-handler';
import api from '@/lib/api';

async function fetchWithRetry() {
    try {
        const data = await retryOperation(
            async () => {
                const response = await api.get('/unreliable-endpoint');
                return response.data;
            },
            3,    // max retries
            1000  // initial delay in ms
        );
        return data;
    } catch (error) {
        handleError(error, {
            title: 'Failed after multiple attempts',
        });
    }
}
```

---

## 9. Handling Validation Errors

Display field-specific validation errors from the API.

```tsx
'use client';

import { useState } from 'react';
import { handleError } from '@/lib/utils/error-handler';
import { ErrorType } from '@/types/error';
import api from '@/lib/api';

function FormComponent() {
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

    const handleSubmit = async (formData: any) => {
        try {
            setValidationErrors({});
            await api.post('/submit', formData);
            // Success...
        } catch (error) {
            const errorInfo = handleError(error, { showNotification: false });

            // Check if it's a validation error
            if (errorInfo.type === ErrorType.VALIDATION && errorInfo.errors) {
                setValidationErrors(errorInfo.errors);
            } else {
                // Show notification for non-validation errors
                handleError(error);
            }
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <input type="email" name="email" />
                {validationErrors.email && (
                    <div className="text-red-600 text-sm">
                        {validationErrors.email[0]}
                    </div>
                )}
            </div>

            <div>
                <input type="password" name="password" />
                {validationErrors.password && (
                    <div className="text-red-600 text-sm">
                        {validationErrors.password[0]}
                    </div>
                )}
            </div>

            <button type="submit">Submit</button>
        </form>
    );
}
```

---

## 10. Showing Only Error Notification

Just show a notification without processing the error.

```tsx
import { showErrorNotification } from '@/lib/utils/error-handler';

function quickNotification() {
    try {
        // Some operation...
        throw new Error('Something went wrong');
    } catch (error) {
        // Just show notification, don't log or process error
        showErrorNotification(error, {
            title: 'Quick Error',
            autoClose: 3000, // Auto close after 3 seconds
        });
    }
}
```

---

## 11. Different Error Display Variants

Use different display styles for different contexts.

```tsx
'use client';

import { ErrorDisplay } from '@/components/ui/error-display';

function ErrorVariantsExample() {
    const error = new Error('Something went wrong');

    return (
        <div className="space-y-4">
            {/* Inline variant - compact alert */}
            <ErrorDisplay
                error={error}
                variant="inline"
                onRetry={() => console.log('Retry')}
            />

            {/* Banner variant - full-width banner */}
            <ErrorDisplay
                error={error}
                variant="banner"
                onRetry={() => console.log('Retry')}
            />

            {/* Card variant - detailed card (default) */}
            <ErrorDisplay
                error={error}
                variant="card"
                onRetry={() => console.log('Retry')}
                showDetails
            />
        </div>
    );
}
```

---

## 12. Error Types and Custom Messages

Get user-friendly messages for different error types.

```tsx
import { getUserFriendlyMessage, handleError } from '@/lib/utils/error-handler';
import api from '@/lib/api';

async function showFriendlyError() {
    try {
        await api.get('/endpoint');
    } catch (error) {
        const errorInfo = handleError(error, { showNotification: false });
        const friendlyMessage = getUserFriendlyMessage(errorInfo);

        // Use the friendly message in your custom UI
        alert(friendlyMessage);
    }
}
```

---

## Advanced: Multiple Error Boundaries

Isolate errors to specific sections of your app.

```tsx
import ErrorBoundary from '@/components/error-boundary';

function Dashboard() {
    return (
        <div>
            <ErrorBoundary>
                <Header />
            </ErrorBoundary>

            <ErrorBoundary>
                <MainContent />
            </ErrorBoundary>

            <ErrorBoundary>
                <Sidebar />
            </ErrorBoundary>
        </div>
    );
}
```

---

## Advanced: Silent Errors with Fallback Data

Load optional data without bothering the user if it fails.

```tsx
'use client';

import { useEffect, useState } from 'react';
import { handleErrorSilently } from '@/lib/utils/error-handler';
import api from '@/lib/api';

function OptionalWidget() {
    const [data, setData] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const res = await api.get('/optional-data');
                setData(res.data);
            } catch (error) {
                handleErrorSilently(error);
                setData(getDefaultData()); // Fallback to default data
            }
        }
        load();
    }, []);

    return <div>{/* Render with data or default */}</div>;
}

function getDefaultData() {
    return { message: 'Default data' };
}
```

---

## Advanced: Format and Use Error Info

Process error information for custom handling.

```tsx
import { formatError } from '@/lib/utils/error-handler';
import { ErrorType, ErrorSeverity } from '@/types/error';
import api from '@/lib/api';

async function customErrorHandling() {
    try {
        await api.post('/data', { foo: 'bar' });
    } catch (error) {
        const errorInfo = formatError(error);

        // Custom handling based on error type
        if (errorInfo.type === ErrorType.NETWORK) {
            // Show offline banner
            showOfflineBanner();
        } else if (errorInfo.type === ErrorType.VALIDATION) {
            // Highlight form fields
            highlightInvalidFields(errorInfo.errors);
        } else if (errorInfo.severity === ErrorSeverity.CRITICAL) {
            // Send to monitoring service
            sendToMonitoring(errorInfo);
        }

        console.log('Error details:', errorInfo);
    }
}

function showOfflineBanner() {
    console.log('You are offline');
}

function highlightInvalidFields(errors: any) {
    console.log('Invalid fields:', errors);
}

function sendToMonitoring(errorInfo: any) {
    console.log('Sending to monitoring:', errorInfo);
}
```

---

## Best Practices Summary

1. **Always provide retry functionality** for user-facing errors
2. **Use silent error handling** for optional/background operations
3. **Display validation errors inline** with form fields
4. **Use error boundaries** to isolate component failures
5. **Choose appropriate variants**: card for main content, inline for forms, banner for page-level
6. **Log all errors** to monitoring services in production
7. **Show detailed errors** only in development mode

---

## Quick Reference

| Function | Purpose | Shows Notification |
|----------|---------|-------------------|
| `handleError()` | Full error handling | Yes (default) |
| `handleErrorSilently()` | Log only | No |
| `showErrorNotification()` | Notification only | Yes |
| `formatError()` | Format to ErrorResponse | No |
| `getUserFriendlyMessage()` | Get friendly message | No |
| `retryOperation()` | Retry with backoff | No |

| Component | Use Case |
|-----------|----------|
| `<ErrorDisplay variant="card" />` | Main content errors |
| `<ErrorDisplay variant="inline" />` | Form/compact errors |
| `<ErrorDisplay variant="banner" />` | Page-level errors |
| `<ErrorBoundary />` | React component errors |
| `app/error.tsx` | Next.js page errors (auto) |

# Error Handling System

A comprehensive, modern error handling system for the application with beautiful, responsive UI components.

## 📁 File Structure

```
src/
├── app/
│   └── error.tsx                          # Global error page (Next.js 15 App Router)
├── components/
│   ├── error-boundary.tsx                 # React Error Boundary component
│   └── ui/
│       └── error-display.tsx              # Reusable error display component
├── lib/
│   ├── api/
│   │   └── index.ts                       # Enhanced API client with error handling
│   └── utils/
│       ├── error-handler.ts               # Error handling utilities
│       └── error-handler.example.tsx      # Usage examples
└── types/
    └── error.ts                           # Error types and interfaces
```

## 🚀 Features

- **Automatic Error Classification**: Categorizes errors into types (Network, Validation, Authentication, etc.)
- **Severity Levels**: Assigns severity (Low, Medium, High, Critical) to errors
- **Beautiful UI Components**: Modern, responsive error displays with animations
- **Multiple Display Variants**: Card, inline, and banner variants for different use cases
- **Notification System**: Integrated with Mantine notifications
- **Development Mode Details**: Shows detailed error information in development
- **API Integration**: Enhanced Axios interceptors with automatic error handling
- **Retry Functionality**: Built-in retry logic for failed operations
- **Type Safety**: Full TypeScript support with proper typing

## 📦 Components

### 1. Global Error Page (`app/error.tsx`)

Catches unhandled errors in your Next.js app router pages.

**Features:**

- Animated background with mouse-following orbs
- Responsive design for all screen sizes
- Try Again and Go Home buttons
- Shows error details in development mode
- Automatic error logging

**Usage:** Automatically used by Next.js when errors occur in your app.

### 2. Error Boundary (`components/error-boundary.tsx`)

React Error Boundary for catching errors in component trees.

**Features:**

- Catches errors in child components
- Custom fallback UI support
- Error callback for logging
- Reset functionality

**Usage:**
```tsx
import ErrorBoundary from '@/components/error-boundary';

function App() {
    return (
        <ErrorBoundary
            onError={(error, errorInfo) => {
                // Log to error tracking service
                console.error(error, errorInfo);
            }}}
        >
            <YourComponent />
        </ErrorBoundary>
    );
}
```

### 3. Error Display (`components/ui/error-display.tsx`)

Reusable component for displaying errors in your UI.

**Props:**

- `error`: ErrorResponse | Error | string - The error to display
- `onRetry?`: () => void - Optional retry callback
- `showDetails?`: boolean - Show technical details (dev mode only)
- `variant?`: 'inline' | 'card' | 'banner' - Display style

**Variants:**

**Card** (default) - Detailed error card:
```tsx
<ErrorDisplay
    error={error}
    onRetry={handleRetry}
    variant="card"
    showDetails={true}
/>
```

**Inline** - Compact alert:
```tsx
<ErrorDisplay
    error={error}
    variant="inline"
    onRetry={handleRetry}
/>
```

**Banner** - Full-width banner:
```tsx
<ErrorDisplay
    error={error}
    variant="banner"
    onRetry={handleRetry}
/>
```

## 🛠️ Utilities

### Error Handler Functions

#### `handleError(error, options?)`

Main error handler that formats, logs, and displays errors.

```tsx
import { handleError } from '@/lib/utils/error-handler';

try {
    await api.post('/data', formData);
} catch (error) {
    handleError(error, {
        title: 'Failed to save data',
        showNotification: true, // default
        autoClose: 5000, // ms
    });
}
```

#### `handleErrorSilently(error)`

Logs error without showing notification.

```tsx
import { handleErrorSilently } from '@/lib/utils/error-handler';

try {
    const data = await api.get('/optional');
    return data;
} catch (error) {
    handleErrorSilently(error);
    return null; // fallback
}
```

#### `showErrorNotification(error, options?)`

Shows only the error notification.

```tsx
import { showErrorNotification } from '@/lib/utils/error-handler';

showErrorNotification(error, {
    title: 'Custom Title',
    autoClose: 3000,
});
```

#### `formatError(error)`

Formats any error into standardized ErrorResponse.

```tsx
import { formatError } from '@/lib/utils/error-handler';

const errorInfo = formatError(error);
console.log(errorInfo.type, errorInfo.severity);
```

#### `getUserFriendlyMessage(error)`

Gets user-friendly message for error type.

```tsx
import { getUserFriendlyMessage } from '@/lib/utils/error-handler';

const message = getUserFriendlyMessage(errorResponse);
alert(message);
```

#### `retryOperation(operation, maxRetries?, delay?)`

Retries failed operations with exponential backoff.

```tsx
import { retryOperation } from '@/lib/utils/error-handler';

const data = await retryOperation(
    async () => await api.get('/unstable'),
    3,    // max retries
    1000  // initial delay (ms)
);
```

## 🎨 Error Types

```typescript
enum ErrorType {
    NETWORK        // Connection issues
    VALIDATION     // Form validation errors
    AUTHENTICATION // 401 - Login required
    AUTHORIZATION  // 403 - No permission
    NOT_FOUND      // 404 - Resource not found
    SERVER         // 500+ - Server errors
    UNKNOWN        // Unclassified errors
}
```

## 📊 Severity Levels

```typescript
enum ErrorSeverity {
    LOW      // Yellow - Informational
    MEDIUM   // Orange - Warning
    HIGH     // Red - Error
    CRITICAL // Red - Critical failure
}
```

## 🔄 API Integration

The enhanced API client (`lib/api/index.ts`) automatically:

- Adds authentication tokens to requests
- Handles 401 errors (logout and redirect)
- Handles 403 errors (redirect to unauthorized)
- Formats network errors
- Logs errors silently
- Sets 30-second timeout

**Usage:**
```tsx
import api from '@/lib/api';

// The API client handles errors automatically
const response = await api.get('/endpoint');
```

## 💡 Common Patterns

### Pattern 1: Form with Validation Errors

```tsx
function MyForm() {
    const [errors, setErrors] = useState<Record<string, string[]>>({});

    const handleSubmit = async (data: any) => {
        try {
            await api.post('/submit', data);
        } catch (error) {
            const errorInfo = handleError(error, { showNotification: false });
            if (errorInfo.type === ErrorType.VALIDATION && errorInfo.errors) {
                setErrors(errorInfo.errors);
            }
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            {errors.email && <div className="error">{errors.email[0]}</div>}
        </form>
    );
}
```

### Pattern 2: React Query with Error Display

```tsx
function DataComponent() {
    const { data, error, isLoading, refetch } = useQuery({
        queryKey: ['data'],
        queryFn: async () => {
            const res = await api.get('/data');
            return res.data;
        },
    });

    if (error) {
        return <ErrorDisplay error={error} onRetry={() => refetch()} />;
    }

    // ... render data
}
```

### Pattern 3: Error Boundary with Sections

```tsx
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

### Pattern 4: Silent Errors with Fallback

```tsx
function OptionalWidget() {
    const [data, setData] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const res = await api.get('/optional-data');
                setData(res.data);
            } catch (error) {
                handleErrorSilently(error);
                setData(getDefaultData());
            }
        }
        load();
    }, []);

    // ... render with data or default
}
```

## 🎯 Best Practices

1. **Use Error Boundaries**: Wrap major sections of your app in error boundaries
2. **Choose Appropriate Variant**: Use card for main content, inline for forms, banner for page-level errors
3. **Provide Retry Logic**: Always provide a way for users to retry failed operations
4. **Silent Errors for Optional Data**: Don't show notifications for non-critical failures
5. **Validation Errors**: Display validation errors inline with form fields
6. **Log All Errors**: Use error tracking service in production
7. **Development Mode**: Enable detailed error information during development

## 🔧 Customization

### Custom Error Icons

Edit `getErrorIcon()` in `error-display.tsx`:

```tsx
function getErrorIcon(type: ErrorType) {
    switch (type) {
        case ErrorType.CUSTOM:
            return IconCustom;
        // ... other cases
    }
}
```

### Custom Colors

Edit color functions in `error-display.tsx`:

```tsx
function getErrorColor(severity: ErrorSeverity): string {
    // Add custom color mappings
}
```

### Custom Notification Styles

The notifications use Mantine's notification system. Customize in your Mantine theme configuration.

## 🐛 Debugging

Enable detailed error logging in development:

```tsx
// In error-handler.ts, errors are automatically logged in development
if (process.env.NODE_ENV === 'development') {
    console.error('Error:', formattedError);
}
```

## 📱 Responsive Design

All error components are fully responsive:

- **Mobile**: Stacked layout, larger touch targets
- **Tablet**: Optimized spacing and sizing
- **Desktop**: Full layout with hover effects

## 🌐 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## 📄 License

Part of the Betopia Limited Mail Campaign application.

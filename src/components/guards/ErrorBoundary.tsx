"use client";

import { Component, ReactNode } from "react";
import { Alert, Button, Center, Stack, Text } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: undefined });
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;

            return (
                <Center mih={400}>
                    <Stack align="center" gap="md">
                        <Alert
                            color="red"
                            title="Something went wrong"
                            icon={<IconAlertCircle size={20} />}
                        >
                            <Text size="sm" c="dimmed">
                                {this.state.error?.message || "An unexpected error occurred."}
                            </Text>
                        </Alert>
                        <Button variant="light" color="gray" onClick={this.handleRetry}>
                            Try Again
                        </Button>
                    </Stack>
                </Center>
            );
        }

        return this.props.children;
    }
}

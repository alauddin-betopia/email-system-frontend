'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Title, Text, Stack } from '@mantine/core';
import { IconHome, IconRefresh, IconAlertTriangle } from '@tabler/icons-react';

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        setMounted(true);
        // Log error to error reporting service
        console.error('Application error:', error);
    }, [error]);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20,
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const errorMode = process.env.NEXT_PUBLIC_ERROR_MODE || 'production';
    const isDevelopment = errorMode === 'development';

    return (
        <div className="relative min-h-[100dvh] h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Floating orbs */}
                <div
                    className="absolute top-1/4 left-1/4 w-64 h-64 bg-red-400/20 rounded-full blur-3xl animate-pulse"
                    style={{
                        transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
                        transition: 'transform 0.3s ease-out',
                    }}
                />
                <div
                    className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-400/20 rounded-full blur-3xl animate-pulse"
                    style={{
                        transform: `translate(${-mousePosition.x}px, ${-mousePosition.y}px)`,
                        transition: 'transform 0.3s ease-out',
                        animationDelay: '1s',
                    }}
                />
                <div
                    className="absolute top-1/2 left-1/2 w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl animate-pulse"
                    style={{
                        transform: `translate(${mousePosition.y}px, ${mousePosition.x}px)`,
                        transition: 'transform 0.3s ease-out',
                        animationDelay: '2s',
                    }}
                />

                {/* Grid pattern */}
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `
                            linear-gradient(to right, #000 1px, transparent 1px),
                            linear-gradient(to bottom, #000 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px',
                    }}
                />
            </div>

            {/* Main content */}
            <div className="relative z-10 w-full h-full flex items-center justify-center overflow-y-auto">
                <div
                    className={`flex flex-col items-center justify-center w-full px-4 sm:px-6 md:px-8 py-6 sm:py-8 transition-all duration-1000 ${
                        mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                    }`}
                >
                    {/* Alert icon with animation */}
                    <div className="mb-4 sm:mb-6 animate-bounce-slow">
                        <div className="relative">
                            <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-pulse" />
                            <div className="relative bg-white rounded-full p-4 sm:p-6 shadow-2xl border-4 border-red-100">
                                <IconAlertTriangle
                                    size={64}
                                    className="text-red-600 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20"
                                    strokeWidth={1.5}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Text content */}
                    <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-6 md:mb-8 px-4">
                        <Title
                            order={1}
                            className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent"
                        >
                            Something Went Wrong
                        </Title>

                        <Stack gap="md" className="mt-4 sm:mt-6">
                            <Text
                                size="sm"
                                className="text-gray-700 text-sm sm:text-base md:text-lg leading-relaxed"
                            >
                                We encountered an unexpected error. Don&#39;t worry, our team has been notified and we&#39;re working on it.
                            </Text>

                            {isDevelopment && error.message && (
                                <div className="mt-4 p-3 sm:p-4 bg-red-50 border-2 border-red-200 rounded-lg text-left">
                                    <Text size="xs" className="font-mono text-red-800 break-words text-xs sm:text-sm">
                                        <strong className="block mb-2">Error Details:</strong>
                                        {error.message}
                                    </Text>
                                    {error.digest && (
                                        <Text size="xs" className="font-mono text-red-600 mt-2 text-xs">
                                            Digest: {error.digest}
                                        </Text>
                                    )}
                                </div>
                            )}
                        </Stack>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 items-center justify-center w-full max-w-md px-4">
                        <Button
                            size="md"
                            leftSection={<IconRefresh size={18} />}
                            onClick={reset}
                            className="group relative overflow-hidden bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 border-0 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-red-500/50 w-full sm:w-auto"
                            styles={{
                                root: {
                                    height: '44px',
                                }
                            }}
                        >
                            <span className="relative z-10 font-semibold text-sm sm:text-base">Try Again</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </Button>

                        <Button
                            size="md"
                            variant="outline"
                            leftSection={<IconHome size={18} />}
                            onClick={() => router.push('/')}
                            className="group border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-300 hover:scale-105 hover:shadow-xl w-full sm:w-auto"
                            styles={{
                                root: {
                                    height: '44px',
                                }
                            }}
                        >
                            <span className="font-semibold text-sm sm:text-base">Go Home</span>
                        </Button>
                    </div>

                    {/* Decorative elements */}
                    <div className="mt-6 sm:mt-8 md:mt-10 flex gap-2 opacity-30">
                        {[...Array(5)].map((_, i) => (
                            <div
                                key={i}
                                className="w-2 h-2 rounded-full bg-red-600 animate-pulse"
                                style={{
                                    animationDelay: `${i * 0.2}s`,
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes bounce-slow {
                    0%, 100% {
                        transform: translateY(0) rotate(0deg);
                    }
                    25% {
                        transform: translateY(-10px) rotate(-5deg);
                    }
                    75% {
                        transform: translateY(-10px) rotate(5deg);
                    }
                }

                .animate-bounce-slow {
                    animation: bounce-slow 3s ease-in-out infinite;
                }
            `}</style>
        </div>
    );
}

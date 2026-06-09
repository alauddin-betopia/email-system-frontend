'use client';

import { useRouter } from 'next/navigation';
import { Button, Title } from '@mantine/core';
import { IconHome, IconArrowLeft, IconMoodSad } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

export default function NotFound() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        setMounted(true);
    }, []);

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

    return (
        <div className="relative min-h-[100dvh] h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Floating orbs */}
                <div
                    className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl animate-pulse"
                    style={{
                        transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
                        transition: 'transform 0.3s ease-out',
                    }}
                />
                <div
                    className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000"
                    style={{
                        transform: `translate(${-mousePosition.x}px, ${-mousePosition.y}px)`,
                        transition: 'transform 0.3s ease-out',
                        animationDelay: '1s',
                    }}
                />
                <div
                    className="absolute top-1/2 left-1/2 w-72 h-72 bg-indigo-400/20 rounded-full blur-3xl animate-pulse delay-2000"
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
                    {/* 404 Number with glitch effect */}
                    <div className="relative mb-2 sm:mb-3 md:mb-4">
                        <div
                            className="text-[5rem] xs:text-[7rem] sm:text-[9rem] md:text-[12rem] lg:text-[16rem] font-black leading-none select-none"
                            style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                                textShadow: '0 0 80px rgba(102, 126, 234, 0.3)',
                            }}
                        >
                            404
                        </div>

                        {/* Glitch layers */}
                        <div
                            className="absolute inset-0 text-[5rem] xs:text-[7rem] sm:text-[9rem] md:text-[12rem] lg:text-[16rem] font-black leading-none select-none opacity-70 mix-blend-multiply animate-glitch-1"
                            style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                            }}
                        >
                            404
                        </div>
                    </div>

                    {/* Icon */}
                    <div className="mb-2 sm:mb-3 animate-bounce-slow">
                        <div className="relative">
                            <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full animate-pulse" />
                            <IconMoodSad
                                size={48}
                                className="relative text-indigo-600 w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14"
                                strokeWidth={1.5}
                            />
                        </div>
                    </div>

                    {/* Text content */}
                    <div className="text-center max-w-2xl mx-auto mb-3 sm:mb-4 md:mb-6 px-4">
                        <Title
                            order={1}
                            className="text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2 bg-gradient-to-r from-gray-900 via-indigo-900 to-purple-900 bg-clip-text text-transparent"
                        >
                            Page Not Found
                        </Title>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 items-center justify-center w-full max-w-md px-4">
                        <Button
                            size="md"
                            leftSection={<IconHome size={18} />}
                            onClick={() => router.push('/')}
                            className="group relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 border-0 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/50 w-full sm:w-auto"
                            styles={{
                                root: {
                                    height: '40px',
                                }
                            }}
                        >
                            <span className="relative z-10 font-semibold text-sm sm:text-base">Go Home</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </Button>

                        <Button
                            size="md"
                            variant="outline"
                            leftSection={<IconArrowLeft size={18} />}
                            onClick={() => router.back()}
                            className="group border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all duration-300 hover:scale-105 hover:shadow-xl w-full sm:w-auto"
                            styles={{
                                root: {
                                    height: '40px',
                                }
                            }}
                        >
                            <span className="font-semibold text-sm sm:text-base">Go Back</span>
                        </Button>
                    </div>

                    {/* Decorative elements */}
                    <div className="mt-4 sm:mt-6 md:mt-8 flex gap-2 opacity-30">
                        {[...Array(5)].map((_, i) => (
                            <div
                                key={i}
                                className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"
                                style={{
                                    animationDelay: `${i * 0.2}s`,
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes glitch-1 {
                    0%, 100% {
                        transform: translate(0);
                    }
                    20% {
                        transform: translate(-2px, 2px);
                    }
                    40% {
                        transform: translate(-2px, -2px);
                    }
                    60% {
                        transform: translate(2px, 2px);
                    }
                    80% {
                        transform: translate(2px, -2px);
                    }
                }

                @keyframes bounce-slow {
                    0%, 100% {
                        transform: translateY(0);
                    }
                    50% {
                        transform: translateY(-10px);
                    }
                }

                .animate-glitch-1 {
                    animation: glitch-1 3s infinite;
                }

                .animate-bounce-slow {
                    animation: bounce-slow 3s ease-in-out infinite;
                }

                .delay-1000 {
                    animation-delay: 1s;
                }

                .delay-2000 {
                    animation-delay: 2s;
                }
            `}</style>
        </div>
    );
}

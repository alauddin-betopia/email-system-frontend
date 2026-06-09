
"use client";
import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";
import { 
    Button, 
    Image, 
    PasswordInput, 
    TextInput, 
    Stack, 
    Box,
    Text,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";

export default function LoginPage() {
    const form = useForm({
        initialValues: {
            email: "",
            password: "",
            remember: false,
        },
        validate: {
            email: (value) =>
                /^\S+@\S+$/.test(value) ? null : "Invalid email",
            password: (value) =>
                value.length < 6
                    ? "Password should be at least 6 characters long"
                    : null,
        },
    });

    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuthStore();

    const handleLogin = async ({ email, password }: typeof form.values) => {
        try {
            setIsLoading(true);
            await login(email, password);
        } finally {
            setIsLoading(false);
        }
    };

    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    return (
        <div className={`relative flex min-h-screen w-full ${isDark ? "bg-[#25293C]" : "bg-[#F8F7FA]"}`}>
            
            {/* TOP LEFT LOGO */}
            <Box className="absolute top-6 left-6 z-50 flex items-center gap-2">
                <Image
                    src="/images/email_logo.png"
                    alt="count trust"
                    h={50}
                    w="auto"
                    fit="contain"
                />
                <span className="font-semibold text-lg">Betopia Mail</span>
            </Box>


            {/* LEFT SIDE: ILLUSTRATION (Hidden on mobile/tablet) */}
            <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden">
                <div className="relative z-10 w-full h-full flex items-center justify-center">
                <Image
                    src="/images/mail-campaign banner1.jpg"
                    alt="Login Illustration"
                    className="w-full h-full object-cover" 
                    fit="cover"
                />
            </div>
            </div>

            {/* RIGHT SIDE: LOGIN FORM */}
            <div className={`w-full lg:w-[450px] border-l border-gray-100 flex items-center justify-center p-8 sm:p-12 ${isDark ? "bg-[#2F3349]" : "bg-white"}`}>
                <div className="w-full max-w-[400px]">
                    
                    {/* Header Text */}
                    <Stack gap={4} mb={30}>
                        <Text 
                                size="2.2rem" 
                                fw={800} 
                                lh={1.2}
                                className={isDark ? "text-white" : "text-[#444050]"}
                                style={{ letterSpacing: '-0.5px' }}
                            >
                                Welcome to <span style={{ 
                                    background: 'linear-gradient(90deg, #F79549 0%, #F57C1F 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}>Betopia Mail</span>
                            </Text>
                    </Stack>

                    <form onSubmit={form.onSubmit(handleLogin)}>
                        <Stack gap="md">
                            <TextInput
                                withAsterisk
                                label="Email"
                                placeholder="example@gmail.com"
                                size="md"
                                radius="md"
                                {...form.getInputProps("email")}
                                styles={{
                                    input: {
                                        backgroundColor: isDark ? "transparent" : "white",
                                    }
                                }}
                            />

                            <Box>
                                <PasswordInput
                                    withAsterisk
                                    label="Password"
                                    placeholder="············"
                                    size="md"
                                    radius="md"
                                    {...form.getInputProps("password")}
                                    styles={{
                                        input: {
                                            backgroundColor: isDark ? "transparent" : "white",
                                        }
                                    }}
                                />
                            </Box>

                            <Button
                                loading={isLoading}
                                disabled={isLoading}
                                type="submit"
                                className="w-full mt-2"
                                size="md"
                                radius="md"
                                styles={{
                                    root: { 
                                        height: "48px",
                                        backgroundColor: "#5F61E6", 
                                        border: 0,
                                        transition: "filter 0.2s ease",
                                        color: "white",
                                        "&:hover": {
                                            filter: "brightness(1.1)",
                                            backgroundColor: "#5F61E6", 
                                        },
                                    }
                                }}    
                            >
                                Login
                            </Button>
                        </Stack>
                    </form>
                </div>
            </div>
        </div>
    );
}
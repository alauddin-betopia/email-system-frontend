"use client";

import { useAuthStore } from "@/store/auth-store";
import {
    Button,
    Center,
    Group,
    PinInput,
    Stack,
    Text,
    Title,
} from "@mantine/core";
import { useRouter } from "next/navigation";

import { useEffect, useState } from "react";

export default function OtpVerification() {
    const [otp, setOtp] = useState("");
    const [timeLeft, setTimeLeft] = useState(60);
    const [resending, setResending] = useState(false);
    const [verifying, setVerifying] = useState(false);

    const { verifyOtp } = useAuthStore();
    const router = useRouter();

    // countdown timer
    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft]);

    const handleResend = async () => {
        setResending(true);
        // simulate API call
        

        setResending(false);
        setTimeLeft(60);
    };

    const handleVerify = async (e: { preventDefault: () => void }) => {
        e.preventDefault();
        try {
            if (otp.length < 6) return;
            setVerifying(true);
            // simulate API call
            await verifyOtp({ otp });
            setVerifying(false);
            router.push("/dashboard");
        } catch (error) {
            console.log(error, "ERROR");
        } finally {
            setVerifying(false);
        }
    };

    useEffect(() => {
        setTimeLeft(Number(localStorage.getItem("timeLeft")) ?? 0);
        return () => {
            localStorage.setItem("timeLeft", String(timeLeft));
        };
    }, []);

    return (
        <Center mih="100vh">
            <Stack
                className=" shadow p-10 py-20 rounded-2xl"
                align="center"
                gap="lg"
            >
                <Title order={3} ta="center">
                    Enter the 6-digit code
                </Title>

                <Text ta="center" c="dimmed" fz="sm">
                    We’ve sent an OTP to your registered phone / email.
                </Text>

                <PinInput
                    length={6}
                    size="lg"
                    radius="md"
                    value={otp}
                    onChange={setOtp}
                    oneTimeCode
                    type="number"
                />

                <Button
                    fullWidth
                    type="button"
                    size="md"
                    onClick={handleVerify}
                    loading={verifying}
                    disabled={otp.length !== 6}
                >
                    Verify OTP
                </Button>

                <Group justify="center">
                    {timeLeft > 0 ? (
                        <Text fz="sm" c="dimmed">
                            Resend code in {timeLeft}s
                        </Text>
                    ) : (
                        <Button
                            variant="subtle"
                            size="compact-sm"
                            onClick={handleResend}
                            loading={resending}
                        >
                            Resend Code
                        </Button>
                    )}
                </Group>
            </Stack>
        </Center>
    );
}

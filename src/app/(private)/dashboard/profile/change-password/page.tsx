"use client";

import { PasswordInput, Button, Paper, Title, Stack, Grid } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { useSingleUserUpdateMutation } from "@/lib/api/user.api";
import { useForm } from "@mantine/form";

export default function ChangePasswordPage() {
    const router = useRouter();
    const { user: authUser } = useAuthStore();
    const updateMutation = useSingleUserUpdateMutation();

    const form = useForm({
        initialValues: {
            password: "",
            confirmPassword: "",
        },
        validate: {
            password: (val) => (val.length < 8 ? "Password should include at least 8 characters" : null),
            confirmPassword: (val, values) => (val !== values.password ? "Passwords do not match" : null),
        },
    });

    const handlePasswordChange = (values: typeof form.values) => {
        if (!authUser?.id) return;
        updateMutation.mutate({
            id: authUser.id,
            data: { password: values.password },
        }, {
            onSuccess: () => form.reset()
        });
        router.push("/dashboard/mail-dashboard");
    };

    return (
        <Grid justify="center" mt="xl">
            <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
                <Paper withBorder p="xl" radius="md" shadow="sm">
                    <Title order={3} mb="lg">Change Password</Title>
                    <form onSubmit={form.onSubmit(handlePasswordChange)}>
                        <Stack gap="md">
                            <PasswordInput 
                                label="New Password" 
                                placeholder="******"
                                {...form.getInputProps("password")} 
                            />
                            <PasswordInput 
                                label="Confirm New Password" 
                                placeholder="******"
                                {...form.getInputProps("confirmPassword")} 
                            />
                            <Button 
                                type="submit" 
                                loading={updateMutation.isPending} 
                                color="indigo" 
                                fullWidth 
                                mt="md"
                            >
                                Update Password
                            </Button>
                        </Stack>
                    </form>
                </Paper>
            </Grid.Col>
        </Grid>
    );
}
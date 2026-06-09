"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TextInput, Button, Paper, Title, Stack, Grid, Center, Loader, Select } from "@mantine/core";
import { useAuthStore } from "@/store/auth-store";
import { useGetSingleUser, useSingleUserUpdateMutation } from "@/lib/api/user.api"; // Adjust path
import { useForm } from "@mantine/form";

export default function ProfilePage() {
    const router = useRouter();
    const { user: authUser } = useAuthStore();
    const { data: userData, isLoading } = useGetSingleUser(authUser?.id);
    const updateMutation = useSingleUserUpdateMutation();

    const form = useForm({
        initialValues: {
            name: "",
            email: "",
            phone: "",
            gender: "male",
        },
    });

    useEffect(() => {
        if (userData) {
            form.setValues({
                name: userData.name || "",
                email: userData.email || "",
                phone: userData.phone || "",
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                gender: (userData as any).gender || "male",
            });
        }
    }, [userData]);

    const handleUpdate = (values: typeof form.values) => {
        if (!authUser?.id) return;
        updateMutation.mutate({
            id: authUser.id,
            data: values,
        });
        router.push("/dashboard/mail-dashboard");
    };

    if (isLoading) return <Center h="60vh"><Loader color="indigo" /></Center>;

    return (
        <Grid justify="center" mt="xl">
            <Grid.Col span={{ base: 12, md: 8, lg: 6 }}>
                <Paper withBorder p="xl" radius="md" shadow="sm">
                    <Title order={3} mb="lg">Edit Profile Information</Title>
                    <form onSubmit={form.onSubmit(handleUpdate)}>
                        <Stack gap="md">
                            <TextInput label="Full Name" {...form.getInputProps("name")} />
                            <TextInput label="Email Address" {...form.getInputProps("email")} />
                            <TextInput label="Phone Number" {...form.getInputProps("phone")} />
                            <Select 
                                label="Gender" 
                                data={["male", "female", "other"]} 
                                {...form.getInputProps("gender")} 
                            />
                            <Button 
                                type="submit" 
                                loading={updateMutation.isPending} 
                                bg="#696CFF" 
                                fullWidth 
                                mt="md"
                            >
                                Save Changes
                            </Button>
                        </Stack>
                    </form>
                </Paper>
            </Grid.Col>
        </Grid>
    );
}
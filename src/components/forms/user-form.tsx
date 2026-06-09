"use client";
import { useForm } from "@mantine/form";
import { TextInput, PasswordInput, Select, Group, Button, Stack, Switch, Box, LoadingOverlay, Loader } from "@mantine/core";
import { useGetCompanyList } from "@/lib/api/company.api";
import { useGetRoleList } from "@/lib/api/role.api"; 
import { useUserCreateMutation, useUserUpdateMutation } from "@/lib/api/user.api";
import { useMemo } from "react";
import { User, UserCreate } from "@/types/user";

interface UserFormProps {
    data: User | null;
    action: "create" | "update" | null;
    onClose: () => void;
    isSuperAdmin: boolean;
    companyId?: string | number | null;
}

export default function UserForm({ data, action, onClose, isSuperAdmin, companyId }: UserFormProps) {
    const { data: companyRes, isLoading: loadingCompanies } = useGetCompanyList({ page: 1, per_page: 100 });
    const { data: roleRes, isLoading: loadingRoles } = useGetRoleList({ page: 1, per_page: 100 });

    const { mutate: createUser, isPending: isCreating } = useUserCreateMutation();
    const { mutate: updateUser, isPending: isUpdating } = useUserUpdateMutation();

    const focusStyles = { input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all" };

    const companyOptions = useMemo(() => {
        const list = Array.isArray(companyRes?.data) ? companyRes.data : [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return list.map((c: any) => ({ value: String(c.id), label: c.company_name }));
    }, [companyRes]);

    const roleOptions = useMemo(() => {
        const list = Array.isArray(roleRes?.data) ? roleRes.data : [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return list.map((r: any) => ({ value: String(r.id), label: r.name }));
    }, [roleRes]);

    const form = useForm({
        initialValues: {
            name: data?.name || "",
            email: data?.email || "",
            password: "",
            phone: data?.phone || "",
            gender: data?.gender || "male",
            status: data?.status ?? 1,
            company_id: data?.company_id?.toString() || companyId?.toString() || "",
            role_id: data?.roles?.[0]?.id?.toString() || "",
            mfa_status: data?.mfa_status ?? false, // Add this to track MFA in form
        },
        validate: {
            email: (val) => (/^\S+@\S+$/.test(val) ? null : "Invalid email"),
            company_id: (val) => (!val ? "Required" : null),
            role_id: (val) => (!val ? "Required" : null),
            password: (val) => {
                if (!val) return "Password is required";
                if (val.length < 8) return "Password must be at least 8 characters";
                if (val.length > 14) return "Password cannot exceed 14 characters";
                return null;
            },
        },
    });

    const handleSubmit = (values: typeof form.values) => {
        if (!action) return;

        // Construct the payload to match UserCreate type exactly
        const payload: UserCreate = {
            name: values.name,
            email: values.email,
            password: values.password,
            phone: values.phone,
            gender: values.gender,
            status: Number(values.status),
            company_id: Number(values.company_id),
            role_id: Number(values.role_id),
            mfa_status: values.mfa_status,
        };

        if (action === "create") {
            createUser(payload, { onSuccess: onClose });
        } else {
            const { password, ...updateData } = payload;
            // Only send password if it was typed
            const finalData = values.password ? payload : updateData;
            
            updateUser({ 
                id: data?.id as number, 
                data: finalData 
            }, { onSuccess: onClose });
        }
    };

    return (
        <Box pos="relative">
            <LoadingOverlay visible={isCreating || isUpdating} overlayProps={{ blur: 2 }} />
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack gap="md">
                    <Group grow>
                        <TextInput label="Name" placeholder="Enter Full Name" required {...form.getInputProps("name")} classNames={focusStyles} />
                        <TextInput label="Email" placeholder="Enter Email Address" required {...form.getInputProps("email")} classNames={focusStyles} />
                    </Group>

                    <Group grow>
                        {/* <TextInput
                            label="Phone"
                            placeholder="+8800000000000"
                            required
                            maxLength={14}
                            {...form.getInputProps("phone")}
                            classNames={focusStyles}
                        /> */}
                        <TextInput
                            label="Phone"
                            placeholder="+8800000000000"
                            required
                            maxLength={14}
                            minLength={11}
                            classNames={focusStyles}
                            {...form.getInputProps("phone")}
                            onChange={(e) => {
                                const val = e.currentTarget.value;
                                if (val === '' || /^[0-9+]+$/.test(val)) {
                                    form.setFieldValue("phone", val);
                                }
                            }}
                        />
                        <Select 
                            label="Gender" 
                            data={[{ value: "male", label: "Male" }, { value: "female", label: "Female" }]} 
                            classNames={focusStyles}
                            {...form.getInputProps("gender")} 
                        />
                    </Group>

                    <Group grow>
                        <Select
                            label="Company"
                            placeholder="Select Company"
                            data={companyOptions}
                            searchable
                            // disabled={!isSuperAdmin || loadingCompanies}
                            disabled={false}
                            required
                            rightSection={loadingCompanies ? <Loader size={16} /> : null}
                            classNames={focusStyles}
                            {...form.getInputProps("company_id")}
                        />
                        <Select
                            label="Role"
                            placeholder="Select Role"
                            data={roleOptions}
                            searchable
                            disabled={loadingRoles}
                            required
                            rightSection={loadingRoles ? <Loader size={16} /> : null}
                            classNames={focusStyles}
                            {...form.getInputProps("role_id")}
                        />
                    </Group>

                    <PasswordInput 
                        label={action === "create" ? "Password" : "New Password (optional)"} 
                        required={action === "create"}
                        maxLength={14}
                        classNames={focusStyles}
                        {...form.getInputProps("password")}
                        description="Between 8 and 14 characters" 
                    />

                    <Group justify="space-between">
                        <Switch
                            label="Account Active"
                            checked={form.values.status === 1}
                            onChange={(e) => form.setFieldValue("status", e.currentTarget.checked ? 1 : 0)}
                            color="#5F61E6"
                        />
                        {/* <Switch
                            label="MFA Enabled"
                            {...form.getInputProps("mfa_status", { type: 'checkbox' })}
                        /> */}
                    </Group>

                    <Group justify="flex-end" mt="xl">
                        <Button variant="outline" onClick={onClose} color="gray">Cancel</Button>
                        <Button bg="#5F61E6" type="submit">
                            {action === "create" ? "Create User" : "Save Changes"}
                        </Button>
                    </Group>
                </Stack>
            </form>
        </Box>
    );
}
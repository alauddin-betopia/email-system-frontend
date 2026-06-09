"use client";
import UserForm from "@/components/forms/user-form";
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useGetUserList, useUserDeleteMutation } from "@/lib/api/user.api";
import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";
import { User } from "@/types/user";
import { ActionIcon, Box, Button, Flex, Group, Modal, Paper, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useMemo, useState } from "react";
import { AiOutlineEdit, AiOutlinePlus, AiOutlineUser, AiOutlineDelete } from "react-icons/ai";

export default function UserManagementPage() {
    const { data: userListData, isLoading } = useGetUserList();
    const [action, setAction] = useState<null | "create" | "update">(null);
    const [selected, setSelected] = useState<User | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    const { user: currentUser } = useAuthStore();
    const isSuperAdmin = currentUser?.super_admin === true;

    const { mutate: deleteTrigger } = useUserDeleteMutation();

    const filteredUsers = useMemo(() => {
        const users = userListData?.data ?? [];
        if (!searchQuery.trim()) return users;

        const query = searchQuery.toLowerCase().trim();
        return users.filter((u) => 
            u.name?.toLowerCase().includes(query) ||
            u.email?.toLowerCase().includes(query) ||
            u.phone?.toLowerCase().includes(query) ||
            u.roles?.[0]?.name?.toLowerCase().includes(query)
        );
    }, [userListData, searchQuery]);

    const handleCloseModal = () => {
        setAction(null);
        setSelected(null);
    };

    // Delete Confirmation Logic
    const openDeleteModal = (data: User) =>
        modals.openConfirmModal({
            title: <Text fw={700}>Delete User</Text>,
            centered: true,
            children: (
                <Text size="sm">
                    Are you sure you want to delete <b>{data.name}</b>? This action cannot be undone.
                </Text>
            ),
            labels: { confirm: 'Delete User', cancel: 'Cancel' },
            confirmProps: { color: 'red', variant: 'filled' },
            onConfirm: () => deleteTrigger(data.id),
        });

    const tableColumns: TableColumn<User>[] = [
        { label: "Name", accessor: "name", width: "180px" },
        { label: "Email", accessor: "email", width: "220px" },
        { label: "Phone", accessor: "phone", width: "150px" },
        { label: "Company", accessor: "company_name", width: "150px" },
        { 
            label: "Role", 
            accessor: "roles", 
            render: (data) => (
                <Text size="sm" fw={500} c={isDark ? "blue.3" : "blue.7"}>
                    {data.roles?.[0]?.name || "No Role"}
                </Text>
            ) 
        },
        // {
        //     label: "MFA",
        //     accessor: "mfa_status",
        //     width: "80px",
        //     render: (data) => (
        //         <Switch
        //             checked={!!data.mfa_status}
        //             loading={isUpdating && selected?.id === data.id}
        //             onChange={(v) => {
        //                 const newStatus = v.currentTarget.checked;
        //                 modals.openConfirmModal({
        //                     title: "Security Update",
        //                     centered: true,
        //                     children: <Text size="sm">Update MFA status for <b>{data.name}</b>?</Text>,
        //                     labels: { confirm: "Confirm", cancel: "Cancel" },
        //                     onConfirm: async () => {
        //                         setSelected(data);
        //                         try {
        //                             await updateTrigger({
        //                                 id: data.id,
        //                                 data: {
        //                                     ...data,
        //                                     role_id: data.roles?.[0]?.id,
        //                                     company_id: data.company_id || currentUser?.company_id,
        //                                     mfa_status: newStatus
        //                                 }
        //                             });
        //                         } finally { setSelected(null); }
        //                     }
        //                 });
        //             }}
        //         />
        //     )
        // },
        {
            label: "Actions",
            accessor: "id",
            width: "120px",
            align: "center",
            render: (data) => (
                <Group gap="xs" justify="center" wrap="nowrap">
                    <ActionIcon 
                        variant="subtle" 
                        color="indigo"
                        onClick={() => {
                            setSelected(data);
                            setAction("update");
                        }}
                    >
                        <AiOutlineEdit size={18} />
                    </ActionIcon>
                    
                    <ActionIcon 
                        variant="subtle" 
                        color="red"
                        onClick={() => openDeleteModal(data)}
                        // Prevent users from deleting themselves
                        disabled={data.id === currentUser?.id}
                    >
                        <AiOutlineDelete size={18} />
                    </ActionIcon>
                </Group>
            )
        }
    ];

    return (
        <Paper
            shadow="xs"
            radius="lg"
            p="xl"
            withBorder
            className={isDark ? "bg-[#1A1B1E] border-[#2C2E33]" : "bg-white border-gray-100"}
        >
            <TableHeader
                label="User Management"
                subtitle="View and manage organization members and roles"
                icon={<AiOutlineUser size={24} />}
                searchInputProps={{
                    value: searchQuery,
                    onChange: (e) => setSearchQuery(e.currentTarget.value),
                    placeholder: "Search users..."
                }}
                rightSection={
                    <Button
                        leftSection={<AiOutlinePlus size={16} />}
                        bg="#5F61E6"
                        onClick={() => {
                            setSelected(null);
                            setAction("create");
                        }}
                    >
                        Add User
                    </Button>
                }
            />

            <Box mt="md" className="w-full overflow-x-auto">
                <AUTable
                    columns={tableColumns}
                    data={filteredUsers}
                    selectable={false}
                    loading={isLoading}
                />
            </Box>

            <Modal
                withCloseButton={false}
                opened={action !== null}
                onClose={handleCloseModal}
                size="lg"
                centered
                padding={0}
            >
                <Flex mb={16} align={"center"} justify={"space-between"} className="px-4 py-5" style={{ background: "#5F61E6", borderTopRightRadius: "5px", borderTopLeftRadius: "5px" }}>
                    <Text fw={700} size="sm" color="white">{action === "create" ? "Add New User" : "Update User Profile"}</Text>
                    <ActionIcon variant="transparent" color="white" onClick={handleCloseModal}>✕</ActionIcon>
                </Flex>
                <div className="px-6 pb-8">
                    <UserForm
                        data={selected}
                        action={action}
                        onClose={handleCloseModal}
                        isSuperAdmin={isSuperAdmin}
                        companyId={currentUser?.company_id} 
                    />
                </div>
            </Modal>
        </Paper>
    );
}
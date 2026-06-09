"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { 
    useGetRoleList, 
    useRoleCreateMutation, 
    useRoleDeleteMutation, 
    useRoleUpdateMutation, 
    TRole 
} from "@/lib/api/role.api";
import { useThemeStore } from "@/store/theme-store";
import { ActionIcon, Box, Button, Modal, Paper, TextInput, Pagination, Group, Text, Flex } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus, AiOutlineUserSwitch } from "react-icons/ai";

export default function RoleManagementPage() {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    const focusStyles = { input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all" };

    /* ===================== STATE ===================== */
    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch] = useDebouncedValue(searchQuery, 400);
    
    const [action, setAction] = useState<null | "create" | "update">(null);
    const [selected, setSelected] = useState<TRole | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TRole | null>(null);
    const [name, setName] = useState("");
    const [error, setError] = useState("");

    /* ===================== API CALLS ===================== */
    const { data, isLoading } = useGetRoleList({ 
        page, 
        per_page: 10, 
        search: debouncedSearch 
    });

    const createMutation = useRoleCreateMutation();
    const updateMutation = useRoleUpdateMutation();
    const deleteMutation = useRoleDeleteMutation();

    /* ===================== HANDLERS ===================== */
    const handleSubmit = () => {
        if (!name.trim()) {
            setError("Role name is required");
            return;
        }
        setError("");
        
        if (action === "create") {
            createMutation.mutate({ name }, { onSuccess: closeModal });
        } else if (selected) {
            updateMutation.mutate({ id: selected.id, data: { name } }, { onSuccess: closeModal });
        }
    };

    const closeModal = () => {
        setAction(null);
        setSelected(null);
        setName("");
        setError("");
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        deleteMutation.mutate(deleteTarget.id, {
            onSuccess: () => setDeleteTarget(null)
        });
    };

    /* ===================== COLUMNS ===================== */
    const columns: TableColumn<TRole>[] = [
        // { label: "ID", accessor: "id", width: "80px" },
        { label: "Role Name", accessor: "name", width: "250px" },
        // { label: "Guard", accessor: "guard_name", width: "120px" },
        {
            label: "Actions",
            accessor: "id",
            width: "100px",
            align: "center",
            render(role) {
                const isSuperAdmin = role.name.toLowerCase() === "Super Admin" || role.id === 1;
                return (
                    <div className="flex gap-2">
                        <ActionIcon 
                            disabled={isSuperAdmin}
                            variant="subtle"
                            color="indigo"
                            onClick={() => {
                                setSelected(role);
                                setName(role.name);
                                setAction("update");
                            }}
                        >
                            <AiOutlineEdit size={18}  className="hover:text-blue-500 transition-colors" />
                        </ActionIcon>
                        <ActionIcon 
                            color="red" 
                            variant="subtle"
                            disabled={isSuperAdmin}
                            onClick={() => setDeleteTarget(role)}
                            bg={isDark ? "#2a2a52" : "#ffbfbf"}
                        >
                            <AiOutlineDelete size={18} />
                        </ActionIcon>
                    </div>
                );
            },
        },
    ];

    return (
        <Paper
            unstyled
            shadow="md"
            radius="lg"
            className={`p-6 mt-5 border rounded-lg transition-all ${
                isDark ? "border-[var(--border)] bg-[var(--card)]" : "bg-white border-gray-100"
            }`}
        >
            <Box flex={1} className="w-full max-w-full overflow-x-hidden">
                
                {/* CREATE / UPDATE MODAL (Styled like Panel Modal) */}
                <Modal
                    withCloseButton={false}
                    centered
                    onClose={closeModal}
                    opened={action !== null}
                    size="lg"
                    fullScreen={typeof window !== "undefined" && window.innerWidth < 640}
                    padding={0}
                    styles={{
                        content: {
                            backgroundColor: isDark ? "rgba(24, 28, 45, 0.9)" : "#fff",
                            backdropFilter: isDark ? "blur(20px)" : "none",
                            overflow: 'visible',
                            position: 'relative',
                        },
                        body: { padding: 0 },
                    }} 
                >
                    <Flex
                        mb={16} align={"center"} justify={"space-between"} className="px-4 py-5" style={{ background: "#5F61E6", borderTopRightRadius: "5px", borderTopLeftRadius: "5px" }}
                    >
                        <Text fw={700} size="sm" color="white">
                            {action === "create" ? "Create New Role" : "Update Role"}
                        </Text>
                        <ActionIcon variant="transparent" color="white" onClick={closeModal}>✕</ActionIcon>
                    </Flex>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 px-6">
                        <TextInput
                            label="Role Name"
                            placeholder="Enter role name (e.g. Moderator)"
                            value={name}
                            error={error}
                            className="col-span-1 sm:col-span-2"
                            classNames={focusStyles}
                            onChange={(e) => {
                                setName(e.currentTarget.value);
                                if(error) setError("");
                            }}
                            data-autofocus
                        />
                    </div>
                        <Flex
                            justify={"end"}
                            mt={20}
                            gap={8}
                            className="flex-col sm:flex-row px-6 pb-8 py-2"
                        >
                            <Button
                                onClick={closeModal}
                                variant="outline" color="gray"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" bg="#5F61E6" loading={createMutation.isPending || updateMutation.isPending}
                                onClick={handleSubmit}
                                radius="md">
                                {action === "create" ? "Create Role" : "Save Changes"}
                            </Button>
                        </Flex>
                    
                </Modal>

                {/* DELETE CONFIRM MODAL */}
                <Modal
                    opened={!!deleteTarget}
                    onClose={() => setDeleteTarget(null)}
                    centered
                    size="lg"
                    withCloseButton={false}
                    fullScreen={typeof window !== "undefined" && window.innerWidth < 640}
                    padding={0}
                    styles={{
                        content: {
                            backgroundColor: isDark ? "rgba(24, 28, 45, 0.9)" : "#fff",
                            backdropFilter: isDark ? "blur(20px)" : "none",
                            overflow: 'visible',
                            position: 'relative',
                        },
                        body: { padding: 0 },
                    }} 
                >
                    <Flex
                        mb={16} align={"center"} justify={"space-between"} className="px-4 py-5" style={{ background: "#5F61E6", borderTopRightRadius: "5px", borderTopLeftRadius: "5px" }}
                    >
                        <Text
                            fw={700} size="sm" color="white"
                            >
                            Are you sure you want to delete the role <b>{deleteTarget?.name}</b>? This action cannot be undone.
                        </Text>
                        <ActionIcon variant="transparent" color="white" onClick={() => setDeleteTarget(null)}>✕</ActionIcon>
                    </Flex>
                    <Flex
                        justify={"end"}
                        mt={20}
                        gap={8}
                        className="flex-col sm:flex-row px-6 pb-8 py-2"
                    >
                        <Button
                            onClick={() => setDeleteTarget(null)}
                            variant="outline" color="gray"
                            fullWidth
                        >
                            Cancel
                        </Button>
                        <Button type="submit" color="red" fullWidth onClick={handleDelete} loading={deleteMutation.isPending}
                            radius="md">
                            Delete
                        </Button>
                    </Flex>
                </Modal>

                {/* TABLE HEADER */}
                <TableHeader
                    label="Role Management"
                    subtitle="Manage roles and their permissions."
                    icon={<AiOutlineUserSwitch size={24} />}
                    searchInputProps={{
                        value: searchQuery,
                        onChange: (e) => {
                            setSearchQuery(e.currentTarget.value);
                            setPage(1);
                        },
                        placeholder: "Search roles...",
                    }}
                    rightSection={
                        <Button
                            onClick={() => {
                                setSelected(null);
                                setAction("create");
                                setName("");
                            }}
                            rightSection={<AiOutlinePlus />}
                            styles={{
                                root: {
                                '--button-bg': '#5F61E6',
                                '--button-hover': '#4C4FD6',
                                '--button-color': '#ffffff',
                                },
                            }}
                        >
                            Create Role
                        </Button>
                    }
                />

                {/* TABLE SECTION */}
                <Box className={isDark ? "dark-table" : ""} mt="md">
                    <AUTable
                        loading={isLoading}
                        selectable={false}
                        columns={columns}
                        data={data?.data ?? []}
                    />
                    
                    {/* PAGINATION */}
                    {data && Math.ceil(data.total / 10) > 1 && (
                        <Group justify="flex-end" mt="xl">
                            <Pagination 
                                total={Math.ceil(data.total / 10)} 
                                value={page} 
                                onChange={setPage} 
                                size="sm"
                                radius="md"
                                withEdges
                            />
                        </Group>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}
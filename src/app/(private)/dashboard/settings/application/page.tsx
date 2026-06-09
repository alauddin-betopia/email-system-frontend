"use client";

import { useState } from "react";
import { 
    ActionIcon, Box, Button, Modal, Paper, TextInput, 
    Pagination, Group, Text, Flex, Select, Textarea, FileInput, Stack 
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { 
    AiOutlineDelete, AiOutlineEdit, AiOutlinePlus, 
    AiOutlineSetting, AiOutlineCloudUpload 
} from "react-icons/ai";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useThemeStore } from "@/store/theme-store";
import { useRBAC } from "@/hooks/useRBAC";
import { 
    useGetAppList, 
    useAppCreateMutation, 
    useAppUpdateMutation, 
    useAppDeleteMutation, 
    TApplication 
} from "@/lib/api/application.api";
import { useGetCompanyList } from "@/lib/api/company.api";

export default function ApplicationSetupPage() {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";
    const { hasRole } = useRBAC();

    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch] = useDebouncedValue(searchQuery, 400);
    
    const [action, setAction] = useState<null | "create" | "update">(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TApplication | null>(null);

    const initialForm = {
        app_name: "",
        app_title: "",
        app_email: "",
        app_phone: "",
        app_address: "",
        app_description: "",
        app_logo: null as File | null,
        app_favicon: null as File | null,
        company_id: null as string | null, // Initialize as null
    };
    const [form, setForm] = useState(initialForm);

    /* ===================== API CALLS ===================== */
    const { data: appData, isLoading } = useGetAppList({ page, search: debouncedSearch });
    const { data: companyData } = useGetCompanyList({ page: 1, per_page: 100 });

    const createMutation = useAppCreateMutation();
    const updateMutation = useAppUpdateMutation();
    const deleteMutation = useAppDeleteMutation();

    // Map company options - CRITICAL: ensure value is a string
    const companyOptions = companyData?.data?.map(c => ({ 
        value: String(c.id), 
        label: c.company_name 
    })) || [];

    const selectedApp = appData?.data.find((a: TApplication) => a.id === selectedId);

    /* ===================== HANDLERS ===================== */
    const handleSubmit = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        
        const formData = new FormData();
        formData.append("app_name", form.app_name);
        formData.append("app_title", form.app_title);
        formData.append("app_email", form.app_email);
        formData.append("app_phone", form.app_phone || "");
        formData.append("app_address", form.app_address || "");
        formData.append("app_description", form.app_description || "");
        
        // Ensure company_id is sent correctly
        if (form.company_id) formData.append("company_id", form.company_id);

        if (form.app_logo) formData.append("app_logo", form.app_logo);
        if (form.app_favicon) formData.append("app_favicon", form.app_favicon);
        
        if (action === "create") {
            createMutation.mutate(formData, { onSuccess: closeModal });
        } else if (action === "update" && selectedId) {
            formData.append("_method", "PUT"); 
            updateMutation.mutate({ id: selectedId, formData }, { onSuccess: closeModal });
        }
    };

    const closeModal = () => {
        setAction(null);
        setSelectedId(null);
        setForm(initialForm);
    };

    const columns: TableColumn<TApplication>[] = [
        { label: "App Name", accessor: "app_name", width: "180px" },
        { label: "Email", accessor: "app_email", width: "200px" },
        { label: "Phone", accessor: "app_phone", width: "150px" },
        {
            label: "Actions",
            accessor: "id",
            width: "100px",
            align: "center",
            render: (row) => (
                <Group gap="xs" justify="center">
                    <ActionIcon 
                        variant="light" 
                        color="indigo" 
                        onClick={() => {
                            // Populate the form with current row data
                            setForm({
                                app_name: row.app_name || "",
                                app_title: row.app_title || "",
                                app_email: row.app_email || "",
                                app_phone: row.app_phone || "",
                                app_address: row.app_address || "",
                                app_description: row.app_description || "",
                                app_logo: null, 
                                app_favicon: null,
                                // CRITICAL: String conversion for the Select match
                                company_id: row.company_id ? String(row.company_id) : null, 
                            });
                            
                            setSelectedId(row.id);
                            setAction("update");
                        }}
                    >
                        <AiOutlineEdit size={18} />
                    </ActionIcon>
                    <ActionIcon color="red" variant="light" onClick={() => setDeleteTarget(row)}>
                        <AiOutlineDelete size={18} />
                    </ActionIcon>
                </Group>
            ),
        },
    ];

    return (
        <Paper unstyled className={`p-6 mt-5 border rounded-lg shadow-sm ${isDark ? "bg-[#1A1B1E] border-gray-800" : "bg-white border-gray-200"}`}>
            <Box className="w-full">
                
                <Modal
                    opened={action !== null} 
                    onClose={closeModal} 
                    size="xl" 
                    centered
                    padding={0}
                    withCloseButton={false}
                >
                    <Flex p="md" align="center" justify="space-between" bg="#5F61E6" style={{ borderTopRightRadius: "4px", borderTopLeftRadius: "4px" }}>
                        <Text fw={700} c="white">{action === "create" ? "New Application Setup" : "Update Application"}</Text>
                    </Flex>

                    <form onSubmit={handleSubmit} className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Company"
                                placeholder="Select Company"
                                required
                                searchable
                                // This key forces the Select to re-render when the ID changes, 
                                // fixing the "auto-select" visual bug.
                                key={form.company_id ? `comp-${form.company_id}` : 'new-comp'}
                                data={companyOptions}
                                value={form.company_id} 
                                onChange={(val) => setForm({ ...form, company_id: val })}
                                nothingFoundMessage="No companies found"
                                allowDeselect={false} 
                            />
                            <TextInput label="App Name" required placeholder="ERP System" value={form.app_name} onChange={(e) => setForm({ ...form, app_name: e.target.value })} />
                            <TextInput label="App Title" required placeholder="Enterprise Planning" value={form.app_title} onChange={(e) => setForm({ ...form, app_title: e.target.value })} />
                            <TextInput label="Email Address" required placeholder="info@example.com" value={form.app_email} onChange={(e) => setForm({ ...form, app_email: e.target.value })} />
                            
                            <Stack gap={2}>
                                <FileInput 
                                    label="App Logo" 
                                    placeholder={action === 'update' ? "Keep current or upload new" : "Select Image"} 
                                    leftSection={<AiOutlineCloudUpload />} 
                                    accept="image/*"
                                    value={form.app_logo}
                                    onChange={(file) => setForm({ ...form, app_logo: file })}
                                />
                                {action === "update" && !form.app_logo && selectedApp?.app_logo && (
                                    <Text size="xs" c="dimmed" fs="italic">Current: {selectedApp.app_logo.split('/').pop()}</Text>
                                )}
                            </Stack>

                            <Stack gap={2}>
                                <FileInput 
                                    label="App Favicon" 
                                    placeholder={action === 'update' ? "Keep current or upload new" : "Select Icon"} 
                                    leftSection={<AiOutlineCloudUpload />} 
                                    accept="image/x-icon,image/png"
                                    value={form.app_favicon}
                                    onChange={(file) => setForm({ ...form, app_favicon: file })}
                                />
                                {action === "update" && !form.app_favicon && selectedApp?.app_favicon && (
                                    <Text size="xs" c="dimmed" fs="italic">Current: {selectedApp.app_favicon.split('/').pop()}</Text>
                                )}
                            </Stack>

                            <TextInput label="Phone Number" placeholder="+8801234..." value={form.app_phone} onChange={(e) => setForm({ ...form, app_phone: e.target.value })} />
                            <TextInput label="Address" placeholder="Dhaka, Bangladesh" value={form.app_address} onChange={(e) => setForm({ ...form, app_address: e.target.value })} />
                            
                            <div className="md:col-span-2">
                                <Textarea label="App Description" rows={3} value={form.app_description} onChange={(e) => setForm({ ...form, app_description: e.target.value })} />
                            </div>
                        </div>
                        
                        <Flex justify="end" mt="xl" gap="md" className="pb-4">
                            <Button variant="outline" color="gray" onClick={closeModal}>Cancel</Button>
                            <Button 
                                type="submit" 
                                loading={createMutation.isPending || updateMutation.isPending} 
                                bg="#5F61E6"
                            >
                                {action === "create" ? "Save Settings" : "Update Settings"}
                            </Button>
                        </Flex>
                    </form>
                </Modal>

                <Modal opened={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete" centered>
                    <Text size="sm">Permanently remove setup for <b>{deleteTarget?.app_name}</b>?</Text>
                    <Flex justify="end" mt="xl" gap="md">
                        <Button variant="outline" color="gray" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                        <Button color="red" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget!.id, { onSuccess: () => setDeleteTarget(null) })}>
                            Delete
                        </Button>
                    </Flex>
                </Modal>

                <TableHeader
                    label="Application Setup"
                    subtitle="Manage global application branding and contact details"
                    icon={<AiOutlineSetting size={24} />}
                    // rightSection={<Button onClick={() => setAction("create")} leftSection={<AiOutlinePlus />} bg="#5F61E6">New Setup</Button>}
                    rightSection={
                        hasRole(["Super Admin"]) ? (
                        <Button 
                            onClick={() => setAction("create")} 
                            leftSection={<AiOutlinePlus />} 
                            bg="#5F61E6"
                        >
                            New Setup
                        </Button>
                        ) : ''
                    }
                />

                <Box mt="md">
                    <AUTable loading={isLoading} columns={columns} selectable={false} data={appData?.data ?? []} />
                    {appData && appData.total > 10 && (
                        <Group justify="flex-end" mt="xl">
                            <Pagination total={Math.ceil(appData.total / 10)} value={page} onChange={setPage} color="#5F61E6" />
                        </Group>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}
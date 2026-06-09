
"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useGetSMTPList, useSMTPCreateMutation, useSMTPUpdateMutation, useSMTPDeleteMutation, TSMTP } from "@/lib/api/smtp.api";
import { useGetCompanyList } from "@/lib/api/company.api";
import { useThemeStore } from "@/store/theme-store";
import { ActionIcon, Box, Button, Modal, Paper, TextInput, Pagination, Group, Text, Flex, Select, PasswordInput } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus, AiOutlineMail } from "react-icons/ai";

export default function SMTPManagementPage() {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch] = useDebouncedValue(searchQuery, 400);
    
    const [action, setAction] = useState<null | "create" | "update">(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TSMTP | null>(null);

    const initialForm = {
        mail_mailer: "smtp",
        mail_host: "",
        mail_port: "587", // Stored as string in form for better UX
        mail_username: "",
        mail_password: "",
        mail_encryption: "tls",
        mail_from_address: "",
        mail_from_name: "",
        company_id: "" as string | null,
    };
    const [form, setForm] = useState(initialForm);

    /* ===================== API CALLS ===================== */
    const { data: smtpData, isLoading } = useGetSMTPList({ page, search: debouncedSearch });
    const { data: companyData } = useGetCompanyList({ page: 1, per_page: 100 });

    const createMutation = useSMTPCreateMutation();
    const updateMutation = useSMTPUpdateMutation();
    const deleteMutation = useSMTPDeleteMutation();

    const companyOptions = companyData?.data.map(c => ({ value: c.id.toString(), label: c.company_name })) || [];

    /* ===================== HANDLERS ===================== */
    const handleSubmit = (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        // TRANSFORM DATA: Convert strings back to numbers for the API
        const payload = { 
            ...form, 
            company_id: Number(form.company_id),
            mail_port: Number(form.mail_port) 
        };
        
        if (action === "create") {
            createMutation.mutate(payload, { onSuccess: closeModal });
        } else if (action === "update" && selectedId) {
            updateMutation.mutate({ id: selectedId, payload }, { onSuccess: closeModal });
        }
    };

    const closeModal = () => {
        setAction(null);
        setSelectedId(null);
        setForm(initialForm);
    };

    const columns: TableColumn<TSMTP>[] = [
        { label: "Host", accessor: "mail_host", width: "200px" },
        { label: "Email", accessor: "mail_from_address", width: "200px" },
        { 
            label: "From Name", 
            accessor: "mail_from_name", 
            width: "150px" 
        },
        { label: "User", accessor: "mail_username", width: "200px" },
        { label: "Port", accessor: "mail_port", width: "80px" },
        { label: "Mailer", accessor: "mail_mailer", width: "80px" },
        { label: "Encryption", accessor: "mail_encryption", width: "100px" },
        {
            label: "Actions",
            accessor: "id",
            width: "100px",
            align: "center",
            render: (row) => (
                <div className="flex justify-center gap-2">
                    <ActionIcon variant="light" color="indigo" onClick={() => {
                        setForm({
                            mail_mailer: row.mail_mailer,
                            mail_host: row.mail_host,
                            mail_port: row.mail_port?.toString() || "",
                            mail_username: row.mail_username,
                            mail_password: "", 
                            mail_encryption: row.mail_encryption,
                            mail_from_address: row.mail_from_address,
                            mail_from_name: row.mail_from_name,
                            company_id: row.company_id?.toString() || null,
                        });
                        setSelectedId(row.id);
                        setAction("update");
                    }}>
                        <AiOutlineEdit size={18} />
                    </ActionIcon>
                    <ActionIcon color="red" variant="light" onClick={() => setDeleteTarget(row)}>
                        <AiOutlineDelete size={18} />
                    </ActionIcon>
                </div>
            ),
        },
    ];

    return (
        <Paper unstyled shadow="md" radius="lg" className={`p-6 mt-5 border rounded-lg ${isDark ? "border-[var(--border)] bg-[var(--card)]" : "bg-white border-gray-100"}`}>
            <Box className="w-full">
                
                {/* SMTP FORM MODAL */}
                <Modal
                    opened={action !== null} 
                    onClose={closeModal} 
                    size="xl" 
                    centered
                    padding={0}
                    withCloseButton={false}
                    styles={{ content: { backgroundColor: isDark ? "#1A1B1E" : "#fff", overflow: 'visible' } }}
                >
                    <Flex p="md" align="center" justify="space-between" bg="#5F61E6" style={{ borderTopRightRadius: "4px", borderTopLeftRadius: "4px" }}>
                        <Text fw={700} c="white">{action === "create" ? "Setup SMTP" : "Update SMTP Settings"}</Text>
                    </Flex>

                    <div className="p-6">
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Select
                                    label="Company"
                                    placeholder="Select Company"
                                    data={companyOptions}
                                    value={form.company_id}
                                    onChange={(val) => setForm({ ...form, company_id: val })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="Mail Host"
                                    required
                                    placeholder="smtp.gmail.com"
                                    value={form.mail_host}
                                    onChange={(e) => setForm({ ...form, mail_host: e.target.value })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="Mail Port"
                                    required
                                    placeholder="e.g. 587"
                                    value={form.mail_port}
                                    onChange={(e) => setForm({ ...form, mail_port: e.target.value.replace(/\D/g, '') })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="Encryption"
                                    placeholder="tls, ssl, or none"
                                    value={form.mail_encryption}
                                    onChange={(e) => setForm({ ...form, mail_encryption: e.target.value })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="Mail Username"
                                    required
                                    placeholder="example@gmail.com"
                                    value={form.mail_username}
                                    onChange={(e) => setForm({ ...form, mail_username: e.target.value })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                                <PasswordInput
                                    label="Mail Password"
                                    required={action === "create"}
                                    placeholder={action === "update" ? "Leave blank to keep current" : "••••••••"}
                                    value={form.mail_password}
                                    onChange={(e) => setForm({ ...form, mail_password: e.target.value })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="From Email Address"
                                    required
                                    placeholder="no-reply@yourdomain.com"
                                    pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
                                    value={form.mail_from_address}
                                    onChange={(e) => setForm({ ...form, mail_from_address: e.target.value })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="From Name"
                                    required
                                    placeholder="My Application"
                                    value={form.mail_from_name}
                                    onChange={(e) => setForm({ ...form, mail_from_name: e.target.value })}
                                    classNames={{ input: "focus:border-[#5F61E6]" }}
                                />
                            </div>
                            
                            <Flex justify="end" mt="xl" gap="md" className="pb-4">
                                <Button variant="outline" color="gray" onClick={closeModal}>
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    loading={createMutation.isPending || updateMutation.isPending} 
                                    bg="#5F61E6"
                                >
                                    {action === "create" ? "Save SMTP" : "Update Settings"}
                                </Button>
                            </Flex>
                        </form>
                    </div>
                </Modal>

                {/* DELETE MODAL */}
                <Modal opened={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete" centered>
                    <Text size="sm">Remove SMTP configuration for <b>{deleteTarget?.mail_host}</b>?</Text>
                    <Flex justify="end" mt="xl" gap="md">
                        <Button variant="outline" color="gray" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                        <Button color="red" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget!.id, { onSuccess: () => setDeleteTarget(null) })}>
                            Delete
                        </Button>
                    </Flex>
                </Modal>

                <TableHeader
                    label="SMTP Settings"
                    subtitle="Configure email servers for outgoing notifications"
                    icon={<AiOutlineMail size={24} />}
                    // searchInputProps={{
                    //     value: searchQuery,
                    //     onChange: (e) => { setSearchQuery(e.currentTarget.value); setPage(1); },
                    //     placeholder: "Search host...",
                    // }}
                    rightSection={<Button onClick={() => setAction("create")} leftSection={<AiOutlinePlus />} bg="#5F61E6">New SMTP</Button>}
                />

                <Box mt="md">
                    <AUTable loading={isLoading} columns={columns} selectable={false} data={smtpData?.data ?? []} />
                    {smtpData && smtpData.total > 10 && (
                        <Group justify="flex-end" mt="xl">
                            <Pagination total={Math.ceil(smtpData.total / 10)} value={page} onChange={setPage} color="#5F61E6" />
                        </Group>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}
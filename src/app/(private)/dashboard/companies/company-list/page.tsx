"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { 
    useGetCompanyList, 
    useCompanyCreateMutation, 
    useCompanyUpdateMutation,
    useCompanyDeleteMutation, 
    TCompany 
} from "@/lib/api/company.api";
import { useThemeStore } from "@/store/theme-store";
import { ActionIcon, Box, Button, Modal, Paper, TextInput, Pagination, Group, Text, Flex, Textarea } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import "@/styles/global-table.css";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus, AiOutlineShop } from "react-icons/ai";

export default function CompanyManagementPage() {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    /* ===================== STATE ===================== */
    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch] = useDebouncedValue(searchQuery, 400);
    
    const [action, setAction] = useState<null | "create" | "update">(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TCompany | null>(null);
    const [error, setError] = useState<string | null>(null);

    const initialForm = {
        company_name: "",
        company_address: "",
        company_email: "",
        company_phone: "",
        company_website: "",
        description: ""
    };
    const [form, setForm] = useState(initialForm);

    /* ===================== API CALLS ===================== */
    const { data, isLoading } = useGetCompanyList({ page, per_page: 10, search: debouncedSearch });
    const createMutation = useCompanyCreateMutation();
    const updateMutation = useCompanyUpdateMutation();
    const deleteMutation = useCompanyDeleteMutation();

    // website validation effect
    const validateURL = (url: string) => {
        if (!url || url.trim() === "") return true; // Empty is valid
        // This regex checks for valid domain structure
        const pattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i;
        return pattern.test(url);
    };

    /* ===================== HANDLERS ===================== */
    const handleSubmit = (e?: React.FormEvent) => {
        // PREVENT PAGE RELOAD
        if (e) e.preventDefault();

        if (!form.company_name.trim()) return;

        if (form.company_website && !validateURL(form.company_website)) {
            setError("Cannot submit: Please provide a valid website address.");
            return; 
        }
        
        if (action === "create") {
            createMutation.mutate(form, { onSuccess: closeModal });
        } else if (action === "update" && selectedId) {
            updateMutation.mutate({ id: selectedId, payload: form }, { onSuccess: closeModal });
        }
    };

    const closeModal = () => {
        setAction(null);
        setSelectedId(null);
        setForm(initialForm);
        setError(null);
    };

    /* ===================== COLUMNS ===================== */
    const columns: TableColumn<TCompany>[] = [
        {
            label: "Company Name",
            accessor: "company_name",
            width: "260px",
            render: (company) => (
                <div>
                    <div className="primary">{company.company_name}</div>
                    <div className="secondary">{company.company_email || company.company_website || company.company_address || "—"}</div>
                </div>
            ),
        },
        {
            label: "Contact",
            accessor: "company_email",
            width: "220px",
            render: (company) => (
                <div>
                    <div className="primary">{company.company_email || "No email"}</div>
                    <div className="secondary">{company.company_phone || "No phone"}</div>
                </div>
            ),
        },
        { label: "Website", accessor: "company_website", width: "180px", render: (company) => <div className="secondary">{company.company_website || "—"}</div> },
        {
            label: "Actions",
            accessor: "id",
            width: "100px",
            align: "center",
            render: (company) => (
                <div className="flex justify-center gap-2">
                    <ActionIcon className="action-icon" variant="light" onClick={() => {
                        setForm({
                            company_name: company.company_name,
                            company_address: company.company_address,
                            company_email: company.company_email,
                            company_phone: company.company_phone,
                            company_website: company.company_website,
                            description: company.description || ""
                        });
                        setSelectedId(company.id);
                        setAction("update");
                    }}>
                        <AiOutlineEdit size={18} />
                    </ActionIcon>
                    <ActionIcon className="action-icon" color="red" variant="light" onClick={() => setDeleteTarget(company)}>
                        <AiOutlineDelete size={18} />
                    </ActionIcon>
                </div>
            ),
        },
    ];

    return (
            <Paper unstyled shadow="md" radius="lg" className={`p-6 mt-5 border rounded-lg ${isDark ? "border-[var(--border)] bg-[var(--card)]" : "bg-white border-gray-100"}`}>
                <Box className="w-full table-root">
                
                {/* FORM MODAL */}
                <Modal
                    withCloseButton={false}
                    opened={action !== null} 
                    onClose={closeModal} 
                    // title={<Text fw={700}>{action === "create" ? "Add New Company" : "Edit Company"}</Text>} 
                    size="xl" 
                    centered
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
                        mb={16}
                        align={"center"}
                        justify={"space-between"}
                        className="flex-wrap gap-2 px-4 py-5 relative"
                        style={{
                            background: isDark 
                                ? "linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)"
                                : "#5F61E6",
                            backdropFilter: "blur(12px)",
                            borderTopRightRadius: "5px",
                            borderTopLeftRadius: "5px",
                            boxShadow: isDark 
                                ? "0 8px 32px 0 rgba(0, 0, 0, 0.36)" 
                                : "0 8px 32px 0 rgba(148, 163, 184, 0.15)",
                        }}
                    >
                    <div 
                        style={{
                            position: 'absolute',
                            top: -1,
                            left: '15%',
                            right: '15%',
                            height: '1px',
                            background: 'linear-gradient(90deg, transparent, #60a5fa, transparent)',
                            opacity: isDark ? 0.5 : 0.8,
                        }}
                    />
                    <Text
                        fw={700}
                        size="sm"
                        style={{
                            background: isDark 
                                ? 'linear-gradient(to right, #fff, #94a3b8)' 
                                : 'linear-gradient(to right, #ffffff, #ffffff)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                        >
                        {action === "create" ? "Add New Company" : "Edit Company"}
                    </Text>
                    </Flex>
                    <div className="px-6">
                        <form onSubmit={handleSubmit}> {/* FORM WRAPPER ADDED */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <TextInput
                                    label="Company Name"
                                    required
                                    value={form.company_name}
                                    onChange={(e) => setForm({...form, company_name: e.target.value})}
                                    placeholder="Company Name"
                                    classNames={{
                                        input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all"
                                    }}
                                />
                                <TextInput
                                    label="Email"
                                    required
                                    value={form.company_email}
                                    onChange={(e) => setForm({...form, company_email: e.target.value})}
                                    placeholder="Email"
                                    classNames={{
                                        input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all"
                                    }}
                                />
                                <TextInput
                                    label="Phone"
                                    required
                                    maxLength={14}
                                    minLength={11}
                                    value={form.company_phone}
                                    // onChange={(e) => setForm({...form, company_phone: e.target.value})}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '' || /^[0-9+]+$/.test(val)) {
                                            setForm({ ...form, company_phone: val });
                                        }
                                    }}
                                    placeholder="Phone"
                                    classNames={{
                                        input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all"
                                    }}
                                />
                                <TextInput
                                    label="Website"
                                    value={form.company_website}
                                    // onChange={(e) => setForm({...form, company_website: e.target.value})}
                                    error={error} // Displays the error message from state
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setForm({ ...form, company_website: val });
                                        
                                        // Instant validation feedback
                                        if (val.trim() !== "" && !validateURL(val)) {
                                            setError("Please enter a valid URL (e.g., www.google.com)");
                                        } else {
                                            setError(null); // Clears error if empty OR valid
                                        }
                                    }}
                                    placeholder="Website"
                                    classNames={{
                                        input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all"
                                    }}
                                />
                                <TextInput
                                    className="md:col-span-2"
                                    label="Address" value={form.company_address}
                                    onChange={(e) => setForm({...form, company_address: e.target.value})}
                                    placeholder="Address"
                                    classNames={{
                                        input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all"
                                    }}
                                />
                                <Textarea
                                    className="md:col-span-2"
                                    label="Description"
                                    value={form.description}
                                    onChange={(e) => setForm({...form, description: e.target.value})}
                                    placeholder="Description"
                                    classNames={{
                                        input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all"
                                    }}
                                />
                            </div>
                            <Flex justify="end" mt="xl" gap="md" className="flex-col sm:flex-row pb-8 py-2">
                                <Button variant="outline" color="gray" onClick={closeModal}>Cancel</Button>
                                <Button 
                                    type="submit"
                                    disabled={!!error}
                                    loading={createMutation.isPending || updateMutation.isPending} 
                                    bg="#5F61E6"
                                >
                                    {action === "create" ? "Create Company" : "Update Company"}
                                </Button>
                            </Flex>
                        </form>
                    </div>
                </Modal>

                {/* DELETE CONFIRMATION */}
                <Modal opened={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete" centered>
                    <Text size="sm">Delete <b>{deleteTarget?.company_name}</b>?</Text>
                    <Flex justify="end" mt="xl" gap="md">
                        <Button variant="outline" color="gray" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                        <Button color="red" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget!.id, { onSuccess: () => setDeleteTarget(null) })}>
                            Delete
                        </Button>
                    </Flex>
                </Modal>

                                <div className="table-toolbarx">
                                    <TableHeader
                    label="Company Management"
                    subtitle="Manage all registered companies"
                    icon={<AiOutlineShop size={24} />}
                    searchInputProps={{
                        value: searchQuery,
                        onChange: (e) => { setSearchQuery(e.currentTarget.value); setPage(1); },
                        placeholder: "Search...",
                        className: "table-searchx"
                    }}
                    rightSection={<Button onClick={() => setAction("create")} leftSection={<AiOutlinePlus />} bg="#5F61E6">Add Company</Button>}
                                    />
                                </div>

                <Box mt="md" className="table-container">
                    <AUTable loading={isLoading} selectable={false} columns={columns} data={data?.data ?? []} />
                    {data && Math.ceil(data.total / 10) > 1 && (
                        <Group justify="flex-end" mt="xl">
                            <Pagination total={Math.ceil(data.total / 10)} value={page} onChange={setPage} color="#5F61E6" />
                        </Group>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}
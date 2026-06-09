"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useGetBranchList, useBranchCreateMutation, useBranchUpdateMutation, useBranchDeleteMutation, TBranch } from "@/lib/api/branch.api";
import { useGetCompanyList } from "@/lib/api/company.api"; // For the Select dropdown
import { useThemeStore } from "@/store/theme-store";
import { ActionIcon, Box, Button, Modal, Paper, TextInput, Pagination, Group, Text, Flex, Select } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus, AiOutlineBranches } from "react-icons/ai";

export default function BranchManagementPage() {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch] = useDebouncedValue(searchQuery, 400);
    
    const [action, setAction] = useState<null | "create" | "update">(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TBranch | null>(null);

    const initialForm = {
        name: "",
        address: "",
        company_id: "" as string | null,
    };
    const [form, setForm] = useState(initialForm);

    /* ===================== API CALLS ===================== */
    const { data: branchData, isLoading } = useGetBranchList({ page, search: debouncedSearch });
    const { data: companyData } = useGetCompanyList({ page: 1, per_page: 100 }); // Get companies for dropdown

    const createMutation = useBranchCreateMutation();
    const updateMutation = useBranchUpdateMutation();
    const deleteMutation = useBranchDeleteMutation();

    const companyOptions = companyData?.data.map(c => ({ value: c.id.toString(), label: c.company_name })) || [];

    /* ===================== HANDLERS ===================== */
    const handleSubmit = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!form.name.trim() || !form.company_id) return;

        const payload = { ...form, company_id: Number(form.company_id) };
        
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

    const columns: TableColumn<TBranch>[] = [
        { label: "Code", accessor: "code", width: "150px" },
        { 
            label: "Company Name", 
            accessor: "company_id",
            width: "220px",
            render: (row) => row.company?.company_name || "N/A" 
        },
        { label: "Branch", accessor: "name", width: "220px" },
        { label: "Address", accessor: "address", width: "250px" },
        {
            label: "Actions",
            accessor: "id",
            width: "100px",
            align: "center",
            render: (branch) => (
                <div className="flex justify-center gap-2">
                    <ActionIcon variant="light" color="indigo" onClick={() => {
                        setForm({
                            name: branch.name,
                            address: branch.address,
                            company_id: branch.company_id.toString(),
                        });
                        setSelectedId(branch.id);
                        setAction("update");
                    }}>
                        <AiOutlineEdit size={18} />
                    </ActionIcon>
                    <ActionIcon color="red" variant="light" onClick={() => setDeleteTarget(branch)}>
                        <AiOutlineDelete size={18} />
                    </ActionIcon>
                </div>
            ),
        },
    ];

    return (
        <Paper unstyled shadow="md" radius="lg" className={`p-6 mt-5 border rounded-lg ${isDark ? "border-[var(--border)] bg-[var(--card)]" : "bg-white border-gray-100"}`}>
            <Box className="w-full">
                
                {/* BRANCH FORM MODAL */}
                <Modal
                    withCloseButton={false}
                    opened={action !== null} 
                    onClose={closeModal} 
                    size="lg" 
                    centered
                    padding={0}
                    styles={{ content: { backgroundColor: isDark ? "rgba(24, 28, 45, 0.9)" : "#fff", overflow: 'visible' }, body: { padding: 0 } }}
                >
                    <Flex
                        mb={16}
                        align={"center"}
                        justify={"space-between"}
                        className="px-4 py-5 relative"
                        style={{ background: "#5F61E6", borderTopRightRadius: "5px", borderTopLeftRadius: "5px", boxShadow: "0 8px 32px 0 rgba(148, 163, 184, 0.15)" }}
                    >
                        <Text fw={700} size="sm" color="white">
                            {action === "create" ? "Add New Branch" : "Edit Branch"}
                        </Text>
                    </Flex>

                    <div className="px-6">
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 gap-4">
                                <Select
                                    label="Select Company"
                                    placeholder="Choose organization"
                                    required
                                    data={companyOptions}
                                    value={form.company_id}
                                    onChange={(val) => setForm({ ...form, company_id: val })}
                                    classNames={{ input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="Branch Name"
                                    required
                                    placeholder="e.g. Dhaka Main Branch"
                                    value={form.name}
                                    onChange={(e) => setForm({...form, name: e.target.value})}
                                    classNames={{ input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6]" }}
                                />
                                <TextInput
                                    label="Address"
                                    placeholder="Full street address"
                                    value={form.address}
                                    onChange={(e) => setForm({...form, address: e.target.value})}
                                    classNames={{ input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6]" }}
                                />
                            </div>
                            <Flex justify="end" mt="xl" gap="md" className="pb-8">
                                <Button variant="outline" color="gray" onClick={closeModal}>Cancel</Button>
                                <Button type="submit" loading={createMutation.isPending || updateMutation.isPending} bg="#5F61E6">
                                    {action === "create" ? "Create Branch" : "Update Branch"}
                                </Button>
                            </Flex>
                        </form>
                    </div>
                </Modal>

                {/* DELETE MODAL */}
                <Modal opened={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete" centered>
                    <Text size="sm">Delete branch <b>{deleteTarget?.name}</b>?</Text>
                    <Flex justify="end" mt="xl" gap="md">
                        <Button variant="outline" color="gray" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                        <Button color="red" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget!.id, { onSuccess: () => setDeleteTarget(null) })}>
                            Delete
                        </Button>
                    </Flex>
                </Modal>

                <TableHeader 
                    label="Branches"
                    subtitle="Manage company branches and locations"
                    icon={<AiOutlineBranches size={24} />}
                    searchInputProps={{
                        value: searchQuery,
                        onChange: (e) => { setSearchQuery(e.currentTarget.value); setPage(1); },
                        placeholder: "Search branches...",
                    }}
                    rightSection={<Button onClick={() => setAction("create")} leftSection={<AiOutlinePlus />} bg="#5F61E6">Add Branch</Button>}
                />

                <Box mt="md">
                    <AUTable loading={isLoading} selectable={false} columns={columns} data={branchData?.data ?? []} />
                    {branchData && branchData.total > 10 && (
                        <Group justify="flex-end" mt="xl">
                            <Pagination total={Math.ceil(branchData.total / 10)} value={page} onChange={setPage} color="#5F61E6" />
                        </Group>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}
"use client";

import React, { useState, useMemo } from "react";
import {
  ActionIcon,
  Box,
  Button,
  Modal,
  Paper,
  TextInput,
  Pagination,
  Group,
  Text,
  Flex,
  Select,
  Textarea,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
  AiOutlineTeam,
} from "react-icons/ai";

// API Imports
import {
  useGetDepartmentList,
  useDepartmentCreateMutation,
  useDepartmentUpdateMutation,
  useDepartmentDeleteMutation,
  TDepartment,
} from "@/lib/api/department.api";
import { useGetCompanyList } from "@/lib/api/company.api";
import { useGetBranchList } from "@/lib/api/branch.api"; // Ensure this path is correct
import { useThemeStore } from "@/store/theme-store";

// UI Components
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";

export default function DepartmentManagementPage() {
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";

  /* ===================== STATE ===================== */
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  const [action, setAction] = useState<null | "create" | "update">(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TDepartment | null>(null);

  const initialForm = {
    name: "",
    description: "",
    company_id: null as string | null,
    branch_id: null as string | null,
  };
  const [form, setForm] = useState(initialForm);

  /* ===================== API CALLS ===================== */
  const { data: deptData, isLoading } = useGetDepartmentList({
    page,
    search: debouncedSearch,
  });
  
  // Fetch Companies (needed for the dropdown)
  const { data: companyData } = useGetCompanyList({ page: 1, per_page: 100 });
  
  // Fetch Branches (needed for the dropdown)
  const { data: branchData } = useGetBranchList({ page: 1, per_page: 500 });

  const createMutation = useDepartmentCreateMutation();
  const updateMutation = useDepartmentUpdateMutation();
  const deleteMutation = useDepartmentDeleteMutation();

  /* ===================== DROPDOWN OPTIONS ===================== */
  const companyOptions = useMemo(() => 
    companyData?.data.map((c) => ({ 
      value: c.id.toString(), 
      label: c.company_name 
    })) || [], 
  [companyData]);

  // Logic: Filter branches based on the selected company_id
  const branchOptions = useMemo(() => {
    if (!branchData?.data) return [];
    
    let filtered = branchData.data;
    if (form.company_id) {
        // Only show branches that belong to the selected company
        filtered = branchData.data.filter(
            (b) => b.company_id.toString() === form.company_id
        );
    }
    
    return filtered.map((b) => ({ 
        value: b.id.toString(), 
        label: b.name 
    }));
  }, [branchData, form.company_id]);

  const focusStyles = {
    input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all",
  };

  /* ===================== HANDLERS ===================== */
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.name.trim() || !form.company_id || !form.branch_id) return;

    const payload = {
      ...form,
      company_id: Number(form.company_id),
      branch_id: Number(form.branch_id),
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

  /* ===================== TABLE COLUMNS ===================== */
  const columns: TableColumn<TDepartment>[] = [
    { label: "Code", accessor: "code", width: "120px" },
    { 
        label: "Company Name", 
        accessor: "company_id", // Use the ID as the base accessor
        width: "220px",
        render: (row) => row.company?.company_name || "N/A" 
    },
    { 
        label: "Branch", 
        accessor: "branch_id", 
        width: "180px",
        render: (dept) => dept.branch?.name || "N/A" 
    },
    { label: "Department", accessor: "name", width: "200px" },
    { label: "Description", accessor: "description", width: "250px" },
    {
      label: "Actions",
      accessor: "id",
      width: "100px",
      align: "center",
      render: (dept) => (
        <div className="flex justify-center gap-2">
          <ActionIcon
            variant="light"
            color="indigo"
            onClick={() => {
              setForm({
                name: dept.name,
                description: dept.description || "",
                company_id: dept.company_id.toString(),
                branch_id: dept.branch_id.toString(),
              });
              setSelectedId(dept.id);
              setAction("update");
            }}
          >
            <AiOutlineEdit size={18} />
          </ActionIcon>
          <ActionIcon
            color="red"
            variant="light"
            onClick={() => setDeleteTarget(dept)}
          >
            <AiOutlineDelete size={18} />
          </ActionIcon>
        </div>
      ),
    },
  ];

  return (
    <Paper
      unstyled
      shadow="md"
      radius="lg"
      className={`p-6 mt-5 border rounded-lg ${
        isDark ? "border-[var(--border)] bg-[var(--card)]" : "bg-white border-gray-100"
      }`}
    >
      <Box className="w-full">
        {/* DEPARTMENT FORM MODAL */}
        <Modal
          withCloseButton={false}
          opened={action !== null}
          onClose={closeModal}
          size="lg"
          centered
          padding={0}
          styles={{
            content: {
              backgroundColor: isDark ? "rgba(24, 28, 45, 1)" : "#fff",
              overflow: "visible",
            },
            body: { padding: 0 },
          }}
        >
          <Flex
            mb={24}
            align={"center"}
            justify={"space-between"}
            className="px-6 py-5 relative"
            style={{
              background: "#5F61E6",
              borderTopRightRadius: "4px",
              borderTopLeftRadius: "4px",
            }}
          >
            <Text fw={700} size="md" color="white">
              {action === "create" ? "Add New Department" : "Edit Department"}
            </Text>
          </Flex>

          <div className="px-8 pb-8">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Select Company"
                  placeholder="Choose company"
                  required
                  searchable
                  data={companyOptions}
                  value={form.company_id}
                  onChange={(val) => {
                    // Reset branch when company changes to prevent mismatched data
                    setForm({ ...form, company_id: val, branch_id: null });
                  }}
                  classNames={focusStyles}
                />
                <Select
                  label="Select Branch"
                  placeholder={form.company_id ? "Choose branch" : "Select company first"}
                  required
                  searchable
                  disabled={!form.company_id} // Hierarchy logic
                  data={branchOptions}
                  value={form.branch_id}
                  onChange={(val) => setForm({ ...form, branch_id: val })}
                  classNames={focusStyles}
                />
                <div className="md:col-span-2">
                    <TextInput
                        label="Department Name"
                        required
                        placeholder="e.g. Human Resources"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        classNames={focusStyles}
                    />
                </div>
                <div className="md:col-span-2">
                    <Textarea
                        label="Description"
                        placeholder="Describe department roles..."
                        value={form.description}
                        minRows={3}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        classNames={focusStyles}
                    />
                </div>
              </div>

              <Flex justify="end" mt="xl" gap="md">
                <Button variant="subtle" color="gray" onClick={closeModal}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={createMutation.isPending || updateMutation.isPending}
                  bg="#5F61E6"
                  px={30}
                >
                  {action === "create" ? "Create Department" : "Save Changes"}
                </Button>
              </Flex>
            </form>
          </div>
        </Modal>

        {/* DELETE CONFIRMATION */}
        <Modal
          opened={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title="Confirm Delete"
          centered
        >
          <Text size="sm">
            Are you sure you want to delete the department <b>{deleteTarget?.name}</b>? This action cannot be undone.
          </Text>
          <Flex justify="end" mt="xl" gap="md">
            <Button variant="outline" color="gray" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              color="red"
              loading={deleteMutation.isPending}
              onClick={() =>
                deleteMutation.mutate(deleteTarget!.id, {
                  onSuccess: () => setDeleteTarget(null),
                })
              }
            >
              Delete Department
            </Button>
          </Flex>
        </Modal>

        {/* PAGE HEADER */}
        <TableHeader
          label="Departments"
          subtitle="Manage company departments and their details"
          icon={<AiOutlineTeam size={24} />}
          searchInputProps={{
            value: searchQuery,
            onChange: (e) => {
              setSearchQuery(e.currentTarget.value);
              setPage(1);
            },
            placeholder: "Search departments...",
          }}
          rightSection={
            <Button
              onClick={() => setAction("create")}
              leftSection={<AiOutlinePlus />}
              bg="#5F61E6"
            >
              Add Department
            </Button>
          }
        />

        {/* DATA TABLE */}
        <Box mt="md">
          <AUTable
            loading={isLoading}
            selectable={false}
            columns={columns}
            data={deptData?.data ?? []}
          />
          {deptData && deptData.total > 10 && (
            <Group justify="flex-end" mt="xl">
              <Pagination
                total={Math.ceil(deptData.total / 10)}
                value={page}
                onChange={setPage}
                color="#5F61E6"
              />
            </Group>
          )}
        </Box>
      </Box>
    </Paper>
  );
}
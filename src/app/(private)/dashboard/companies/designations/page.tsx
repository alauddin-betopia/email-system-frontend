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
  AiOutlineIdcard,
} from "react-icons/ai";

// API Imports
import {
  useGetDesignationList,
  useDesignationCreateMutation,
  useDesignationUpdateMutation,
  useDesignationDeleteMutation,
  TDesignation,
} from "@/lib/api/designation.api";
import { useGetCompanyList } from "@/lib/api/company.api";
import { useGetBranchList } from "@/lib/api/branch.api";
import { useGetDepartmentList } from "@/lib/api/department.api";
import { useThemeStore } from "@/store/theme-store";

// UI Components
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";

export default function DesignationManagementPage() {
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";

  /* ===================== STATE ===================== */
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  const [action, setAction] = useState<null | "create" | "update">(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TDesignation | null>(null);

  const initialForm = {
    name: "",
    description: "",
    company_id: null as string | null,
    branch_id: null as string | null,
    department_id: null as string | null,
  };
  const [form, setForm] = useState(initialForm);
  const [tempOptions, setTempOptions] = useState<{ company?: string | null; branch?: string | null; department?: string | null }>({});

  /* ===================== API CALLS ===================== */
  const { data: desiData, isLoading } = useGetDesignationList({
    page,
    search: debouncedSearch,
  });

  const { data: companyData } = useGetCompanyList({ page: 1, per_page: 100 });
  const { data: branchData } = useGetBranchList({ page: 1, per_page: 500 });
  const { data: deptData } = useGetDepartmentList({ page: 1, per_page: 500 });

  const createMutation = useDesignationCreateMutation();
  const updateMutation = useDesignationUpdateMutation();
  const deleteMutation = useDesignationDeleteMutation();

  /* ===================== DROPDOWN OPTIONS ===================== */
  const companyOptions = useMemo(() => 
    companyData?.data.map((c) => ({ value: c.id.toString(), label: c.company_name })) || [], 
  [companyData]);

  const branchOptions = useMemo(() => {
    if (!branchData?.data || !form.company_id) return [];
    return branchData.data
      .filter((b) => b.company_id.toString() === form.company_id)
      .map((b) => ({ value: b.id.toString(), label: b.name }));
  }, [branchData, form.company_id]);

  const departmentOptions = useMemo(() => {
    if (!deptData?.data || !form.branch_id) return [];
    return deptData.data
      .filter((d) => d.branch_id.toString() === form.branch_id)
      .map((d) => ({ value: d.id.toString(), label: d.name }));
  }, [deptData, form.branch_id]);

  // include temp option labels when editing so the select shows current value
  const mergedCompanyOptions = useMemo(() => {
    const opts = [...companyOptions];
    if (form.company_id && tempOptions.company && !opts.find((o) => o.value === form.company_id)) {
      opts.unshift({ value: form.company_id, label: tempOptions.company });
    }
    return opts;
  }, [companyOptions, form.company_id, tempOptions.company]);

  const mergedBranchOptions = useMemo(() => {
    const opts = [...branchOptions];
    if (form.branch_id && tempOptions.branch && !opts.find((o) => o.value === form.branch_id)) {
      opts.unshift({ value: form.branch_id, label: tempOptions.branch });
    }
    return opts;
  }, [branchOptions, form.branch_id, tempOptions.branch]);

  const mergedDepartmentOptions = useMemo(() => {
    const opts = [...departmentOptions];
    if (form.department_id && tempOptions.department && !opts.find((o) => o.value === form.department_id)) {
      opts.unshift({ value: form.department_id, label: tempOptions.department });
    }
    return opts;
  }, [departmentOptions, form.department_id, tempOptions.department]);

  const focusStyles = {
    input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all",
  };

  /* ===================== HANDLERS ===================== */
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.name.trim() || !form.department_id) return;

    const payload = {
      ...form,
      company_id: form.company_id ? Number(form.company_id) : null,
      // if branch was set as a temporary value (startsWith 'temp-'), send null so backend keeps existing relation
      branch_id: form.branch_id && form.branch_id.toString().startsWith('temp-') ? null : (form.branch_id ? Number(form.branch_id) : null),
      department_id: form.department_id ? Number(form.department_id) : null,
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
    setTempOptions({});
  };

  /* ===================== COLUMNS ===================== */
  const columns: TableColumn<TDesignation>[] = [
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
      render: (row) => row.department?.branch?.name || "N/A" 
    },
    { 
      label: "Department", 
      accessor: "department_id", 
      width: "180px",
      render: (desi) => desi.department?.name || "N/A"
    },
    { label: "Designation", accessor: "name", width: "220px" },
    { label: "Description", accessor: "description", width: "300px" },
    {
      label: "Actions",
      accessor: "id",
      width: "100px",
      align: "center",
            render: (desi) => (
        <div className="flex justify-center gap-2">
          <ActionIcon
            variant="light"
            color="indigo"
            onClick={() => {
                      // If branch_id is missing but department.branch.name exists,
                      // set a temporary branch value so the Select can display a label.
                      const branchValue = desi.branch_id?.toString() || (desi.department?.branch?.name ? `temp-${desi.department_id}` : null);
                      setForm({
                        name: desi.name,
                        description: desi.description || "",
                        company_id: desi.company_id?.toString() || null,
                        branch_id: branchValue,
                        department_id: desi.department_id?.toString() || null,
                      });
                      setTempOptions({
                        company: desi.company?.company_name || null,
                        branch: desi.branch?.name || desi.department?.branch?.name || null,
                        department: desi.department?.name || null,
                      });
                    setSelectedId(desi.id);
                    setAction("update");
            }}
          >
            <AiOutlineEdit size={18} />
          </ActionIcon>
          <ActionIcon color="red" variant="light" onClick={() => setDeleteTarget(desi)}>
            <AiOutlineDelete size={18} />
          </ActionIcon>
        </div>
      ),
    },
  ];

  return (
    <Paper unstyled className={`p-6 mt-5 border rounded-lg shadow-md ${isDark ? "border-[var(--border)] bg-[var(--card)]" : "bg-white border-gray-100"}`}>
      <Box>
        <Modal 
          opened={action !== null} 
          onClose={closeModal} 
          size="lg" 
          centered 
          padding={0} 
          withCloseButton={false}
          styles={{ content: { backgroundColor: isDark ? "rgba(24, 28, 45, 1)" : "#fff", overflow: 'visible' } }}
        >
          <Flex p="md" align="center" justify="space-between" bg="#5F61E6" style={{ borderTopRightRadius: '4px', borderTopLeftRadius: '4px' }}>
            <Text fw={700} color="white">{action === "create" ? "Add Designation" : "Edit Designation"}</Text>
          </Flex>
          
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select 
                label="Company" 
                placeholder="Select Company" 
                required 
                searchable
                data={mergedCompanyOptions} 
                value={form.company_id} 
                onChange={(v) => setForm({...initialForm, company_id: v})} 
                classNames={focusStyles} 
              />
              <Select 
                label="Branch" 
                placeholder="Select Branch" 
                required 
                searchable
                disabled={!form.company_id}
                data={mergedBranchOptions} 
                value={form.branch_id} 
                onChange={(v) => setForm({...form, branch_id: v, department_id: null})} 
                classNames={focusStyles} 
              />
              <Select 
                label="Department" 
                placeholder="Select Department" 
                required 
                searchable
                disabled={!form.branch_id}
                data={mergedDepartmentOptions} 
                value={form.department_id} 
                onChange={(v) => setForm({...form, department_id: v})} 
                classNames={focusStyles} 
                className="md:col-span-2"
              />
              <TextInput 
                label="Designation Name" 
                placeholder="e.g. Software Engineer" 
                required 
                value={form.name} 
                onChange={(e) => setForm({...form, name: e.target.value})} 
                classNames={focusStyles} 
                className="md:col-span-2"
              />
              <Textarea 
                label="Description" 
                placeholder="Brief job description..." 
                minRows={3} 
                value={form.description} 
                onChange={(e) => setForm({...form, description: e.target.value})} 
                classNames={focusStyles} 
                className="md:col-span-2"
              />
            </div>
            
            <Flex justify="end" mt="xl" gap="md">
              <Button variant="subtle" color="gray" onClick={closeModal}>Cancel</Button>
              <Button type="submit" loading={createMutation.isPending || updateMutation.isPending} bg="#5F61E6" px={30}>
                {action === "create" ? "Create" : "Update"}
              </Button>
            </Flex>
          </form>
        </Modal>

        {/* DELETE MODAL */}
        <Modal opened={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove Designation" centered>
          <Text size="sm">Are you sure you want to delete <b>{deleteTarget?.name}</b>?</Text>
          <Flex justify="end" mt="xl" gap="md">
            <Button variant="outline" color="gray" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button color="red" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget!.id, { onSuccess: () => setDeleteTarget(null) })}>Confirm</Button>
          </Flex>
        </Modal>

        <TableHeader
          label="Designations"
          subtitle="Manage employee designations and their details"
          icon={<AiOutlineIdcard size={24} />}
          searchInputProps={{
            value: searchQuery,
            onChange: (e) => { setSearchQuery(e.currentTarget.value); setPage(1); },
            placeholder: "Search designations...",
          }}
          rightSection={<Button onClick={() => setAction("create")} leftSection={<AiOutlinePlus />} bg="#5F61E6">Add Designation</Button>}
        />

        <Box mt="md">
          <AUTable loading={isLoading} selectable={false} columns={columns} data={desiData?.data ?? []} />
          {desiData && desiData.total > 10 && (
            <Group justify="flex-end" mt="xl">
              <Pagination total={Math.ceil(desiData.total / 10)} value={page} onChange={setPage} color="#5F61E6" />
            </Group>
          )}
        </Box>
      </Box>
    </Paper>
  );
}
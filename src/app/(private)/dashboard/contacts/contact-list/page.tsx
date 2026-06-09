"use client";

import React, { useState } from "react";
import {
  Paper,
  Box,
  Text,
  Flex,
  Button,
  Group,
  Select,
  Pagination,
  ActionIcon,
  Modal,
  Stack,
  TextInput,
  SimpleGrid,
  Textarea,
  Badge,
  Checkbox,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useDebouncedValue } from "@mantine/hooks";
import {
  AiOutlineUserAdd,
  AiOutlineEdit,
  AiOutlineDelete,
  AiOutlineTeam,
  AiOutlineFilter,
} from "react-icons/ai";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";

import {
  useGetContacts,
  useCreateContactMutation,
  useUpdateContactMutation,
  useDeleteContactMutation,
  Contact,
} from "@/lib/api/contact.api";
import { useGetCompanyList } from "@/lib/api/company.api";
import {
  useGetBranches,
  useGetDepartments,
  useGetDesignations,
} from "@/lib/api/filter.api";
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useThemeStore } from "@/store/theme-store";
import { FaRegFileLines } from "react-icons/fa6";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth-store";


// 1. STRICTOR FORM INTERFACE
interface ContactForm {
  name: string;
  email: string;
  phone_number: string;
  employee_code: string;
  address: string;
  company_id: string | null;
  branch_id: string | null;
  department_id: string | null;
  designation_id: string | null;
  date_of_birth: Date | null; // Strictly Date for Mantine
  date_of_joining: Date | null; // Strictly Date for Mantine
  status: string;
}

export default function ContactManagementPage() {
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";
  const router = useRouter();

  /* ===================== FILTER STATES ===================== */
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  const [filterCompany, setFilterCompany] = useState<string | null>(null);
  const [filterBranch, setFilterBranch] = useState<string | null>(null);
  const [filterDept, setFilterDept] = useState<string | null>(null);
  const [filterDesig, setFilterDesig] = useState<string | null>(null);

  /* ===================== FORM STATES ===================== */
  const [action, setAction] = useState<null | "create" | "update">(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const initialForm: ContactForm = {
    name: "",
    email: "",
    phone_number: "",
    employee_code: "",
    address: "",
    company_id: null,
    branch_id: null,
    department_id: null,
    designation_id: null,
    date_of_birth: null,
    date_of_joining: null,
    status: "1",
  };

  const [form, setForm] = useState<ContactForm>(initialForm);

  /* ===================== API CALLS ===================== */
  const { data: contactRes, isLoading, refetch } = useGetContacts({
    page,
    search: debouncedSearch || undefined,
    company_id: filterCompany,
    branch_id: filterBranch,
    department_id: filterDept,
    designation_id: filterDesig,
  });

  const { data: companies } = useGetCompanyList({ page: 1, per_page: 100 });
  const { data: branches } = useGetBranches({ company_id: filterCompany });
  const { data: departments } = useGetDepartments({
    company_id: filterCompany,
    branch_id: filterBranch,
  });
  const { data: designations } = useGetDesignations({
    company_id: filterCompany,
    branch_id: filterBranch,
    department_id: filterDept,
  });

  const { data: modalBranches } = useGetBranches({
    company_id: form.company_id,
  });
  const { data: modalDepts } = useGetDepartments({
    company_id: form.company_id,
    branch_id: form.branch_id,
  });
  const { data: modalDesigs } = useGetDesignations({
    company_id: form.company_id,
    branch_id: form.branch_id,
    department_id: form.department_id,
  });

  const createMutation = useCreateContactMutation();
  const updateMutation = useUpdateContactMutation();
  const deleteMutation = useDeleteContactMutation();

  /* ===================== MAPPINGS ===================== */
  const companyOptions =
    companies?.data.map((c) => ({
      value: c.id.toString(),
      label: c.company_name,
    })) || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mBranchOptions =
    modalBranches?.map((b: any) => ({
      value: b.id.toString(),
      label: b.name,
    })) || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mDeptOptions =
    modalDepts?.map((d: any) => ({ value: d.id.toString(), label: d.name })) ||
    [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mDesigOptions =
    modalDesigs?.map((d: any) => ({ value: d.id.toString(), label: d.name })) ||
    [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const branchOptions =
    branches?.map((b: any) => ({ value: b.id.toString(), label: b.name })) ||
    [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const deptOptions =
    departments?.map((d: any) => ({ value: d.id.toString(), label: d.name })) ||
    [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const desigOptions =
    designations?.map((d: any) => ({
      value: d.id.toString(),
      label: d.name,
    })) || [];

  const focusStyles = {
    input:
      "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all",
  };

  /* ===================== HANDLERS ===================== */
  const resetFilters = () => {
    setFilterCompany(null);
    setFilterBranch(null);
    setFilterDept(null);
    setFilterDesig(null);
    setPage(1);
  };

  const closeModal = () => {
    setAction(null);
    setSelectedId(null);
    setForm(initialForm);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 2. CONVERT DATES BACK TO STRINGS FOR API
    const payload = {
      ...form,
      photo: "https://example.com/photo.jpg",
      date_of_birth:
        form.date_of_birth instanceof Date
          ? form.date_of_birth.toISOString().split("T")[0]
          : null,
      date_of_joining:
        form.date_of_joining instanceof Date
          ? form.date_of_joining.toISOString().split("T")[0]
          : null,
      company_id: form.company_id ? Number(form.company_id) : null,
      branch_id: form.branch_id ? Number(form.branch_id) : null,
      department_id: form.department_id ? Number(form.department_id) : null,
      designation_id: form.designation_id ? Number(form.designation_id) : null,
      status: Number(form.status),
      created_by: 1,
      updated_by: 1,
    };

    const mutationParams = {
      onSuccess: () => {
        notifications.show({
          title: "Success",
          message: `Contact ${action === "create" ? "created" : "updated"} successfully`,
          color: "green",
        });
        closeModal();
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onError: (err: any) =>
        notifications.show({
          title: "Error",
          message: err.response?.data?.message || "Operation failed",
          color: "red",
        }),
    };

    if (action === "create") {
      createMutation.mutate(payload, mutationParams);
    } else if (action === "update" && selectedId) {
      updateMutation.mutate({ id: selectedId, payload }, mutationParams);
    }
  };

  const [selectedRows, setSelectedRows] = useState<Contact[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isGlobalSelectAll, setIsGlobalSelectAll] = useState(false);
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());

  // Get current page contacts
  const currentPageContacts = contactRes?.data?.data || [];
  const totalContacts = contactRes?.data?.total || 0;

  // Check if all contacts across all pages are selected (global select all mode)
  const isAllSelected: boolean = isGlobalSelectAll;

  const handleSelectAll = (): void => {
    if (isGlobalSelectAll) {
      // Deselect all contacts globally
      setIsGlobalSelectAll(false);
      setSelectedRows([]);
      setDeselectedIds(new Set());
    } else {
      // Select all contacts globally
      setIsGlobalSelectAll(true);
      setSelectedRows(currentPageContacts);
      setDeselectedIds(new Set());
    }
  };

  // Update selected rows when page changes in global select all mode
  React.useEffect(() => {
    if (isGlobalSelectAll) {
      setSelectedRows((prev) => {
        const prevIds = new Set(prev.map((p) => p.id));
        const newContacts = currentPageContacts.filter(
          (c: Contact) => !prevIds.has(c.id),
        );
        return [...prev, ...newContacts];
      });
    }
  }, [page, isGlobalSelectAll, contactRes?.data?.data]);

  const isSelected = (id: number): boolean => {
    if (isGlobalSelectAll) {
      return !deselectedIds.has(id);
    }
    return selectedRows.some((item) => item.id === id);
  };

  const handleSelect = (row: Contact): void => {
    if (isGlobalSelectAll) {
      // In global select all mode, toggle deselected state
      setDeselectedIds((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(row.id)) {
          newSet.delete(row.id);
        } else {
          newSet.add(row.id);
        }
        return newSet;
      });
    } else {
      // Normal mode
      setSelectedRows((prev) => {
        const exists = prev.some((item) => item.id === row.id);

        if (exists) {
          return prev.filter((item) => item.id !== row.id);
        } else {
          return [...prev, row];
        }
      });
    }
  };
  

  const token = useAuthStore.getState().accessToken;

  // Calculate the actual selection count for display and delete
  const getSelectionCount = (): number => {
    if (isGlobalSelectAll) {
      return totalContacts - deselectedIds.size;
    }
    return selectedRows.length;
  };

  const handleDelete = (): void => {
    if (getSelectionCount() === 0) return;

    setIsDeleteModalOpen(true);
  };

  const bulkDeleteContacts = async (ids: number[]) => {
    return await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/contacts/bulk-destroy`,
      {
        ids,
      },
       {
      headers: {
        Authorization: `Bearer ${token}`, // 🔥 MUST
        Accept: "application/json",
      },
    }
    );
  };

  const bulkDeleteMutation = useMutation({  
    mutationFn: (ids: number[]) => bulkDeleteContacts(ids),
    onSuccess: () => {
      setSelectedRows([]);
      setIsGlobalSelectAll(false);
      setDeselectedIds(new Set());
      setIsDeleteModalOpen(false);
      refetch();
    },
    onError: (error) => {
      console.error("Delete failed", error);
    },
  });

  // Fetch all contact IDs matching current filters (for global delete)
  const fetchAllContactIds = async (): Promise<number[]> => {
    const allIds: number[] = [];
    let currentPage = 1;
    let lastPage = 1;

    const filters = {
      search: debouncedSearch || undefined,
      company_id: filterCompany,
      branch_id: filterBranch,
      department_id: filterDept,
      designation_id: filterDesig,
      per_page: 100, // Fetch more per page to reduce API calls
    };

    do {
      const { data } = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/contacts/get`,
        {
          params: { ...filters, page: currentPage },
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (data?.data?.data) {
        allIds.push(...data.data.data.map((c: Contact) => c.id));
        lastPage = data.data.last_page || 1;
      }
      currentPage++;
    } while (currentPage <= lastPage);

    return allIds;
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    let ids: number[];
    if (isGlobalSelectAll) {
      // Fetch all contact IDs matching filters, then remove deselected ones
      const allIds = await fetchAllContactIds();
      ids = allIds.filter((id) => !deselectedIds.has(id));
    } else {
      ids = selectedRows.map((item) => item.id);
    }
    bulkDeleteMutation.mutate(ids, {
      onSettled: () => setIsDeleting(false),
    });
  };

  const columns: TableColumn<Contact>[] = [
    {
      label: (
        <div className="flex items-center gap-3">
          <Checkbox
            color="indigo"
            onChange={handleSelectAll}
            checked={isAllSelected}
          /> 
        </div>
      ),
      accessor: "select" as string,
      width: "50px",
      render: (row: Contact) => (
        <Checkbox
          color="indigo"
          checked={isSelected(row.id)}
          onChange={() => handleSelect(row)}
        />
      ),
    },
    { label: "Code", accessor: "code", width: "120px" },
    { label: "Employee Code", accessor: "employee_code" },
    { label: "Name", accessor: "name", width: "180px" },
    { label: "Email", accessor: "email", width: "220px" },
    { label: "Phone Number", accessor: "phone_number" },
    {
      label: "Company",
      accessor: "company_id",
      render: (row) => row.company?.company_name || "N/A",
    },
    {
      label: "Branch",
      accessor: "branch_id",
      render: (row) => row.branch?.name || "N/A",
    },
    {
      label: "Department",
      accessor: "department_id",
      render: (row) => row.department?.name || "N/A",
    },
    {
      label: "Designation",
      accessor: "designation_id",
      render: (row) => row.designation?.name || "N/A",
    },
    {
      label: "Status",
      accessor: "status",
      width: "120px",
      align: "left",
      render: (row) => {
        // Map the numeric strings to human-readable labels and colors
        const statusConfig: Record<string, { label: string; color: string }> = {
          "1": { label: "Active", color: "teal" },
          "0": { label: "Inactive", color: "red" },
        };

        // Convert to string to ensure it matches the keys above
        const currentStatus = String(row.status);
        const config = statusConfig[currentStatus] || {
          label: "Unknown",
          color: "gray",
        };

        return (
          <Badge
            variant="light"
            color={config.color}
            size="sm"
            radius="sm"
            pt={2} // Minor padding adjustment for alignment
          >
            {config.label}
          </Badge>
        );
      },
    },
    {
      label: "Actions",
      accessor: "id",
      width: "100px",
      align: "center",
      render: (row) => (
        <Group gap={8} justify="center">
          <ActionIcon
            variant="light"
            color="indigo"
            onClick={() => {
              setSelectedId(row.id);
              const editData: ContactForm = {
                name: row.name || "",
                email: row.email || "",
                phone_number: row.phone_number || "",
                employee_code: row.employee_code || "",
                address: row.address || "",
                company_id: row.company_id?.toString() || null,
                branch_id: row.branch_id?.toString() || null,
                department_id: row.department_id?.toString() || null,
                designation_id: row.designation_id?.toString() || null,
                status: row.status?.toString() || "1",
                date_of_birth: row.date_of_birth
                  ? new Date(row.date_of_birth)
                  : null,
                date_of_joining: row.date_of_joining
                  ? new Date(row.date_of_joining)
                  : null,
              };
              setForm(editData);
              setAction("update");
            }}
          >
            <AiOutlineEdit size={18} />
          </ActionIcon>
          <ActionIcon
            variant="light"
            color="red"
            onClick={() => setDeleteTarget(row)}
          >
            <AiOutlineDelete size={18} />
          </ActionIcon>
        </Group>
      ),
    },
  ];

  return (
    <Stack gap="md" mt={20}>
      <Paper
        p="md"
        radius="md"
        withBorder
        className={
          isDark
            ? "bg-[var(--card)] border-[var(--border)]"
            : "bg-white shadow-sm"
        }
      >
        <Flex align="center" gap="xs" mb="sm">
          <AiOutlineFilter color="#5F61E6" />
          <Text fw={600} size="sm">
            Quick Search Filters
          </Text>
        </Flex>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 5 }} spacing="md">
          <Select
            label="Company"
            searchable
            clearable
            data={companyOptions}
            value={filterCompany}
            onChange={(val) => {
              setFilterCompany(val);
              setFilterBranch(null);
              setFilterDept(null);
              setFilterDesig(null);
              setPage(1);
            }}
            classNames={focusStyles}
          />
          <Select
            label="Branch"
            searchable
            clearable
            data={branchOptions}
            value={filterBranch}
            disabled={!filterCompany}
            onChange={(val) => {
              setFilterBranch(val);
              setFilterDept(null);
              setFilterDesig(null);
              setPage(1);
            }}
            classNames={focusStyles}
          />
          <Select
            label="Department"
            searchable
            clearable
            data={deptOptions}
            value={filterDept}
            disabled={!filterBranch}
            onChange={(val) => {
              setFilterDept(val);
              setFilterDesig(null);
              setPage(1);
            }}
            classNames={focusStyles}
          />
          <Select
            label="Designation"
            searchable
            clearable
            data={desigOptions}
            value={filterDesig}
            disabled={!filterDept}
            onChange={(val) => {
              setFilterDesig(val);
              setPage(1);
            }}
            classNames={focusStyles}
          />
          <Button
            variant="light"
            color="red"
            className="mt-0 sm:mt-0 md:mt-0 lg:mt-6"
            onClick={resetFilters}
          >
            Reset
          </Button>
        </SimpleGrid>
      </Paper>

      <Modal
        withCloseButton={false}
        opened={action !== null}
        onClose={closeModal}
        size="70%"
        centered
        padding={0}
      >
        <Flex
          mb={16}
          align={"center"}
          justify={"space-between"}
          className="px-4 py-5"
          style={{
            background: "#5F61E6",
            borderTopRightRadius: "5px",
            borderTopLeftRadius: "5px",
          }}
        >
          <Text fw={700} size="sm" color="white">
            {action === "create" ? "Add New Contact" : "Update Contact Record"}
          </Text>
          <ActionIcon variant="transparent" color="white" onClick={closeModal}>
            ✕
          </ActionIcon>
        </Flex>

        <div className="px-6 pb-8">
          <form onSubmit={handleSubmit}>
            <SimpleGrid cols={3} spacing="md">
              <TextInput
                label="Full Name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                classNames={focusStyles}
              />
              <TextInput
                label="Email Address"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                classNames={focusStyles}
              />
              <TextInput
                label="Phone Number"
                required
                maxLength={14}
                minLength={11}
                value={form.phone_number}
                // onChange={(e) => setForm({...form, phone_number: e.target.value})}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || /^[0-9+]+$/.test(val)) {
                    setForm({ ...form, phone_number: val });
                  }
                }}
                classNames={focusStyles}
              />
              <Select
                label="Company"
                required
                searchable
                clearable
                data={companyOptions}
                value={form.company_id}
                onChange={(val) =>
                  setForm({
                    ...form,
                    company_id: val,
                    branch_id: null,
                    department_id: null,
                    designation_id: null,
                  })
                }
                classNames={focusStyles}
              />
              <Select
                label="Branch"
                searchable
                clearable
                data={mBranchOptions}
                value={form.branch_id}
                disabled={!form.company_id}
                onChange={(val) =>
                  setForm({
                    ...form,
                    branch_id: val,
                    department_id: null,
                    designation_id: null,
                  })
                }
                classNames={focusStyles}
              />
              <Select
                label="Department"
                searchable
                clearable
                data={mDeptOptions}
                value={form.department_id}
                disabled={!form.branch_id}
                onChange={(val) =>
                  setForm({ ...form, department_id: val, designation_id: null })
                }
                classNames={focusStyles}
              />
              <Select
                label="Designation"
                searchable
                clearable
                data={mDesigOptions}
                value={form.designation_id}
                disabled={!form.department_id}
                onChange={(val) => setForm({ ...form, designation_id: val })}
                classNames={focusStyles}
              />

              <TextInput
                label="Employee Code"
                value={form.employee_code}
                onChange={(e) =>
                  setForm({ ...form, employee_code: e.target.value })
                }
                classNames={focusStyles}
              />
              <Select
                label="Status"
                data={[
                  { value: "1", label: "Active" },
                  { value: "0", label: "Inactive" },
                ]}
                value={form.status}
                onChange={(val) => setForm({ ...form, status: val || "1" })}
                classNames={focusStyles}
              />

              {/* 4. EXPLICIT PARAMETER TYPING FOR ONCHANGE */}
              <DateInput
                label="Date of Birth"
                // Force the value to be treated as Date | null
                value={form.date_of_birth as Date | null}
                // Use 'any' for the incoming value to stop the String vs Date argument
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onChange={(val: any) =>
                  setForm({ ...form, date_of_birth: val })
                }
                clearable
                classNames={focusStyles}
              />

              <DateInput
                label="Date of Joining"
                value={form.date_of_joining as Date | null}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onChange={(val: any) =>
                  setForm({ ...form, date_of_joining: val })
                }
                clearable
                classNames={focusStyles}
              />
            </SimpleGrid>

            <Textarea
              label="Home Address"
              mt="md"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              classNames={focusStyles}
            />

            <Flex justify="end" mt="xl" gap="md">
              <Button variant="outline" color="gray" onClick={closeModal}>
                Cancel
              </Button>
              <Button
                type="submit"
                bg="#5F61E6"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                Save
              </Button>
            </Flex>
          </form>
        </div>
      </Modal>

      <Paper
        unstyled
        className={`p-6 border rounded-lg ${isDark ? "bg-[var(--card)] border-[var(--border)]" : "bg-white border-gray-100 shadow-sm"}`}
      >
        <TableHeader
          label="Contact Management"
          icon={<AiOutlineTeam size={24} />}
          searchInputProps={{
            value: searchQuery,
            onChange: (e) => {
              setSearchQuery(e.currentTarget.value);
              setPage(1);
            },
            placeholder: "Search...",
          }}
          rightSection={
            <div>
              {getSelectionCount() > 0 && (
            <Button className="mr-2" color="red" onClick={handleDelete}>
              Delete ({getSelectionCount()})
            </Button>
          )}
              <Button
                className="mr-2"
                variant="subtle"
                onClick={() => router.push("/dashboard/batch-management/list")}
                leftSection={<FaRegFileLines />}
                bg="#f9f9f9"
                color="#333"
                style={{
                  border: "1px solid #e0e0e0",
                }}
              >
                Batch Import List
              </Button>
              <Button
                onClick={() => setAction("create")}
                leftSection={<AiOutlineUserAdd />}
                bg="#5F61E6"
              >
                Add Contact
              </Button>
            </div>
          }
        />
        <Box mt="md">
          <AUTable
            loading={isLoading}
            columns={columns}
            data={contactRes?.data?.data ?? []}
            selectable={false}
          />
          {contactRes?.data &&
            contactRes.data.total > contactRes.data.per_page && (
              <Group justify="flex-end" mt="xl">
                <Pagination
                  total={contactRes.data.last_page}
                  value={page}
                  onChange={setPage}
                  color="#5F61E6"
                />
              </Group>
            )}
        </Box>

        <Modal
          withCloseButton={false}
          opened={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          centered
          padding={0}
        >
          <Flex
            mb={16}
            align={"center"}
            justify={"space-between"}
            className="px-4 py-5"
            style={{
              background: "#5F61E6",
              borderTopRightRadius: "5px",
              borderTopLeftRadius: "5px",
            }}
          >
            <Text fw={700} size="sm" color="white">
              Delete <b>{deleteTarget?.name}</b>?
            </Text>
            <ActionIcon
              variant="transparent"
              color="white"
              onClick={() => setDeleteTarget(null)}
            >
              ✕
            </ActionIcon>
          </Flex>
          <Flex justify="end" mt="xl" gap="md" p="md">
            <Button
              variant="outline"
              color="gray"
              onClick={() => setDeleteTarget(null)}
            >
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
              Confirm
            </Button>
          </Flex>
        </Modal>

        <Modal
          withCloseButton={false}
          opened={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          centered
          padding={0}
        >
          <Flex
            mb={16}
            align="center"
            justify="space-between"
            className="px-4 py-5"
            style={{
              background: "#5F61E6",
              borderTopRightRadius: "5px",
              borderTopLeftRadius: "5px",
            }}
          >
            <Text fw={700} size="sm" color="white">
              Delete {getSelectionCount()} item(s)?
            </Text>

            <ActionIcon
              variant="transparent"
              color="white"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              ✕
            </ActionIcon>
          </Flex>
          <h5 className="px-3 text-sm">This action cannot be undone.</h5>

          <Flex justify="end" mt="xl" gap="md" p="md">
            <Button
              variant="outline"
              color="gray"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>

            <Button
              color="red"
              loading={isDeleting}
              onClick={handleConfirmDelete}
            >
              Confirm
            </Button>
          </Flex>
        </Modal>
      </Paper>
    </Stack>
  );
}

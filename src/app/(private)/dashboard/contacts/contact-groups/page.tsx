"use client";

import { useState } from "react";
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
  Textarea,
  Select,
  MultiSelect,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
  AiOutlineTeam,
} from "react-icons/ai";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useThemeStore } from "@/store/theme-store";

// API HOOKS
import {
  useGetContactGroupList,
  useContactGroupCreateMutation,
  useContactGroupUpdateMutation,
  useContactGroupDeleteMutation,
  TContactGroup,
} from "@/lib/api/contact-group.api";
import { useGetCompanyList } from "@/lib/api/company.api"; 
import { useGetContactsList } from "@/lib/api/contact.api";

export default function ContactGroupManagementPage() {
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";

  /* ===================== STATE ===================== */
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  const [action, setAction] = useState<null | "create" | "update">(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TContactGroup | null>(null);

  const initialForm = {
    name: "",
    description: "",
    status: "active",
    company_id: null as string | null,
    contact_ids: [] as string[],
  };

  const [form, setForm] = useState(initialForm);

  /* ===================== API CALLS ===================== */
  const { data, isLoading } = useGetContactGroupList({
    page,
    per_page: 10,
    search: debouncedSearch,
  });

  const { data: companies } = useGetCompanyList({ page: 1, per_page: 100 });
  
  // Use pagination object from your API response
  const { data: contactsData } = useGetContactsList({ page: 1, per_page: 1000 });

  const createMutation = useContactGroupCreateMutation();
  const updateMutation = useContactGroupUpdateMutation();
  const deleteMutation = useContactGroupDeleteMutation();

  /* ===================== DATA MAPPING ===================== */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const companyOptions = companies?.data?.map((c: any) => ({
    value: String(c.id),
    label: c.company_name,
  })) || [];

  // Important: contactsData.data is the actual array based on your JSON response
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const contactOptions = contactsData?.data?.map((c: any) => ({
    value: String(c.id),
    label: `${c.name} (${c.email})`,
  })) || [];

  /* ===================== HANDLERS ===================== */
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.name.trim()) return;

    const payload = {
      name: form.name,
      description: form.description,
      status: form.status,
      company_id: form.company_id ? Number(form.company_id) : null,
      contacts: form.contact_ids.map((id) => ({
        contact_id: Number(id),
      })),
    };

    if (action === "create") {
      createMutation.mutate(payload, { onSuccess: closeModal });
    } else if (action === "update" && selectedId) {
      updateMutation.mutate(
        { id: selectedId, payload },
        { onSuccess: closeModal }
      );
    }
  };

  const handleDelete = () => {
    if (deleteTarget) {
        deleteMutation.mutate(deleteTarget.id, {
        onSuccess: () => {
            setDeleteTarget(null); // Close modal on success
        },
        });
    }
};

  const closeModal = () => {
    setAction(null);
    setSelectedId(null);
    setForm(initialForm);
  };

  /* ===================== TABLE COLUMNS ===================== */
  const columns: TableColumn<TContactGroup>[] = [
    { label: "Group Name", accessor: "name", width: "200px" },
    {
        label: "Company",
        accessor: "company_id",
        width: "200px",
        render: (row) => row.company?.company_name || "-",
    },
    {
      label: "Contacts",
      accessor: "contacts_count",
      width: "120px",
      align: "center",
    },
    {
      label: "Status",
      accessor: "status",
      width: "120px",
      render: (row) => (
        <span
          className={`px-2 py-1 rounded text-xs uppercase font-bold ${
            row.status === "active"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-600"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      label: "Actions",
      accessor: "id",
      width: "100px",
      align: "center",
      render: (group) => (
        <div className="flex justify-center gap-2">
          <ActionIcon
            variant="light"
            color="indigo"
            onClick={() => {
              setForm({
                name: group.name,
                description: group.description || "",
                status: group.status,
                company_id: group.company_id ? String(group.company_id) : null,
                contact_ids: group.contacts?.map((c) => String(c.id)) || [],
              });
              setSelectedId(group.id);
              setAction("update");
            }}
          >
            <AiOutlineEdit size={18} />
          </ActionIcon>

          <ActionIcon
            color="red"
            variant="light"
            onClick={() => setDeleteTarget(group)}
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
      className={`p-6 mt-5 border rounded-lg shadow-sm ${
        isDark ? "bg-[#1A1B1E] border-gray-800" : "bg-white border-gray-200"
      }`}
    >
      <Modal
        withCloseButton={false}
        opened={action !== null}
        onClose={closeModal}
        centered
        size="lg"
        padding={0}
      >
        <Flex mb={16} align={"center"} justify={"space-between"} className="px-4 py-5" style={{ background: "#5F61E6", borderTopRightRadius: "5px", borderTopLeftRadius: "5px" }}>
            <Text fw={700} size="sm" color="white">{action === "create" ? "Add Contact Group" : "Edit Contact Group"}</Text>
            <ActionIcon variant="transparent" color="white" onClick={closeModal}>✕</ActionIcon>
        </Flex>
        <div className="px-6 pb-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Select
              label="Company"
              placeholder="Select a company"
              data={companyOptions}
              value={form.company_id}
              onChange={(val) => setForm({ ...form, company_id: val })}
              searchable
              clearable
              required
            />

            <TextInput
              label="Group Name"
              placeholder="e.g. Marketing Team"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <MultiSelect
              label="Contacts"
              placeholder="Search and select contacts"
              data={contactOptions}
              value={form.contact_ids}
              onChange={(val) => setForm({ ...form, contact_ids: val })}
              searchable
              nothingFoundMessage="No contacts found"
              maxDropdownHeight={200}
            />

            <Select
              label="Status"
              data={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
              value={form.status}
              onChange={(value) =>
                setForm({ ...form, status: value || "active" })
              }
            />

            <Textarea
              label="Description"
              placeholder="Purpose of this group..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
            />

            <Flex justify="end" mt="xl" gap="md">
              <Button variant="outline" color="gray" onClick={closeModal}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={createMutation.isPending || updateMutation.isPending}
                bg="#5F61E6"
              >
                {action === "create" ? "Create Group" : "Save Changes"}
              </Button>
            </Flex>
          </form>
        </div>
      </Modal>

      <Modal
        withCloseButton={false}
        opened={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        centered
        radius="md"
        padding={0}
        >
          <Flex mb={16} align={"center"} justify={"space-between"} className="px-4 py-5" style={{ background: "#5F61E6", borderTopRightRadius: "5px", borderTopLeftRadius: "5px" }}>
            <Text fw={700} size="sm" color="white">Are you sure you want to delete the group <b>{deleteTarget?.name}</b>?</Text>
            <ActionIcon variant="transparent" color="white" onClick={() => setDeleteTarget(null)}>✕</ActionIcon>
        </Flex>
        <Box p="md">

            <Flex justify="end" gap="md">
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
                onClick={handleDelete}
            >
                Confirm Delete
            </Button>
            </Flex>
        </Box>
      </Modal>

      <TableHeader
        label="Contact Group Management"
        icon={<AiOutlineTeam size={24} />}
        searchInputProps={{
          value: searchQuery,
          onChange: (e) => {
            setSearchQuery(e.currentTarget.value);
            setPage(1);
          },
          placeholder: "Search groups...",
        }}
        rightSection={
          <Button
            onClick={() => setAction("create")}
            leftSection={<AiOutlinePlus />}
            bg="#5F61E6"
          >
            Add Group
          </Button>
        }
      />

      <Box mt="md">
        <AUTable
          loading={isLoading}
          selectable={false}
          columns={columns}
          data={data?.data ?? []}
        />

        {data && Math.ceil(data.total / 10) > 1 && (
          <Group justify="flex-end" mt="xl">
            <Pagination
              total={Math.ceil(data.total / 10)}
              value={page}
              onChange={setPage}
              color="#5F61E6"
            />
          </Group>
        )}
      </Box>
    </Paper>
  );
}
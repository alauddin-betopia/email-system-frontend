"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import {
  useGetRoleList,
  TRole,
} from "@/lib/api/role.api";
import { useThemeStore } from "@/store/theme-store";
import {
  ActionIcon,
  Box,
  Modal,
  Paper,
  Pagination,
  Group,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useState } from "react";
import {
  AiOutlineEdit,
  AiOutlineUserAdd,
} from "react-icons/ai";
import RolePermissionManager from "./RolePermissionManager";

export default function RoleManagementPage() {
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  const [action, setAction] =
    useState<null | "create" | "update" | "permissions">(null);
  const [selected, setSelected] = useState<TRole | null>(null);

  const { data, isLoading } = useGetRoleList({
    page,
    per_page: 10,
    search: debouncedSearch,
  });

  const closeModal = () => {
    setAction(null);
    setSelected(null);
  };

  const columns: TableColumn<TRole>[] = [
    { label: "Role Name", accessor: "name", width: "250px" },
    // { label: "Guard", accessor: "guard_name", width: "120px" },
    {
      label: "Actions",
      accessor: "id",
      align: "right",
      width: "250px",
      render(role) {
        return (
          <div className="flex justify-between gap-2">
            <ActionIcon
              variant="subtle" 
              color="indigo"
              onClick={() => {
                setSelected(role);
                setAction("permissions");
              }}
            >
              <AiOutlineEdit size={18} />
            </ActionIcon>
          </div>
        );
      },
    },
  ];

  return (
    <Paper
      unstyled
      className={`p-6 mt-5 border shadow-sm rounded-lg ${
        isDark
          ? "border-[var(--border)] bg-[var(--card)] border-gray-800"
          : "bg-white border-gray-200"
      }`}
    >
      <Box>
        {/* ROLE PERMISSIONS MODAL */}
        <Modal
          withCloseButton={false}
          opened={action === "permissions"}
          onClose={closeModal}
          size="80%"
          centered
          radius="lg"
        //   padding="xl"
          overlayProps={{ backgroundOpacity: 0.55, blur: 3 }}

          padding={0}
            styles={{
                content: {
                    backgroundColor: isDark ? "rgba(24, 28, 45, 0.8)" : "#fff",
                    backdropFilter: isDark ? "blur(20px)" : "none",
                    overflow: 'visible', // Changed to visible so glow can bleed out slightly
                    position: 'relative',
                },
                body: {
                    padding: 0,
                },
            }}
        >
          {selected && (
            <RolePermissionManager role={selected} onClose={closeModal} />
          )}
        </Modal>

        <TableHeader
          label="Role Permissions"
          subtitle="Manage roles and their permissions."
          icon={<AiOutlineUserAdd size={24} />}
          searchInputProps={{
            value: searchQuery,
            onChange: (e) =>
              setSearchQuery(e.currentTarget.value),
            placeholder: "Search roles...",
          }}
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
              />
            </Group>
          )}
        </Box>
      </Box>
    </Paper>
  );
}

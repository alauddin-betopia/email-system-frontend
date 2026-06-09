"use client";

import React, { useState, useRef } from "react";
import {
  Box,
  Button,
  Paper,
  Stack,
  Text,
  Group,
  Select,
  SimpleGrid,
  Divider,
  Textarea,
  ThemeIcon,
  ScrollArea,
  Table,
  Badge,
  Alert,
  LoadingOverlay,
  Loader,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { AiOutlineUpload, AiOutlineFileExcel, AiOutlineArrowLeft } from "react-icons/ai";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle, Copy } from "lucide-react";

// API Hooks from your project
import { useGetCompanyList } from "@/lib/api/company.api";
import { useGetBranches, useGetDepartments, useGetDesignations } from "@/lib/api/filter.api";

interface RowData {
  [key: string]: string;
}

interface ValidationError {
  row: number;
  msg: string;
  field: string;
}

interface DuplicateEntry {
  row: number;
  email: string;
}

export default function BatchImportPage() {
  const router = useRouter();

  // Organization Selection States
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [branchId, setBranchId] = useState<string | null>(null);
  const [deptId, setDeptId] = useState<string | null>(null);
  const [desigId, setDesigId] = useState<string | null>(null);

  // Excel Parser States
  const [rawData, setRawData] = useState("");
  const [jsonData, setJsonData] = useState<RowData[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateEntry[]>([]);
  const [highlightedRow, setHighlightedRow] = useState<number | null>(null);
  const [isPasting, setIsPasting] = useState(false);

  const tableRowRefs = useRef<(HTMLTableRowElement | null)[]>([]);

  /* ===================== API DATA FETCHING ===================== */
  const { data: companies } = useGetCompanyList({ page: 1, per_page: 100 });
  const { data: branches } = useGetBranches({ company_id: companyId });
  const { data: departments } = useGetDepartments({ company_id: companyId, branch_id: branchId });
  const { data: designations } = useGetDesignations({ company_id: companyId, branch_id: branchId, department_id: deptId });

  /* ===================== MAPPINGS ===================== */
  const companyOptions = companies?.data.map(c => ({ value: c.id.toString(), label: c.company_name })) || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const branchOptions = branches?.map((b: any) => ({ value: b.id.toString(), label: b.name })) || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const deptOptions = departments?.map((d: any) => ({ value: d.id.toString(), label: d.name })) || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const desigOptions = designations?.map((d: any) => ({ value: d.id.toString(), label: d.name })) || [];

  const focusStyles = { input: "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all" };

  /* ===================== EXCEL PARSER FUNCTIONS ===================== */
  const parseData = (text: string) => {
    if (!text.trim()) {
      setJsonData([]);
      setErrors([]);
      setDuplicates([]);
      return;
    }

    const lines = text.trim().split("\n");
    const rows = lines.map((line) => line.split("\t"));
    const firstRow = rows[0];

    const hasHeader = firstRow.some(
      (cell) =>
        cell.toLowerCase().includes("email") ||
        cell.toLowerCase().includes("name"),
    );

    let headers: string[] = [];
    let dataRows: string[][] = [];

    if (hasHeader) {
      headers = firstRow.map((h) => h.trim());
      dataRows = rows.slice(1);
    } else {
      headers = firstRow.map((_, i) => String.fromCharCode(65 + i));
      dataRows = rows;
    }

    const formattedData = dataRows.map((row) => {
      const obj: RowData = {};
      headers.forEach((header, i) => {
        obj[header] = row[i]?.trim() || "";
      });
      return obj;
    });

    updateAndValidate(formattedData);
  };

  const updateAndValidate = (data: RowData[]) => {
    const prevErrorCount = errors.length;
    const prevDuplicateCount = duplicates.length;

    setJsonData(data);
    if (data.length === 0) {
      setErrors([]);
      setDuplicates([]);
      return;
    }

    const headers = Object.keys(data[0]);
    const emailHeader = headers.find((h) => h.toLowerCase().includes("email"));
    const newErrors: ValidationError[] = [];
    const emailMap: { [key: string]: number[] } = {};
    const newDuplicates: DuplicateEntry[] = [];

    if (emailHeader) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      data.forEach((row, index) => {
        const email = row[emailHeader];
        if (email) {
          if (!emailRegex.test(email)) {
            newErrors.push({
              row: index,
              msg: `Invalid: ${email}`,
              field: emailHeader,
            });
          }
          if (!emailMap[email]) emailMap[email] = [];
          emailMap[email].push(index);
        }
      });

      Object.keys(emailMap).forEach((email) => {
        if (emailMap[email].length > 1) {
          emailMap[email].forEach((rowIndex) => {
            newDuplicates.push({ row: rowIndex, email });
          });
        }
      });
    }
    setErrors(newErrors);
    setDuplicates(newDuplicates);

    // Show toast if validation issues were fixed
    const fixedErrors = prevErrorCount - newErrors.length;
    const fixedDuplicates = prevDuplicateCount - newDuplicates.length;

    if (fixedErrors > 0 || fixedDuplicates > 0) {
      const messages: string[] = [];
      if (fixedErrors > 0) messages.push(`${fixedErrors} format error${fixedErrors > 1 ? 's' : ''}`);
      if (fixedDuplicates > 0) messages.push(`${fixedDuplicates} duplicate${fixedDuplicates > 1 ? 's' : ''}`);

      notifications.show({
        title: "Issues Fixed!",
        message: `Fixed: ${messages.join(', ')}`,
        color: "green",
      });
    }
  };

  const handleCellEdit = (rowIndex: number, key: string, value: string) => {
    const updatedData = [...jsonData];
    updatedData[rowIndex][key] = value;
    updateAndValidate(updatedData);
  };

  const scrollToRow = (index: number) => {
    setHighlightedRow(index);
    tableRowRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    setTimeout(() => setHighlightedRow(null), 3000);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(jsonData, null, 2));
    notifications.show({
      title: "Copied!",
      message: "JSON data copied to clipboard",
      color: "green",
    });
  };

  /* ===================== SUBMIT HANDLER (NO API) ===================== */
  const handleSubmit = () => {
    if (!companyId) {
      notifications.show({
        title: "Missing Information",
        message: "Please select a company",
        color: "orange",
      });
      return;
    }

    if (jsonData.length === 0) {
      notifications.show({
        title: "No Data",
        message: "Please paste data in the Excel input field",
        color: "orange",
      });
      return;
    }

    const submissionData = {
      organization: {
        company_id: companyId,
        branch_id: branchId,
        department_id: deptId,
        designation_id: desigId,
      },
      data: jsonData,
      metadata: {
        totalRows: jsonData.length,
        validationErrors: errors.length,
        duplicates: duplicates.length,
      },
    };

    // Console log only - no API call
    console.log("=== BATCH IMPORT SUBMISSION DATA ===");
    console.log(JSON.stringify(submissionData, null, 2));
    console.log("====================================");

    notifications.show({
      title: "Data Ready",
      message: `Prepared ${jsonData.length} rows for import. Check console for details.`,
      color: "green",
    });
  };

  const handleClear = () => {
    setRawData("");
    setJsonData([]);
    setErrors([]);
    setDuplicates([]);
  };

  const headers = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];

  return (
    <Stack gap="md" mt={20}>
      <Paper p="md" radius="md" withBorder className="bg-white shadow-sm">
        {/* Header */}
        <Group justify="space-between" mb="lg">
          <Group gap="sm">
            <ThemeIcon variant="light" color="indigo" size="lg">
              <AiOutlineFileExcel size={20} />
            </ThemeIcon>
            <div>
              <Text fw={700} size="lg">Batch Import Contacts</Text>
              <Text size="xs" c="dimmed">Paste Excel data and configure organization details</Text>
            </div>
          </Group>
          <Button
            variant="subtle"
            leftSection={<AiOutlineArrowLeft size={16} />}
            onClick={() => router.push("/dashboard/batch-management/list")}
          >
            Back to List
          </Button>
        </Group>

        <Stack gap="lg">
          {/* Step 1: Organization Selection */}
          <Paper withBorder p="md" radius="md" bg="gray.0">
            <Text size="sm" fw={600} mb="xs">1. Select Organization Details</Text>
            <SimpleGrid cols={4} spacing="sm">
              <Select
                label="Company"
                placeholder="Select Company"
                data={companyOptions}
                value={companyId}
                onChange={(val) => { setCompanyId(val); setBranchId(null); setDeptId(null); setDesigId(null); }}
                searchable
                classNames={focusStyles}
                required
              />
              <Select
                label="Branch"
                placeholder="Select Branch"
                data={branchOptions}
                value={branchId}
                disabled={!companyId}
                onChange={(val) => { setBranchId(val); setDeptId(null); setDesigId(null); }}
                searchable
                classNames={focusStyles}
              />
              <Select
                label="Department"
                placeholder="Select Department"
                data={deptOptions}
                value={deptId}
                disabled={!branchId}
                onChange={(val) => { setDeptId(val); setDesigId(null); }}
                searchable
                classNames={focusStyles}
              />
              <Select
                label="Designation"
                placeholder="Select Designation"
                data={desigOptions}
                value={desigId}
                disabled={!deptId}
                onChange={setDesigId}
                searchable
                classNames={focusStyles}
              />
            </SimpleGrid>
          </Paper>

          {/* Step 2: Paste Excel Data */}
          <Paper withBorder p="md" radius="md" bg="gray.0">
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={600}>2. Paste Excel Data</Text>
              <Group gap="xs">
                <Button variant="subtle" size="compact-sm" color="gray" onClick={handleClear}>
                  Clear
                </Button>
                <Button
                  variant="subtle"
                  size="compact-sm"
                  color="indigo"
                  leftSection={<Copy size={14} />}
                  onClick={copyToClipboard}
                  disabled={jsonData.length === 0}
                >
                  Copy JSON
                </Button>
              </Group>
            </Group>
            <Box pos="relative">
              <LoadingOverlay visible={isPasting} overlayProps={{ blur: 2 }} loaderProps={{ children: <Loader size="sm" /> }} />
              <Textarea
                placeholder="Copy and paste Excel cells here (Ctrl+V)...&#10;The data should be tab-separated values from Excel.&#10;Example:&#10;Name&#9;Email&#9;Phone&#10;John Doe&#9;john@example.com&#9;+1234567890"
                value={rawData}
                onChange={(e) => {
                  setRawData(e.target.value);
                  parseData(e.target.value);
                }}
                onPaste={() => {
                  setIsPasting(true);
                  // Simulate processing time for large pastes
                  setTimeout(() => setIsPasting(false), 300);
                }}
                rows={6}
                minRows={6}
                maxRows={10}
                classNames={{ input: "font-mono text-sm" }}
              />
            </Box>
            <Text size="xs" c="dimmed" mt="xs">
              Tip: Select cells in Excel, copy (Ctrl+C), and paste here (Ctrl+V)
            </Text>
          </Paper>

          <Divider />

          {/* Validation & Data Preview */}
          {jsonData.length > 0 && (
            <Box className="grid grid-cols-2 gap-5">
              <div>
                <Group justify="space-between" mb="md">
                <Text size="sm" fw={600}>3. Data Preview & Validation</Text>
                <Group gap="xs">
                  {errors.length > 0 && (
                    <Badge color="red" variant="light">{errors.length} Errors</Badge>
                  )}
                  {duplicates.length > 0 && (
                    <Badge color="orange" variant="light">{duplicates.length} Duplicates</Badge>
                  )}
                  {errors.length === 0 && duplicates.length === 0 && (
                    <Badge color="green" variant="light">Valid</Badge>
                  )}
                  <Badge variant="light">{jsonData.length} Rows</Badge>
                </Group>
              </Group>

              {/* Validation Alerts */}
              {(errors.length > 0 || duplicates.length > 0) && (
                <Alert
                  icon={<AlertCircle size={16} />}
                  title="Validation Issues Found"
                  color="yellow"
                  mb="md"
                  variant="light"
                >
                  <ScrollArea h={250}>
                    <Stack gap="xs">
                      {errors.map((err, i) => (
                        <Text
                          key={`err-${i}`}
                          size="xs"
                          c="red"
                          style={{ cursor: "pointer" }}
                          onClick={() => scrollToRow(err.row)}
                        >
                          • Row {err.row + 1}: {err.msg}
                        </Text>
                      ))}
                      {duplicates.map((dup, i) => (
                        <Text
                          key={`dup-${i}`}
                          size="xs"
                          c="orange"
                          style={{ cursor: "pointer" }}
                          onClick={() => scrollToRow(dup.row)}
                        >
                          • Duplicate Email (Row {dup.row + 1}): {dup.email}
                        </Text>
                      ))}
                    </Stack>
                  </ScrollArea>
                </Alert>
              )}

              {errors.length === 0 && duplicates.length === 0 && (
                <Alert
                  icon={<CheckCircle size={16} />}
                  title="All Good!"
                  color="green"
                  mb="md"
                  variant="light"
                >
                  No validation errors or duplicates found.
                </Alert>
              )}
              </div>
              

              {/* Data Table */}
              <Paper withBorder radius="md" style={{ overflow: "hidden" }}>
                <ScrollArea h={400} >
                  <Table striped highlightOnHover w={2000}>
                    <Table.Thead bg="gray.0">
                      <Table.Tr>
                        {headers.map((header) => (
                          <Table.Th key={header}>{header}</Table.Th>
                        ))}
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {jsonData.map((row, rowIndex) => (
                        <Table.Tr
                          key={rowIndex}
                          ref={(el) => { tableRowRefs.current[rowIndex] = el; }}
                          style={{
                            backgroundColor: highlightedRow === rowIndex ? "#E7F5FF" : undefined,
                          }}
                        >
                          {headers.map((key) => {
                            const isEmail = key.toLowerCase().includes("email");
                            const hasError = errors.some(
                              (e) => e.row === rowIndex && e.field === key
                            );
                            const isDup = duplicates.some(
                              (d) => d.row === rowIndex
                            );

                            return (
                              <Table.Td key={key}>
                                <input
                                  type="text"
                                  value={row[key]}
                                  onChange={(e) =>
                                    handleCellEdit(rowIndex, key, e.target.value)
                                  }
                                  style={{
                                    width: "100%",
                                    padding: "4px 8px",
                                    border: "1px solid transparent",
                                    borderRadius: "4px",
                                    backgroundColor: "transparent",
                                    fontSize: "13px",
                                    color: isEmail && (hasError || isDup) ? "#e03131" : "inherit",
                                    background: isEmail && (hasError || isDup) ? "#fff5f5" : undefined,
                                  }}
                                  onFocus={(e) => {
                                    e.target.style.border = "1px solid #5F61E6";
                                  }}
                                  onBlur={(e) => {
                                    e.target.style.border = "1px solid transparent";
                                  }}
                                />
                              </Table.Td>
                            );
                          })}
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </ScrollArea>
              </Paper>
            </Box>
          )}

          {/* Submit Button */}
          <Group justify="flex-end" mt="md" pos="sticky" bottom={0} bg="white" p="md">
            <Button
              variant="subtle"
              color="gray"
              onClick={() => router.push("/dashboard/batch-management/list")}
            >
              Cancel
            </Button>
            <Button
              bg="#5F61E6"
              leftSection={<AiOutlineUpload size={18} />}
              onClick={handleSubmit}
              disabled={!companyId || jsonData.length === 0}
            >
              Submit Data (Console Only)
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Stack>
  );
}

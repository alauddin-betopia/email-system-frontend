"use client";

import React, { useState } from "react";
import { 
    Box, Button, FileInput, LoadingOverlay, Modal, 
    Stack, Text, Group, Paper, ThemeIcon, Select, SimpleGrid, Divider
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { AiOutlineUpload, AiOutlineDownload, AiOutlineFileExcel } from "react-icons/ai";
import { AxiosError } from "axios";
import api from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from 'next/navigation';

// API Hooks from your project
import { useGetCompanyList } from "@/lib/api/company.api";
import { useGetBranches, useGetDepartments, useGetDesignations } from "@/lib/api/filter.api";
import { FaAngleLeft } from "react-icons/fa6";

interface BatchImportButtonProps {
    onSuccess?: () => void;
}

export default function BatchImportButton({ onSuccess }: BatchImportButtonProps) {
    const queryClient = useQueryClient();
    const router = useRouter();
    
    // Modal & Loading States
    const [opened, setOpened] = useState(false);
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [validationErrors, setValidationErrors] = useState<any[]>([]);

    // Form States for IDs
    const [companyId, setCompanyId] = useState<string | null>(null);
    const [branchId, setBranchId] = useState<string | null>(null);
    const [deptId, setDeptId] = useState<string | null>(null);
    const [desigId, setDesigId] = useState<string | null>(null);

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

    const API_SAMPLE_BASE = process.env.NEXT_PUBLIC_BATCH_SAMPLE_URL || "";
    const fullUrl = `${API_SAMPLE_BASE}/contact_import_sample.xlsx`;

    const handleImport = async () => {
        if (!file || !companyId ) {
            notifications.show({
                title: "Missing Information",
                message: "Please select all organizational fields and a file before importing.",
                color: "orange"
            });
            return;
        }

        setLoading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("company_id", companyId);
        formData.append("branch_id", branchId || "");
        formData.append("department_id", deptId || "");
        formData.append("designation_id", desigId || "");

        try {
            setValidationErrors([]);
            
            await api.post(`/v1/batch-import/upload`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            notifications.show({
                title: "Import Successful",
                message: "Data has been queued for import.",
                color: "green",
            });

            handleClose();
            queryClient.invalidateQueries({ queryKey: ["contact-list"] });
            if (onSuccess) onSuccess();
        } catch (err) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const error = err as AxiosError<{ message?: string; errors?: any[] }>;

            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                // Based on your JSON, the actual issues are in the 4th element (index 3)
                const issues = error.response.data.errors[3];
                if (Array.isArray(issues)) {
                    setValidationErrors(issues);
                }
            }

            notifications.show({
                color: "red",
                title: "Import Failed",
                message: error.response?.data?.message || "Validation failed.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setOpened(false);
        setFile(null);
        setCompanyId(null);
        setBranchId(null);
        setDeptId(null);
        setDesigId(null);
        setValidationErrors([]);
    };

    return (
        <>
            <Button 
                variant="subtle" 
                onClick={() => router.push('/dashboard/contacts/contact-list')} 
                leftSection={<FaAngleLeft />}
                bg="#f9f9f9"
                color="#333"
                style={{ 
                    border: '1px solid #e0e0e0',
                }}
                >
                Back to contact List
            </Button>
            <Button
                onClick={() => setOpened(true)}
                variant="filled"
                bg="#5F61E6"
                leftSection={<AiOutlineUpload size={18} />}
            >
                Batch Import
            </Button>

            <Modal
                opened={opened}
                onClose={handleClose}
                title={<Text fw={700}>Batch Import Contacts</Text>}
                centered
                size="xl"
                radius="md"
            >
                <Box pos="relative">
                    <LoadingOverlay visible={loading} overlayProps={{ blur: 2 }} />
                    
                    <Stack gap="md">
                        {/* Step 1: Template Download */}
                        <Paper withBorder p="sm" radius="md" bg="gray.0">
                            <Group align="center" justify="space-between">
                                <Group gap="sm">
                                    <ThemeIcon variant="light" color="indigo" size="lg">
                                        <AiOutlineFileExcel size={20} />
                                    </ThemeIcon>
                                    <div>
                                        <Text size="sm" fw={600}>1. Download Template</Text>
                                        <Text size="xs" c="dimmed">Ensure your Excel headers match our sample.</Text>
                                    </div>
                                </Group>
                                <Button 
                                    variant="outline" 
                                    size="compact-sm" 
                                    color="indigo"
                                    leftSection={<AiOutlineDownload />}
                                    component="a"
                                    href={fullUrl}
                                    download
                                    target="_blank"
                                >
                                    Download
                                </Button>
                            </Group>
                        </Paper>

                        {/* Step 2: Selection Logic */}
                        <Box>
                            <Text size="sm" fw={600} mb="xs">2. Select Organization Details</Text>
                            <SimpleGrid cols={2} spacing="sm">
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
                        </Box>

                        <Divider />

                        {/* Step 3: File Selection */}
                        <Box>
                            <Text size="sm" fw={600} mb={5}>3. Choose File</Text>
                            <FileInput
                                placeholder="Click to upload .xlsx or .csv"
                                accept=".csv, .xlsx"
                                value={file}
                                onChange={setFile}
                                leftSection={<AiOutlineUpload size={16} />}
                                classNames={focusStyles}
                                error={validationErrors.length > 0}
                                required
                            />

                            {/* Validation Error List */}
                            {validationErrors.length > 0 && (
                                <Paper withBorder p="xs" mt="sm" bg="red.0" style={{ borderColor: 'red' }}>
                                    <Text size="xs" fw={700} color="red" mb={5}>
                                        Row Validation Issues:
                                    </Text>
                                    <Box style={{ maxHeight: '150px', overflowY: 'auto' }}>
                                        {validationErrors.map((err, index) => (
                                            <Text key={index} size="xs" color="red" mb={2}>
                                                • <strong>Row {err.row_number}:</strong> {err.message} ({err.email || 'No Email'})
                                            </Text>
                                        ))}
                                    </Box>
                                </Paper>
                            )}
                        </Box>

                        <Group justify="flex-end" mt="md">
                            <Button variant="subtle" color="gray" onClick={handleClose}>
                                Cancel
                            </Button>
                            <Button 
                                bg="#5F61E6" 
                                onClick={handleImport}
                                loading={loading}
                                disabled={!file || !companyId}
                            >
                                Start Import
                            </Button>
                        </Group>
                    </Stack>
                </Box>
            </Modal>
        </>
    );
}
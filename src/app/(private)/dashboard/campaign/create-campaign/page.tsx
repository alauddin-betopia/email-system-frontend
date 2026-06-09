"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Stepper,
  Button,
  Group,
  TextInput,
  Select,
  FileInput,
  Paper,
  Title,
  Text,
  Stack,
  Flex,
  Box,
  Grid,
  Avatar,
  Badge,
  ScrollArea,
  ActionIcon,
  Table,
  Checkbox,
  Switch,
  Loader,
  Center,
} from "@mantine/core";
import { DateTimePicker } from "@mantine/dates";
import { useDebouncedValue } from "@mantine/hooks";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AiOutlineArrowLeft,
  AiOutlineClose,
  AiOutlineSearch,
  AiOutlineSave,
  AiOutlineCheck,
} from "react-icons/ai";

import api from "@/lib/api";
import {
  useCampaignStoreMutation,
  useSaveRecipientsMutation,
  useSaveScheduleMutation,
} from "@/lib/api/campaign.api";
import { useGetEmailTemplates } from "@/lib/api/email-template.api";
import { useGetCompanyList } from "@/lib/api/company.api";
import { useGetSMTPList } from "@/lib/api/smtp.api";
import { Contact, useGetContacts } from "@/lib/api/contact.api";
import {
  useGetBranches,
  useGetDepartments,
  useGetDesignations,
} from "@/lib/api/filter.api";
import { useGetContactGroupList } from "@/lib/api/contact-group.api";
import { notifications } from "@mantine/notifications";
import { useDisclosure } from "@mantine/hooks";
import EmailPreviewPanel from '@/components/email/EmailPreviewPanel';
import SpamCheckPanel from '@/components/email/SpamCheckPanel';
import TestSendModal from '@/components/email/TestSendModal';
import { Modal } from '@mantine/core';
import { usePreviewEmail } from '@/lib/api/email.api';
import { useGenerateSubject } from '@/lib/api/ai.api';

export default function CampaignCreatePage() {
  const [selectLoading, setSelectLoading] = useState(false);
  const [showData, setShowData] = useState(false);
  const [previewOpened, { open: openPreview, close: closePreview }] = useDisclosure(false);
  const [spamOpened, { open: openSpam, close: closeSpam }] = useDisclosure(false);
  const [testOpened, { open: openTest, close: closeTest }] = useDisclosure(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const editId = searchParams.get("id");

  const previewEmail = usePreviewEmail();
  const generateSubject = useGenerateSubject();

  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | undefined>(undefined);
  const [previewSubject, setPreviewSubject] = useState<string | undefined>(undefined);

  const handlePreviewClick = async () => {
    if (!form.email_template_id) return;
    setPreviewLoading(true);
    try {
      const resp = await previewEmail.mutateAsync({ template_id: Number(form.email_template_id) });
      const payload = resp?.data ?? resp ?? {};
      const html = payload?.html ?? payload?.body ?? payload?.data?.html ?? undefined;
      const subject = payload?.subject ?? payload?.data?.subject ?? undefined;
      setPreviewHtml(html);
      setPreviewSubject(subject);
      openPreview();
    } catch (err: any) {
      console.error('Preview failed', err);
    } finally {
      setPreviewLoading(false);
    }
  };

  const [active, setActive] = useState(0);
  const [campaignId, setCampaignId] = useState<number | null>(null);

  const focusStyles = {
    input:
      "focus:border-[#5F61E6] focus:ring-1 focus:ring-[#5F61E6] transition-all",
  };

  /* --- API MUTATIONS --- */
  const campaignMutation = useCampaignStoreMutation();
  const recipientMutation = useSaveRecipientsMutation(campaignId ?? 0);
  const scheduleMutation = useSaveScheduleMutation(campaignId ?? 0, !!editId);

  /* --- STEP 1 STATE --- */
  const [form, setForm] = useState({
    name: "",
    subject: "",
    email_template_id: "",
    setting_smtp_id: "",
    cc_emails: "",
    company_id: "",
    status: "draft",
  });
  const [files, setFiles] = useState<File[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [existingAttachments, setExistingAttachments] = useState<any[]>([]);

  /* --- STEP 2 STATE --- */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedContacts, setSelectedContacts] = useState<any[]>([]);
  console.log("ssss", selectedContacts);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [filters, setFilters] = useState({
    company_id: null as string | null,
    branch_id: null as string | null,
    department_id: null as string | null,
    designation_id: null as string | null,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  /* --- STEP 3 STATE --- */
  const [schedule, setSchedule] = useState<{
    schedule_type: string;
    scheduled_at: Date; // Explicitly a Date
    timezone: string;
    published: boolean;
  }>({
    schedule_type: "one_time",
    scheduled_at: new Date(),
    timezone: "Asia/Dhaka",
    published: false,
  });

  /* --- DATA FETCHING --- */
  const { data: existingCampaign, isLoading: isDetailsLoading } = useQuery({
    queryKey: ["campaign-detail", editId],
    queryFn: async () => {
      const res = await api.get(`/v1/campaign/get/${editId}`);
      return res.data.data;
    },
    enabled: !!editId,
  });

  // NEW: Fetching pre-selected recipients from the specific endpoint
  const { data: existingRecipientsData } = useQuery({
    queryKey: ["campaign-recipients", editId],
    queryFn: async () => {
      const res = await api.get(
        `/v1/campaign/show-campaign-recipients/${editId}`,
      );
      return res.data.data;
    },
    enabled: !!editId,
  });

  const { data: templatesData } = useGetEmailTemplates({ page: 1, per_page: 100, });
  const { data: companiesData } = useGetCompanyList({
    page: 1,
    per_page: 20000,
  });
  const { data: smtpData } = useGetSMTPList({ page: 1 });
  const { data: contactGroupsData } = useGetContactGroupList({
    page: 1,
    per_page: 20000,
  });
  const { data: branches } = useGetBranches({ company_id: filters.company_id });
  const { data: depts } = useGetDepartments({
    company_id: filters.company_id,
    branch_id: filters.branch_id,
  });
  const { data: desigs } = useGetDesignations({
    company_id: filters.company_id,
    branch_id: filters.branch_id,
    department_id: filters.department_id,
  });
  const { data: contactsData } = useGetContacts({
    page: 1,
    per_page: 20000,
    search: debouncedSearch,
    ...filters,
  });

  const { data: groupResponse } = useQuery({
    queryKey: ["group-contacts-detail", selectedGroupId],
    queryFn: async () => {
      const res = await api.get(`/v1/contact-group/get/${selectedGroupId}`);
      return res.data.data;
    },
    enabled: !!selectedGroupId,
  });

  /* --- HYDRATION LOGIC (FOR EDIT MODE) --- */
  useEffect(() => {
    if (existingCampaign) {
      setCampaignId(existingCampaign.id);
      setForm({
        name: existingCampaign.name || "",
        subject: existingCampaign.subject || "",
        email_template_id: String(existingCampaign.email_template_id || ""),
        setting_smtp_id: String(existingCampaign.setting_smtp_id || ""),
        cc_emails: existingCampaign.cc_emails || "",
        company_id: String(existingCampaign.company_id || ""),
        status: existingCampaign.status || "draft",
      });

      if (existingCampaign.schedule) {
        setSchedule({
          schedule_type: existingCampaign.schedule.schedule_type || "one_time",
          scheduled_at: new Date(existingCampaign.schedule.scheduled_at),
          timezone: existingCampaign.schedule.timezone || "Asia/Dhaka",
          published: existingCampaign.status === "scheduled",
        });
      }

      if (existingCampaign.recipients) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const contacts = existingCampaign.recipients.map((r: any) => r.contact).filter(Boolean);
        setSelectedContacts(
          Array.from(new Map(contacts.map((c: any) => [c.email, c])).values()),
        );
      }

      if (existingCampaign.attachments) {
        setExistingAttachments(existingCampaign.attachments);
      }
    }
  }, [existingCampaign]);

  // NEW: Sync selected contacts when the recipient-specific API loads
  useEffect(() => {
    if (existingRecipientsData?.recipients?.data) {
      // Extract the contact object from each recipient entry
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const contacts = existingRecipientsData.recipients.data
        .map((r: any) => r.contact)
        .filter(Boolean);

      setSelectedContacts(
        Array.from(new Map(contacts.map((c: any) => [c.email, c])).values()),
      );
    }
  }, [existingRecipientsData]);

  /* --- HANDLERS --- */

  const handleSaveDetails = async () => {
    if (
      !form.name.trim() ||
      !form.subject.trim() ||
      !form.email_template_id ||
      !form.setting_smtp_id
    ) {
      notifications.show({
        title: "Validation Error",
        message:
          "Please fill in all required fields (Name, Subject, Template, and Send From).",
        color: "red",
      });
      return;
    }
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });

    // PHP/Laravel Requirement: Use POST + _method: PUT for multipart updates
    if (editId) {
      formData.append("_method", "PUT");
    }

    files.forEach((file) => formData.append("attachment[]", file));

    const res = await campaignMutation.mutateAsync({
      id: editId ? Number(editId) : undefined,
      payload: formData,
    });

    setCampaignId(res.data.data.id);
    setActive(1);
  };

  const handleUpdateRecipients = async () => {
    if (!campaignId) return;
    await recipientMutation.mutateAsync(selectedContacts.map((c) => c.id));
    setActive(2);
  };

  const handleFinalSave = async () => {
    try {
      const dateObj = new Date(schedule.scheduled_at);

      // Manual format: YYYY-MM-DD HH:mm:ss for backend compatibility
      const formattedDate =
        dateObj.getFullYear() +
        "-" +
        ("0" + (dateObj.getMonth() + 1)).slice(-2) +
        "-" +
        ("0" + dateObj.getDate()).slice(-2) +
        " " +
        ("0" + dateObj.getHours()).slice(-2) +
        ":" +
        ("0" + dateObj.getMinutes()).slice(-2) +
        ":" +
        ("0" + dateObj.getSeconds()).slice(-2);

      const payload = {
        status: schedule.published,
        schedule_type: schedule.schedule_type,
        scheduled_at: formattedDate,
        timezone: schedule.timezone,
      };

      await scheduleMutation.mutateAsync(payload);
      router.push("/dashboard/campaign/all-campaigns");
    } catch (error) {
      console.error("Schedule save failed", error);
    }
  };

  /* --- TABLE SELECTION LOGIC --- */
  // const currentBatch = contactsData?.data?.data || [];
  const rawContacts: Contact[] = contactsData?.data?.data || [];
  const currentBatch: Contact[] = Array.from(
    new Map(rawContacts.map((c: any) => [c.email, c])).values(),
  );
  // Use Number(id) comparison to ensure String/Number types don't cause mismatch
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isContactSelected = (contactId: any) => {
    return selectedContacts.some((sc) => Number(sc.id) === Number(contactId));
  };
  const isAllSelected =
    currentBatch.length > 0 &&
    currentBatch.every((c) => isContactSelected(c.id));

  const handleToggleAll = () => {
    if (isAllSelected) {
      setSelectedContacts((prev) =>
        prev.filter(
          (sc) => !currentBatch.some((c) => c.email === sc.email),
        ),
      );
      setSelectLoading(false);
      setShowData(false);
    } else {
      setSelectLoading(true);
      setShowData(false);

      const newOnes = currentBatch.filter((c) => !isContactSelected(c.id));

      setTimeout(() => {
        setSelectedContacts((prev) => {
          const merged = [...prev, ...newOnes];
          return Array.from(new Map(merged.map((c: any) => [c.email, c])).values());
        });
        setSelectLoading(false);
        setShowData(true);
      }, 400);
    }
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const toggleContact = (contact: any) => {
    setSelectedContacts((prev) => {
      const exists = prev.some((c) => c.email === contact.email);
      return exists
        ? prev.filter((c) => c.email !== contact.email)
        : [...prev, contact];
    });
  };

  useEffect(() => {
    if (groupResponse?.contacts) {
      setSelectedContacts((prev) => {
        const existingEmails = new Set(prev.map((c) => c.email));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const newContacts = groupResponse.contacts.filter(
          (c: any) => !existingEmails.has(c.email),
        );
        return [...prev, ...newContacts];
      });
    }
  }, [groupResponse]);

  if (editId && isDetailsLoading) {
    return (
      <Center h="80vh">
        <Loader color="indigo" />
      </Center>
    );
  }

  return (
    <Box p="md">
      <Flex justify="space-between" align="center" mb="xl">
        <Box>
          <Title order={3}>
            {editId ? "Edit Campaign" : "Create Campaign"}
          </Title>
        </Box>
        <Stepper
          color="indigo"
          active={active}
          allowNextStepsSelect={false}
          size="sm"
        >
          <Stepper.Step label="Campaign Details" />
          <Stepper.Step label="Recipients" />
          <Stepper.Step label="Schedule" />
        </Stepper>
        <Button
          variant="filled"
          color="indigo"
          leftSection={<AiOutlineArrowLeft />}
          onClick={() => {
            if (active > 0) {
              setActive(active - 1); // Go to previous step
            } else {
              router.push("/dashboard/campaign/all-campaigns");
            }
          }}
        >
          {active > 0 ? "Previous Step" : "Back to List"}
        </Button>
      </Flex>

      <Paper withBorder p="xl" radius="md">
        {/* STEP 1: CAMPAIGN DETAILS */}
        {active === 0 && (
          <Stack gap="md" maw={800} mx="auto">
            <TextInput
              label="Campaign Name"
              placeholder="Enter campaign name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              classNames={focusStyles}
            />
            <TextInput
              label="Subject"
              placeholder="Enter email subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              classNames={focusStyles}
              rightSection={
                <Button
                  variant="light"
                  color="yellow"
                  size="compact-xs"
                  loading={selectLoading}
                  disabled={selectLoading}
                  onClick={async () => {
                    // Generate subject using AI based on the rendered preview body
                    if (!form.email_template_id) {
                      notifications.show({ title: 'No template', message: 'Select a template first', color: 'red' });
                      return;
                    }
                    try {
                      setSelectLoading(true);
                      // Fetch rendered preview HTML/text
                      const previewResp = await previewEmail.mutateAsync({ template_id: Number(form.email_template_id), vars: {} });
                      const body = previewResp?.html || previewResp?.text || '';
                      if (!body) {
                        notifications.show({ title: 'Preview failed', message: 'Could not render email body', color: 'red' });
                        setSelectLoading(false);
                        return;
                      }
                      const subjResp = await generateSubject.mutateAsync({ body });
                      if (subjResp?.subject) {
                        setForm((f) => ({ ...f, subject: subjResp.subject }));
                        notifications.show({ title: 'Subject generated', message: 'AI subject applied', color: 'green' });
                      } else {
                        notifications.show({ title: 'AI failed', message: 'No subject returned', color: 'red' });
                      }
                    } catch (err: any) {
                      notifications.show({ title: 'Error', message: err?.message || 'Subject generation failed', color: 'red' });
                    } finally {
                      setSelectLoading(false);
                    }
                    }}
                  style={{ marginRight: 4 }}
                >
                  AI
                </Button>
              }
            />
            <Group align="center" spacing="xs" mb={6}>
              <Text>
                Email Template <span style={{ color: '#e03131' }}>*</span>
              </Text>
              <Group spacing="xs" align="center">
                <Button size="compact-xs" variant="outline" onClick={handlePreviewClick} disabled={!form.email_template_id || previewLoading}>Preview</Button>
                {/* no visual loader for preview button per UX request */}
              </Group>
            </Group>
            <Select
              placeholder="Select email template"
              required
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              data={
                templatesData?.data?.map((t: any) => ({
                  value: String(t.id),
                  label: t.name,
                })) || []
              }
              value={form.email_template_id}
              onChange={(v) => setForm({ ...form, email_template_id: v || "" })}
              classNames={focusStyles}
            />
            <Select
              label="Send From"
              placeholder="Select email"
              required
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              data={
                smtpData?.data?.map((s: any) => ({
                  value: String(s.id),
                  label: `${s.mail_from_name} <${s.mail_from_address}>`,
                })) || []
              }
              value={form.setting_smtp_id}
              onChange={(v) => setForm({ ...form, setting_smtp_id: v || "" })}
              classNames={focusStyles}
            />
            <Stack gap="xs">
              <FileInput
                label="Attachment"
                placeholder={editId ? "Add more files..." : "Upload files"}
                multiple
                value={files}
                onChange={setFiles}
                classNames={focusStyles}
              />
              {/* SHOW EXISTING FILES FROM SERVER */}
              {existingAttachments.length > 0 && (
                <Box mt="xs">
                  <Text size="xs" fw={700} mb={5} c="dimmed">
                    CURRENT ATTACHMENTS:
                  </Text>
                  <Stack gap={5}>
                    {existingAttachments.map((file) => (
                      <Paper
                        key={file.id}
                        withBorder
                        p="xs"
                        radius="sm"
                        bg="gray.0"
                      >
                        <Flex justify="space-between" align="center">
                          <Group gap="sm">
                            <Text size="xs" truncate maw={200}>
                              {/* Fallback to file_name if original_name is null */}
                              {file.original_name ||
                                file.file_name.split("/").pop()}
                            </Text>
                          </Group>
                          <ActionIcon
                            color="red"
                            variant="subtle"
                            size="sm"
                            onClick={() => {
                              // Logic to remove from UI (and potentially call a delete API)
                              setExistingAttachments((prev) =>
                                prev.filter((a) => a.id !== file.id),
                              );
                            }}
                          >
                            <AiOutlineClose size={14} />
                          </ActionIcon>
                        </Flex>
                      </Paper>
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
            <Button
              onClick={handleSaveDetails}
              loading={campaignMutation.isPending}
              bg="#5F61E6"
              mt="md"
            >
              {editId ? "Update & Next" : "Save & Next"}
            </Button>

            
          </Stack>
        )}

        {/* STEP 2: RECIPIENTS */}
        {active === 1 && (
          <Grid gutter="xl">
            <Grid.Col span={8}>
              <Paper withBorder p="md" bg="gray.0" mb="lg">
                <Group grow mb="xs">
                  <Select
                    placeholder="All Companies"
                    clearable
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    data={
                      companiesData?.data?.map((c: any) => ({
                        value: String(c.id),
                        label: c.company_name,
                      })) || []
                    }
                    value={filters.company_id}
                    onChange={(v) =>
                      setFilters({ ...filters, company_id: v, branch_id: null })
                    }
                    classNames={focusStyles}
                  />
                  <Select
                    placeholder="All Branches"
                    clearable
                    disabled={!filters.company_id}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    data={
                      branches?.map((b: any) => ({
                        value: String(b.id),
                        label: b.name,
                      })) || []
                    }
                    value={filters.branch_id}
                    onChange={(v) =>
                      setFilters({
                        ...filters,
                        branch_id: v,
                        department_id: null,
                      })
                    }
                    classNames={focusStyles}
                  />
                  <Select
                    placeholder="All Departments"
                    clearable
                    disabled={!filters.branch_id}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    data={
                      depts?.map((d: any) => ({
                        value: String(d.id),
                        label: d.name,
                      })) || []
                    }
                    value={filters.department_id}
                    onChange={(v) =>
                      setFilters({ ...filters, department_id: v })
                    }
                    classNames={focusStyles}
                  />
                </Group>
                <Group grow>
                  <Select
                    placeholder="All Designations"
                    clearable
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    data={
                      desigs?.map((d: any) => ({
                        value: String(d.id),
                        label: d.name,
                      })) || []
                    }
                    value={filters.designation_id}
                    onChange={(v) =>
                      setFilters({ ...filters, designation_id: v })
                    }
                    classNames={focusStyles}
                  />
                  <TextInput
                    placeholder="Search leads..."
                    leftSection={<AiOutlineSearch size={18} />}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.currentTarget.value)}
                    classNames={focusStyles}
                  />
                  <Button
                    variant="outline"
                    color="gray"
                    onClick={() =>
                      setFilters({
                        company_id: null,
                        branch_id: null,
                        department_id: null,
                        designation_id: null,
                      })
                    }
                  >
                    Clear
                  </Button>
                </Group>
              </Paper>

              <Flex
                justify="space-between"
                align="center"
                p="xs"
                bg="gray.1"
                style={{ borderBottom: "1px solid #dee2e6" }}
              >
                <Text size="sm" fw={500}>
                  Showing {currentBatch.length} Leads
                </Text>
                <Button
                  size="compact-xs"
                  color={isAllSelected ? "red" : "indigo"}
                  onClick={handleToggleAll}
                >
                  {isAllSelected ? "Deselect All" : "Select All"}
                </Button>
              </Flex>

              <Box mah={450} style={{ overflowY: "auto" }}>
                <Table stickyHeader verticalSpacing="sm" highlightOnHover>
                  <Table.Thead bg="gray.0">
                    <Table.Tr>
                      <Table.Th className="w-12"></Table.Th>
                      <Table.Th>NAME</Table.Th>
                      <Table.Th>COMPANY</Table.Th>
                      <Table.Th>BRANCH</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {currentBatch.map((contact: any) => (
                      <Table.Tr
                        key={contact.id}
                        bg={
                          selectedContacts.some((c) => c.id === contact.id)
                            ? "#F0F1FF"
                            : undefined
                        }
                      >
                        <Table.Td>
                          <Checkbox
                            color="indigo"
                            checked={selectedContacts.some(
                              (c) => c.id === contact.id,
                            )}
                            onChange={() => toggleContact(contact)}
                          />
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs">
                            <Avatar size="sm" color="indigo">
                              {contact.name?.charAt(0)}
                            </Avatar>
                            <Box>
                              <Text size="xs" fw={700}>
                                {contact.name}
                              </Text>
                              <Text size="xs" color="dimmed">
                                {contact.email}
                              </Text>
                            </Box>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs">
                            {contact.company?.company_name || "N/A"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs">{contact.branch?.name || "N/A"}</Text>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Box>
            </Grid.Col>

            <Grid.Col span={4}>
              <Paper
                className="overflow-y-auto"
                withBorder
                p="md"
                radius="md"
                h="610"
                display="flex"
                style={{ flexDirection: "column" }}
              >
                  <Flex justify="space-between" mb="md">
                    <Text fw={700}>Selected Audience</Text>
                    <Badge size="lg" color="indigo">
                      {selectedContacts.length}
                    </Badge>
                  </Flex>

                  <Group spacing="xs" mb="sm">
                    <Group spacing="xs" align="center">
                      <Button size="compact-xs" variant="outline" onClick={handlePreviewClick} disabled={!form.email_template_id || previewLoading}>Preview</Button>
                      {/* no visual loader for preview button per UX request */}
                    </Group>
                    <Button size="compact-xs" variant="outline" onClick={openSpam} disabled={!form.email_template_id}>Spam Check</Button>
                    <Button size="compact-xs" variant="outline" color="green" onClick={openTest} disabled={!form.email_template_id}>Send Test</Button>
                  </Group>
                <TextInput
                  placeholder="Search selected..."
                  mb="sm"
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.currentTarget.value)}
                  classNames={focusStyles}
                />

                {selectLoading && (
                  <Loader
                    h="610"
                    className="mx-auto pt-[190px]"
                    color="indigo"
                    size="lg"
                  />
                )}
                {/* && showData  */} 
                {!selectLoading ? (
                  <ScrollArea h={300} className="flex-1">
                    {selectedContacts
                      .filter((c) =>
                        c.name
                          ?.toLowerCase()
                          .includes(sidebarSearch.toLowerCase()),
                      )
                      .map((c) => (
                        <Paper key={c.email} withBorder p="xs" mb="xs">
                          <Flex justify="space-between" align="center">
                            <Text size="xs">
                              {c.name}
                              <span
                                className="rounded-sm ml-2 px-1"
                                style={{
                                  backgroundColor: "#3782fa",
                                  color: "#fff",
                                  fontSize: "10px",
                                  padding: "2px 4px",
                                }}
                              >
                                {c?.designation?.name || "N/A"}
                              </span>
                            </Text>

                            <ActionIcon
                              color="red"
                              variant="subtle"
                              onClick={() => toggleContact(c)}
                            >
                              <AiOutlineClose size={14} />
                            </ActionIcon>
                          </Flex>
                        </Paper>
                      ))}
                  </ScrollArea>
                ) : (
                  <div className="h-[610px]"></div>
                )}

                <Stack mt="md">
                  <Select
                    label="IMPORT FROM GROUP"
                    placeholder="Choose group"
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    data={
                      contactGroupsData?.data?.map((g: any) => ({
                        value: String(g.id),
                        label: g.name,
                      })) || []
                    }
                    value={selectedGroupId}
                    onChange={setSelectedGroupId}
                    clearable
                  />
                  <Button
                    fullWidth
                    bg="#5F61E6"
                    leftSection={<AiOutlineCheck />}
                    onClick={handleUpdateRecipients}
                    loading={recipientMutation.isPending}
                  >
                    Confirm Recipients
                  </Button>
                </Stack>
              </Paper>
            </Grid.Col>
          </Grid>
        )}

        {/* STEP 3: SCHEDULE */}
        {active === 2 && (
          <Stack gap="xl" maw={600} mx="auto">
            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Schedule Type"
                  data={[{ value: "one_time", label: "One Time" }]}
                  value={schedule.schedule_type}
                  onChange={(v) =>
                    setSchedule({ ...schedule, schedule_type: v || "one_time" })
                  }
                  classNames={focusStyles}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <DateTimePicker
                  label="Scheduled Date & Time"
                  placeholder="Select date and time"
                  value={schedule.scheduled_at}
                  onChange={(v: Date | string | null) => {
                    if (v) {
                      const dateValue = v instanceof Date ? v : new Date(v);
                      setSchedule({ ...schedule, scheduled_at: dateValue });
                    }
                  }}
                  valueFormat="YYYY-MM-DD hh:mm A"
                  timePickerProps={{
                    format: "12h",
                  }}
                  classNames={focusStyles}
                  popoverProps={{ withinPortal: true }}
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <Select
                  label="Timezone"
                  data={["Asia/Dhaka", "UTC"]}
                  value={schedule.timezone}
                  onChange={(v) =>
                    setSchedule({ ...schedule, timezone: v || "Asia/Dhaka" })
                  }
                  classNames={focusStyles}
                />
              </Grid.Col>
            </Grid>

            <Paper withBorder p="md">
              <Group justify="space-between">
                <Box>
                  <Text fw={600}>Publish Campaign</Text>
                  <Text size="xs" c="dimmed">
                    Turn this on to mark the campaign as ready to send.
                  </Text>
                </Box>
                <Switch
                  checked={schedule.published}
                  onChange={(e) =>
                    setSchedule({
                      ...schedule,
                      published: e.currentTarget.checked,
                    })
                  }
                />
              </Group>
            </Paper>

            <Flex justify="flex-end" gap="sm">
              <Button variant="light" onClick={() => setActive(1)}>
                Back to Recipients
              </Button>
              <Button
                bg="#5F61E6"
                leftSection={<AiOutlineSave />}
                onClick={handleFinalSave}
                loading={scheduleMutation.isPending}
              >
                {editId ? "Update Campaign" : "Finalize Campaign"}
              </Button>
            </Flex>
          </Stack>
        )}
      </Paper>
      {/* Global modals for Preview / Spam / Test Send — mounted regardless of active step */}
      <EmailPreviewPanel opened={previewOpened} onClose={() => { setPreviewHtml(undefined); setPreviewSubject(undefined); closePreview(); }} templateId={form.email_template_id ? Number(form.email_template_id) : undefined} vars={{}} html={previewHtml} subject={previewSubject} />
      <Modal opened={spamOpened} onClose={closeSpam} title="Spam Check">
        <SpamCheckPanel templateId={form.email_template_id ? Number(form.email_template_id) : undefined} html={undefined} vars={{}} />
      </Modal>
      <TestSendModal opened={testOpened} onClose={closeTest} templateId={form.email_template_id ? Number(form.email_template_id) : undefined} vars={{}} />
    </Box>
  );
}

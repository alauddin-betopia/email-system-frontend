
// "use client";

// import React, { useState, useRef, useMemo } from "react";
// import {
//   Paper,
//   Text,
//   Flex,
//   Button,
//   TextInput,
//   Switch,
//   Group,
//   Stack,
//   Notification,
//   Select,
//   Box,
//   MultiSelect,
//   Loader,
//   FileInput,
// } from "@mantine/core";
// import { MdEmail, MdSend } from "react-icons/md";
// import { AiOutlinePaperClip } from "react-icons/ai";
// import Link from "next/link";
// import TableHeader from "@/components/ui/table/table-header";
// import dynamic from "next/dynamic";
// import {
//   useContactOptions,
//   useEmailTemplates,
//   useStoreEmail,
// } from "@/lib/api/email.api";
// import { useGetSMTPList } from "@/lib/api/smtp.api";
// import { useDebouncedValue } from "@mantine/hooks";
// import { IconCheck, IconMailBolt, IconX } from "@tabler/icons-react";
// import { notifications } from "@mantine/notifications";

// const JoditEditor = dynamic(() => import("@/components/ui/JoditWrapper"), {
//   ssr: false,
//   loading: () => (
//     <div className="h-[400px] w-full bg-gray-50 animate-pulse border rounded-md" />
//   ),
// });

// export default function ComposeEmailPage() {
//   const editor = useRef(null);

//   // --- States ---
//   const [content, setContent] = useState("");
//   const [useTemplate, setUseTemplate] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
//   const [selectedSmtp, setSelectedSmtp] = useState<string | null>(null);
//   const [ccEmails, setCcEmails] = useState<string[]>([]);
//   const [bccEmails, setBccEmails] = useState<string[]>([]);
//   const [subject, setSubject] = useState("");
//   const [showCcBcc, setShowCcBcc] = useState(false);
//   const [error, setError] = useState("");
//   const [toEmails, setToEmails] = useState<string[]>([]);
//   const [file, setFile] = useState<File | null>(null);

//   // Search States
//   const [toSearch, setToSearch] = useState("");
//   const [ccSearch, setCcSearch] = useState("");
//   const [bccSearch, setBccSearch] = useState("");
//   const [templateSearch, setTemplateSearch] = useState("");

//   const [debouncedToSearch] = useDebouncedValue(toSearch, 400);
//   const [debouncedCcSearch] = useDebouncedValue(ccSearch, 400);
//   const [debouncedBccSearch] = useDebouncedValue(bccSearch, 400);
//   const [debouncedTemplateSearch] = useDebouncedValue(templateSearch, 400);

//   // --- API Queries ---
//   const { data: toOptions = [], isFetching: loadingTo } = useContactOptions(debouncedToSearch);
//   const { data: ccOptions = [], isFetching: loadingCc } = useContactOptions(debouncedCcSearch);
//   const { data: bccOptions = [], isFetching: loadingBcc } = useContactOptions(debouncedBccSearch);
//   const { data: templates = [], isFetching: templateLoading } = useEmailTemplates(debouncedTemplateSearch);
//   const { data: smtpResponse, isLoading: loadingSmtp } = useGetSMTPList({ page: 1 });

//   const { mutate: sendEmail, isPending } = useStoreEmail();

//   const focusStyles = { input: "focus-within:!border-[#5F61E6] focus-within:!ring-1 focus-within:!ring-[#5F61E6] transition-all" };

//   // --- Mappings ---
//   const smtpOptions = useMemo(() => {
//     if (!smtpResponse?.data) return [];
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     return smtpResponse.data.map((item: any) => ({
//       value: item.id.toString(),
//       label: `${item.mail_from_name} <${item.mail_from_address}>`,
//     }));
//   }, [smtpResponse]);

//   // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   const getCombinedData = (apiData: any[], selectedValues: string[]) => {
//     const apiItems = apiData?.map(item => ({ 
//       value: String(item.value), 
//       label: String(item.label) 
//     })) || [];
//     const manualEntries = selectedValues
//       .filter((val) => !apiItems.some((opt) => opt.value === val))
//       .map((val) => ({ value: val, label: val }));
//     return [...apiItems, ...manualEntries];
//   };

//   const memoToData = useMemo(() => getCombinedData(toOptions, toEmails), [toOptions, toEmails]);
//   const memoCcData = useMemo(() => getCombinedData(ccOptions, ccEmails), [ccOptions, ccEmails]);
//   const memoBccData = useMemo(() => getCombinedData(bccOptions, bccEmails), [bccOptions, bccEmails]);

//   const templateOptions = useMemo(() => {
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     return templates.map((template: any) => ({
//       value: template.id.toString(),
//       label: template.name,
//     }));
//   }, [templates]);

//   // --- Handlers ---
//   const handleKeyDown = (
//     e: React.KeyboardEvent, 
//     search: string, 
//     setSearch: (v: string) => void, 
//     setEmails: React.Dispatch<React.SetStateAction<string[]>>
//   ) => {
//     if (e.key === "Enter" && search.trim().length > 0) {
//       e.preventDefault();
//       setEmails((current) => {
//         if (current.includes(search.trim())) return current;
//         return [...current, search.trim()];
//       });
//       setSearch("");
//     }
//   };

//   const handleSend = () => {
//     if (!selectedSmtp) { setError("Please select a sender email (SMTP)."); return; }
//     if (toEmails.length === 0) { setError("At least one recipient is required."); return; }
//     if (!subject) { setError("Subject is required."); return; }

//     setError("");

//     // --- FormData Construction ---
//     const formData = new FormData();
//     formData.append("subject", subject);
//     formData.append("body", content);
//     formData.append("body_type", "custom");
//     formData.append("setting_smtp_id", selectedSmtp);
//     formData.append("company_id", "1");

//     // Arrays must be appended individually with [] in the key
//     toEmails.forEach((email) => formData.append("contacts[]", email));
//     ccEmails.forEach((email) => formData.append("cc_emails[]", email));
//     bccEmails.forEach((email) => formData.append("bcc_emails[]", email));

//     // Append the file if it exists
//     if (file) {
//       formData.append("attachment[]", file);
//     }

//     sendEmail(formData, {
//       onSuccess: () => {
//         notifications.show({
//           title: "Success",
//           message: "Email has been sent successfully!",
//           color: "green",
//           icon: <IconCheck size={18} />,
//         });
//         // Reset form
//         setSubject("");
//         setContent("");
//         setToEmails([]);
//         setCcEmails([]);
//         setBccEmails([]);
//         setFile(null);
//         setSelectedSmtp(null);
//       },
//       // eslint-disable-next-line @typescript-eslint/no-explicit-any
//       onError: (err: any) => {
//         notifications.show({
//           title: "Sending Failed",
//           message: err.response?.data?.message || "There was an error sending the email.",
//           color: "red",
//           icon: <IconX size={18} />,
//         });
//       },
//     });
//   };

//   const config = useMemo(() => ({
//       readonly: false,
//       placeholder: 'Start typing...',
//       height: 400,
//       toolbarSticky: false,
//       buttons: ['bold', 'italic', 'underline', 'eraser', '|', 'fontsize', 'brush', '|', 'ul', 'ol', 'align', '|', 'link', 'image', 'video', '|', 'fullsize', 'source'],
//       showCharsCounter: false,
//       showWordsCounter: false,
//       showXPathInStatusbar: false
//   }), []);

//   return (
//     <Paper shadow="xs" radius="lg" p="xl" mt="md" withBorder className="bg-white">
//       <TableHeader
//         label="Compose Email"
//         icon={<MdEmail size={24} />}
//         rightSection={
//           <Button component={Link} href="/dashboard/email/email-list" bg="#5F61E6">
//             Back to List
//           </Button>
//         }
//       />

//       <Stack gap="lg">
//         {error && (
//           <Notification color="red" onClose={() => setError("")}>
//             {error}
//           </Notification>
//         )}

//         {/* FROM */}
//         <Flex align="center" gap="md">
//           <Text fw={600} w={80} size="sm" c="gray.7">Send from:</Text>
//           <Select
//             placeholder={loadingSmtp ? "Loading senders..." : "Select sender email"}
//             data={smtpOptions}
//             value={selectedSmtp}
//             onChange={setSelectedSmtp}
//             className="flex-1"
//             classNames={focusStyles}
//             searchable
//             leftSection={loadingSmtp ? <Loader size="xs" /> : <IconMailBolt size={16} />}
//             styles={{ input: { height: "42px" } }}
//           />
//         </Flex>

//         {/* To */}
//         <Flex align="center" gap="md">
//           <Text fw={600} w={80} size="sm" c="gray.7">To:</Text>
//           <MultiSelect
//             value={toEmails}
//             onChange={setToEmails}
//             data={memoToData}
//             searchable
//             clearable
//             searchValue={toSearch}
//             onSearchChange={setToSearch}
//             onKeyDown={(e) => handleKeyDown(e, toSearch, setToSearch, setToEmails)}
//             placeholder="Type email and press Enter"
//             className="flex-1"
//             classNames={focusStyles}
//           />
//           <Button variant="outline" color="gray" size="sm" fw={500} onClick={() => setShowCcBcc(!showCcBcc)}>
//             Cc/Bcc
//           </Button>
//         </Flex>

//         {showCcBcc && (
//           <Stack gap="sm">
//             <Flex align="center" gap="md">
//               <Text fw={600} w={80} size="sm" c="gray.7" ml={40}>Cc:</Text>
//               <MultiSelect
//                 value={ccEmails}
//                 onChange={setCcEmails}
//                 data={memoCcData}
//                 searchable
//                 searchValue={ccSearch}
//                 onSearchChange={setCcSearch}
//                 onKeyDown={(e) => handleKeyDown(e, ccSearch, setCcSearch, setCcEmails)}
//                 placeholder="Type and press Enter"
//                 className="flex-1"
//                 classNames={focusStyles}
//               />
//             </Flex>
//             <Flex align="center" gap="md">
//               <Text fw={600} w={80} size="sm" c="gray.7" ml={40}>Bcc:</Text>
//               <MultiSelect
//                 value={bccEmails}
//                 onChange={setBccEmails}
//                 data={memoBccData}
//                 searchable
//                 searchValue={bccSearch}
//                 onSearchChange={setBccSearch}
//                 onKeyDown={(e) => handleKeyDown(e, bccSearch, setBccSearch, setBccEmails)}
//                 placeholder="Type and press Enter"
//                 className="flex-1"
//                 classNames={focusStyles}
//               />
//             </Flex>
//           </Stack>
//         )}

//         {/* Subject */}
//         <Flex align="center" gap="md">
//           <Text fw={600} w={80} size="sm" c="gray.7">Subject:</Text>
//           <TextInput
//             value={subject}
//             onChange={(e) => setSubject(e.currentTarget.value)}
//             placeholder="Enter subject"
//             className="flex-1"
//             styles={{ input: { height: "42px" } }}
//             classNames={focusStyles}
//           />
//         </Flex>

//         {/* Attachment */}
//         <Flex align="center" gap="md">
//           <Text fw={600} w={80} size="sm" c="gray.7">Attachment:</Text>
//           <FileInput
//             placeholder="Attach a file"
//             value={file}
//             onChange={setFile}
//             className="flex-1"
//             classNames={focusStyles}
//             leftSection={<AiOutlinePaperClip size={16} />}
//             clearable
//           />
//         </Flex>

//         {/* Template */}
//         <Box>
//           <Group mb="xs">
//             <Switch
//               checked={useTemplate}
//               onChange={(e) => setUseTemplate(e.currentTarget.checked)}
//               label={<Text size="sm" fw={600} c="gray.7">Use Template</Text>}
//               color="indigo"
//             />
//           </Group>
//           {useTemplate && (
//             <Select
//               placeholder="--Choose template--"
//               data={templateOptions}
//               searchable
//               value={selectedTemplate}
//               onSearchChange={setTemplateSearch}
//               onChange={(value) => {
//                 setSelectedTemplate(value);
//                 // eslint-disable-next-line @typescript-eslint/no-explicit-any
//                 const selected = templates.find((t: any) => t.id.toString() === value);
//                 if (selected) setContent(selected.body);
//               }}
//               styles={{ input: { height: "42px" } }}
//               classNames={focusStyles}
//             />
//           )}
//         </Box>

//         {/* Editor */}
//         <div className="relative z-0 rounded-md overflow-hidden">
//           {!useTemplate ? (
//             <JoditEditor
//               ref={editor}
//               value={content}
//               config={config}
//               onBlur={(newContent: string) => setContent(newContent)}
//             />
//           ) : (
//             <div className="bg-gray-50 p-4 min-h-[400px] border rounded-md">
//               <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
//             </div>
//           )}
//         </div>

//         <Flex justify="flex-start">
//           <Button
//             leftSection={<MdSend size={18} />}
//             bg="#5F61E6"
//             size="md"
//             px="xl"
//             onClick={handleSend}
//             loading={isPending}
//           >
//             Send
//           </Button>
//         </Flex>
//       </Stack>
//     </Paper>
//   );
// }

"use client";

import React, { useState, useRef, useMemo } from "react";
import {
  Paper,
  Text,
  Flex,
  Button,
  TextInput,
  Switch,
  Group,
  Stack,
  Notification,
  Select,
  Box,
  Loader,
  FileInput,
  Pill,
  PillsInput,
  Combobox,
  useCombobox,
  CheckIcon,
  Menu,
  Modal,
} from "@mantine/core";
import { MdEmail, MdSend } from "react-icons/md";
import { AiOutlinePaperClip, AiOutlineReload } from "react-icons/ai";
import { IoSparklesOutline, IoEllipsisHorizontal, IoTextOutline } from "react-icons/io5";
import Link from "next/link";
import TableHeader from "@/components/ui/table/table-header";
import dynamic from "next/dynamic";
import {
  useContactOptions,
  useEmailTemplates,
  useStoreEmail,
} from "@/lib/api/email.api";
import { useGetSMTPList } from "@/lib/api/smtp.api";
import { useDebouncedValue, useDisclosure } from "@mantine/hooks";
import { IconCheck, IconMailBolt, IconX } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { useRewriteText, useGenerateSubject, ReplyTone } from "@/lib/api/ai.api";
import AIRewriteModal from "@/components/email/AIRewriteModal";
import SpamCheckPanel from '@/components/email/SpamCheckPanel';
import TestSendModal from '@/components/email/TestSendModal';

const JoditEditor = dynamic(() => import("@/components/ui/JoditWrapper"), {
  ssr: false,
  loading: () => <div className="h-[400px] w-full bg-gray-50 animate-pulse border rounded-md" />,
});

export default function ComposeEmailPage() {
  const editor = useRef(null);

  // --- States ---
  const [content, setContent] = useState("");
  const [useTemplate, setUseTemplate] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedSmtp, setSelectedSmtp] = useState<string | null>(null);
  const [ccEmails, setCcEmails] = useState<string[]>([]);
  const [bccEmails, setBccEmails] = useState<string[]>([]);
  const [toEmails, setToEmails] = useState<string[]>([]);
  const [subject, setSubject] = useState("");
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Search States
  const [toSearch, setToSearch] = useState("");
  const [ccSearch, setCcSearch] = useState("");
  const [bccSearch, setBccSearch] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");

  const [debouncedToSearch] = useDebouncedValue(toSearch, 400);
  const [debouncedCcSearch] = useDebouncedValue(ccSearch, 400);
  const [debouncedBccSearch] = useDebouncedValue(bccSearch, 400);
  const [debouncedTemplateSearch] = useDebouncedValue(templateSearch, 400);

  // --- API Queries ---
  // Inside ComposeEmailPage function
  const { data: toOptions = [], isFetching: loadingTo } = useContactOptions(debouncedToSearch, "to");
  const { data: ccOptions = [], isFetching: loadingCc } = useContactOptions(debouncedCcSearch, "cc");
  const { data: bccOptions = [], isFetching: loadingBcc } = useContactOptions(debouncedBccSearch, "bcc");
  const { data: templates = [], isFetching: templateLoading } = useEmailTemplates(debouncedTemplateSearch);
  const { data: smtpResponse, isLoading: loadingSmtp } = useGetSMTPList({ page: 1 });

  const { mutate: sendEmail, isPending } = useStoreEmail();

  const rewriteText = useRewriteText();
  const generateSubject = useGenerateSubject();
  const [rewriteOpened, { open: openRewrite, close: closeRewrite }] = useDisclosure(false);
  const [spamOpened, { open: openSpam, close: closeSpam }] = useDisclosure(false);
  const [testOpened, { open: openTest, close: closeTest }] = useDisclosure(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const handleImproveGrammar = () => {
    if (!content) return;
    setPendingAction('improve_grammar');
    rewriteText.mutate(
      { text: content, tone: "professional", action: "improve_grammar" },
      { onSuccess: (result) => { setContent(result.rewritten_text); setPendingAction(null); },
        onError: () => setPendingAction(null) }
    );
  };

  const handleChangeTone = (tone: ReplyTone) => {
    if (!content) return;
    setPendingAction('change_tone');
    rewriteText.mutate(
      { text: content, tone, action: "change_tone" },
      { onSuccess: (result) => { setContent(result.rewritten_text); setPendingAction(null); },
        onError: () => setPendingAction(null) }
    );
  };

  const handleRewriteApply = (rewritten: string) => {
    setContent(rewritten);
  };

  // --- Mappings ---
  const smtpOptions = useMemo(() => {
    if (!smtpResponse?.data) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return smtpResponse.data.map((item: any) => ({
      value: item.id.toString(),
      label: `${item.mail_from_name} <${item.mail_from_address}> <${item.company?.company_name || 'Unnamed Company'}>`,
    }));
  }, [smtpResponse]);

  const templateOptions = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return templates.map((template: any) => ({
      value: template.id.toString(),
      label: template.name,
    }));
  }, [templates]);

  // --- Handlers ---
  const handleSend = () => {
    if (!selectedSmtp) { setError("Please select a sender email."); return; }
    if (toEmails.length === 0) { setError("At least one recipient is required."); return; }
    if (!subject) { setError("Subject is required."); return; }

    const formData = new FormData();
    formData.append("subject", subject);
    formData.append("body", content);
    formData.append("body_type", "custom");
    formData.append("setting_smtp_id", selectedSmtp);
    formData.append("company_id", "1");

    toEmails.map(e => e.split('_#')[0]).forEach(e => formData.append("contacts[]", e));
    ccEmails.map(e => e.split('_#')[0]).forEach(e => formData.append("cc_emails[]", e));
    bccEmails.map(e => e.split('_#')[0]).forEach(e => formData.append("bcc_emails[]", e));
    if (file) formData.append("attachment[]", file); 
    sendEmail(formData, {
      onSuccess: () => {
        notifications.show({ title: "Success", message: "Email sent!", color: "green", icon: <IconCheck /> });
        setSubject(""); setContent(""); setToEmails([]); setCcEmails([]); setBccEmails([]); setFile(null); setSelectedSmtp(null); setUseTemplate(false); setSelectedTemplate(null);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onError: (err: any) => {
        notifications.show({ title: "Failed", message: err.response?.data?.message || "Error", color: "red", icon: <IconX /> });
      }
    });
  };

  const config = useMemo(() => ({
      readonly: false,
      placeholder: 'Start typing...',
      height: 400,
      toolbarSticky: false,
      buttons: ['bold', 'italic', 'underline', 'eraser', '|', 'fontsize', 'brush', '|', 'ul', 'ol', 'align', '|', 'link', 'image', 'video', '|', 'fullsize', 'source'],
      showCharsCounter: false,
      showWordsCounter: false,
      showXPathInStatusbar: false
    }), []);

  return (
    <Paper shadow="xs" radius="lg" p="xl" mt="md" withBorder className="bg-white">
      <TableHeader
        label="Compose Email"
        icon={<MdEmail size={24} />}
        rightSection={
          <Button component={Link} href="/dashboard/email/email-list" bg="#5F61E6">
            Back to List
          </Button>
        }
      />

      <Stack gap="lg" mt="xl">
        {error && <Notification color="red" onClose={() => setError("")}>{error}</Notification>}

        {/* FROM */}
        <Flex align="center" gap="md">
          <Text fw={600} w={80} size="sm" c="gray.7">Send from:</Text>
          <Select
            placeholder={loadingSmtp ? "Loading..." : "Select sender email"}
            data={smtpOptions}
            value={selectedSmtp}
            onChange={setSelectedSmtp}
            className="flex-1"
            searchable
            leftSection={loadingSmtp ? <Loader size="xs" /> : <IconMailBolt size={16} />}
            styles={{ input: { height: "42px" } }}
          />
        </Flex>

        {/* RECIPIENTS (TO) */}
        <EmailMultiSelect
          label="To"
          value={toEmails}
          onChange={setToEmails}
          data={toOptions}
          search={toSearch}
          onSearch={setToSearch}
          placeholder="Type email and press Enter"
          loading={loadingTo}
        />

        <Group ml={95}>
            <Text 
                size="xs" 
                c="#5F61E6" 
                className="cursor-pointer hover:underline font-semibold" 
                onClick={() => setShowCcBcc(!showCcBcc)}
            >
                {showCcBcc ? "- Hide Cc/Bcc" : "+ Show Cc/Bcc"}
            </Text>
        </Group>

        {showCcBcc && (
          <Stack gap="sm">
            <EmailMultiSelect
              label="Cc"
              value={ccEmails}
              onChange={setCcEmails}
              data={ccOptions}
              search={ccSearch}
              onSearch={setCcSearch}
              placeholder="Add Cc"
              loading={loadingCc}
            />
            <EmailMultiSelect
              label="Bcc"
              value={bccEmails}
              onChange={setBccEmails}
              data={bccOptions}
              search={bccSearch}
              onSearch={setBccSearch}
              placeholder="Add Bcc"
              loading={loadingBcc}
            />
          </Stack>
        )}

        {/* Subject */}
        <Flex align="center" gap="md">
          <Text fw={600} w={80} size="sm" c="gray.7">Subject:</Text>
          <TextInput
            value={subject}
            onChange={(e) => setSubject(e.currentTarget.value)}
            placeholder="Enter subject"
            className="flex-1"
            styles={{ input: { height: "42px" } }}
          />
          <Button
            size="xs"
            variant="outline"
            color="yellow"
            leftSection={<IoSparklesOutline size={14} />}
            onClick={() => {
              if (!content) return;
              generateSubject.mutate(
                { body: content },
                { onSuccess: (result) => setSubject(result.subject) },
              );
            }}
            loading={generateSubject.isPending}
            disabled={!content}
            style={{ whiteSpace: "nowrap" }}
          >
            Generate Subject
          </Button>
        </Flex>

        {/* Attachment */}
        <Flex align="center" gap="md">
          <Text fw={600} w={80} size="sm" c="gray.7">Files:</Text>
          <FileInput
            placeholder="Attach a file"
            value={file}
            onChange={setFile}
            className="flex-1"
            leftSection={<AiOutlinePaperClip size={16} />}
            clearable
          />
        </Flex>

        {/* Template */}
        <Box>
          <Switch
            mb="xs"
            checked={useTemplate}
            onChange={(e) => setUseTemplate(e.currentTarget.checked)}
            label={<Text size="sm" fw={600} c="gray.7">Use Template</Text>}
            color="indigo"
          />
          {useTemplate && (
            <Select
              placeholder="--Choose template--"
              data={templateOptions}
              searchable
              value={selectedTemplate}
              onSearchChange={setTemplateSearch}
              onChange={(value) => {
                setSelectedTemplate(value);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const selected = templates.find((t: any) => t.id.toString() === value);
                if (selected) setContent(selected.body);
              }}
              styles={{ input: { height: "42px" } }}
            />
          )}
        </Box>

        {/* Editor */}
        <div className="relative z-0">
          {!useTemplate ? (
            <>
              {/* AI Action Buttons */}
              <Paper p="sm" radius="md" mb="md">
                <Group gap="xs" wrap="wrap">
                  <Button size="xs" variant="outline" color="yellow" leftSection={<IoSparklesOutline size={14} />} onClick={openRewrite}>
                    AI Rewrite
                  </Button>
                  <Button size="xs" variant="outline" color="teal" leftSection={<AiOutlineReload size={14} />} onClick={handleImproveGrammar} loading={pendingAction === 'improve_grammar'} disabled={!content}>
                    Improve Grammar
                  </Button>
                  <Menu shadow="md" width={200}>
                    <Menu.Target>
                      <Button size="xs" variant="outline" color="gray" loading={!!pendingAction} rightSection={<IoEllipsisHorizontal size={14} />}>
                        More
                      </Button>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item leftSection={<IoTextOutline size={14} />} onClick={() => handleChangeTone("formal")} disabled={!content || !!pendingAction}>
                        Change Tone (Formal)
                      </Menu.Item>
                      <Menu.Item leftSection={<IoTextOutline size={14} />} onClick={() => handleChangeTone("friendly")} disabled={!content || !!pendingAction}>
                        Change Tone (Friendly)
                      </Menu.Item>
                      <Menu.Item leftSection={<IoTextOutline size={14} />} onClick={() => handleChangeTone("concise")} disabled={!content || !!pendingAction}>
                        Change Tone (Concise)
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                  {/* Preview removed on compose page */}
                  <Button size="xs" variant="outline" color="gray" onClick={() => openSpam()} disabled={!useTemplate && !content}>Spam Check</Button>
                  <Button size="xs" variant="outline" color="green" onClick={() => openTest()} disabled={!useTemplate && !content}>Send Test</Button>
                </Group>
              </Paper>

              <JoditEditor
                ref={editor}
                value={content}
                config={config}
                onBlur={(newContent: string) => setContent(newContent)}
              />

              <AIRewriteModal
                opened={rewriteOpened}
                onClose={closeRewrite}
                text={content}
                onApply={handleRewriteApply}
              />
              {/* Preview panel removed for compose page */}
              <Modal opened={spamOpened} onClose={closeSpam} title="Spam Check">
                <SpamCheckPanel templateId={useTemplate && selectedTemplate ? Number(selectedTemplate) : undefined} html={useTemplate ? undefined : content} vars={{}} />
              </Modal>
              <TestSendModal opened={testOpened} onClose={closeTest} templateId={useTemplate && selectedTemplate ? Number(selectedTemplate) : undefined} vars={{}} html={useTemplate ? undefined : content} />
            </>
          ) : (
            <div className="bg-gray-50 p-4 min-h-[400px] border rounded-md prose max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
          )}
        </div>

        <Button
          leftSection={<MdSend size={18} />}
          bg="#5F61E6"
          size="md"
          w="fit-content"
          onClick={handleSend}
          loading={isPending}
        >
          Send Email
        </Button>
      </Stack>
    </Paper>
  );
}

const EmailMultiSelect = ({ 
  value, 
  onChange, 
  data, 
  search, 
  onSearch, 
  placeholder, 
  label,
  loading 
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
}: any) => {
  const combobox = useCombobox({ 
    onDropdownClose: () => combobox.resetSelectedOption() 
  });

  const valueNorm = (v: string) => v.split("_#")[0];
  const isInList = (v: string) => value.some((item: string) => valueNorm(item) === valueNorm(v));

  const handleValueSelect = (val: string) => {
    onChange((current: string[]) => {
      const existingIdx = current.findIndex((v) => valueNorm(v) === valueNorm(val));
      if (existingIdx >= 0) return current.filter((_, i) => i !== existingIdx);
      return [...current, val];
    });
  };

  const handleValueRemove = (val: string) => 
    onChange((current: string[]) => current.filter((v) => v !== val));

  const values = value.map((item: string, idx: number) => (
    <Pill key={`${item}_${idx}`} withRemoveButton onRemove={() => handleValueRemove(item)}>
      {valueNorm(item)}
    </Pill>
  ));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const options = data.map((item: any, index: number) => (
    <Combobox.Option value={item.value} key={`${item.value}_${index}`} active={isInList(item.value)}>
      <Group gap="xs" wrap="nowrap">
        {isInList(item.value) ? <CheckIcon size={12} /> : null}
        <Stack gap={0}>
          <Text size="sm" fw={500}>
            {item.raw?.name || item.value} 
            <Text span size="xs" c="dimmed" ml={5}>&lt;{item.value}&gt;</Text>
          </Text>
          {item.raw?.company?.company_name && (
            <Text size="xs" c="indigo" fw={600}>
              {item.raw.company.company_name}
            </Text>
          )}
        </Stack>
      </Group>
    </Combobox.Option>
  ));

  return (
    <Flex align="flex-start" gap="md" w="100%">
      <Text fw={600} w={80} size="sm" c="gray.7" mt={10}>{label}:</Text>
      <Combobox 
        store={combobox} 
        onOptionSubmit={handleValueSelect} 
        withinPortal={false}
      >
        <Combobox.DropdownTarget>
          <PillsInput
            onClick={() => combobox.openDropdown()}
            className="flex-1"
            styles={{ input: { minHeight: "42px" } }}
          >
            <Pill.Group>
              {values}
              <Combobox.EventsTarget>
                <PillsInput.Field
                  placeholder={placeholder}
                  value={search}
                  onChange={(event) => {
                    combobox.openDropdown();
                    combobox.updateSelectedOptionIndex();
                    onSearch(event.currentTarget.value);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Backspace" && search.length === 0) {
                      handleValueRemove(value[value.length - 1]);
                    }
                    if (event.key === "Enter" && search.trim().length > 0) {
                      event.preventDefault();
                      const newEmail = search.trim();
                      if (!isInList(newEmail)) {
                        handleValueSelect(`${newEmail}_#${Date.now()}`);
                      }
                      onSearch("");
                    }
                  }}
                />
              </Combobox.EventsTarget>
            </Pill.Group>
          </PillsInput>
        </Combobox.DropdownTarget>

        <Combobox.Dropdown>
          <Combobox.Options>
            {/* If React Query is fetching, show loader. 
              This prevents "Double Data" because the old list is hidden 
              immediately when a new search starts.
            */}
            {loading ? (
              <Flex p="md" justify="center"><Loader size="sm" /></Flex>
            ) : options.length > 0 ? (
              options
            ) : (
              <Combobox.Empty>
                {search.length > 0 ? "No contacts found" : "Type to search..."}
              </Combobox.Empty>
            )}
          </Combobox.Options>
        </Combobox.Dropdown>
      </Combobox>
    </Flex>
  );
};
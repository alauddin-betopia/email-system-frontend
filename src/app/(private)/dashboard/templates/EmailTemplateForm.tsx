
"use client";

import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Paper, Box, Text, Flex, Button, TextInput, Stack, Group, Select, LoadingOverlay, Menu, Loader, Alert, Tabs, Modal } from '@mantine/core';
import { AiOutlineMail, AiOutlineUnorderedList, AiOutlineReload, AiOutlineUndo, AiOutlineHistory } from 'react-icons/ai';
import { IoSparklesOutline, IoEllipsisHorizontal, IoTextOutline } from 'react-icons/io5';
import { useRouter } from 'next/navigation';
import { useEmailCreateMutation, useEmailUpdateMutation, useGetEmailTemplateById, useGetTemplateVersions } from '@/lib/api/email-template.api';
import { useGetCompanyList } from '@/lib/api/company.api';
import { useEmailSummary, useRewriteText, useGenerateReply, ReplyTone } from '@/lib/api/ai.api';
import { notifications } from '@mantine/notifications';
import AIRewriteModal from '@/components/email/AIRewriteModal';
import VersionHistory from '@/components/email-template/VersionHistory';
import SpamCheckPanel from '@/components/email/SpamCheckPanel';
import TestSendModal from '@/components/email/TestSendModal';
import { useDisclosure } from '@mantine/hooks';
import { useAuthStore } from '@/store/auth-store';

// Jodit must be dynamic for Next.js to avoid SSR issues
const JoditEditor = dynamic(() => import('@/components/ui/JoditWrapper'), { 
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-gray-50 animate-pulse border rounded-md" />
});

interface Props {
    id?: string;
}

export default function EmailTemplateForm({ id }: Props) {
    const router = useRouter();
    const isEdit = !!id;
    const currentUserId = useAuthStore((s) => s.user?.id);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const editor = useRef<any>(null);

    const [name, setName] = useState('');
    const [content, setContent] = useState('');
    const [originalContent, setOriginalContent] = useState('');
    const [companyId, setCompanyId] = useState<string | null>(null);
    
    const [rewriteOpened, { open: openRewrite, close: closeRewrite }] = useDisclosure(false);
    const [spamOpened, { open: openSpam, close: closeSpam }] = useDisclosure(false);
    const [testOpened, { open: openTest, close: closeTest }] = useDisclosure(false);

    const emailSummary = useEmailSummary();
    const rewriteText = useRewriteText();
    const generateReply = useGenerateReply();
    const [pendingAction, setPendingAction] = useState<string | null>(null);

    const { data: existingData, isLoading: isFetching } = useGetEmailTemplateById(id || null);
    const { data: companies } = useGetCompanyList({ page: 1, per_page: 100 });
    const { data: versionsData } = useGetTemplateVersions(isEdit ? Number(id) : null, 1);

    const createMutation = useEmailCreateMutation();
    const updateMutation = useEmailUpdateMutation();

    const versionCount = versionsData?.total ?? 0;

    const companyOptions = companies?.data?.map(c => ({ 
        value: c.id.toString(), 
        label: c.company_name 
    })) || [];

    // Pre-select company from existing data (edit) or auto-select user's company (create)
    useEffect(() => {
        if (existingData) {
            setName(existingData.name);
            setContent(existingData.body);
            setOriginalContent(existingData.body);
            setCompanyId(existingData.company_id?.toString() ?? null);
        }
    }, [existingData]);

    // Auto-select company on create when only one company is available
    useEffect(() => {
        if (!isEdit && companyOptions.length === 1 && !companyId) {
            setCompanyId(companyOptions[0].value);
        }
    }, [companyOptions, isEdit, companyId]);

    // Force Select to re-evaluate label when both value and options are ready
    const selectKey = isEdit ? `company-${companyId}-${companyOptions.length}` : 'company-create';

    const handleInsertVariable = (variable: string) => {
        const tag = `{{${variable}}}`;
        const joditInstance = editor.current?.component?.editor || editor.current?.component || editor.current;
        
        if (joditInstance) {
            joditInstance.focus();
            joditInstance.selection.insertHTML(tag);
            setContent(joditInstance.value);
        } else {
            setContent((prev) => prev + tag);
        }
    };

    // const handleSave = () => {
    //     const payload = { 
    //         name, 
    //         body: content, 
    //         company_id: Number(companyId),
    //         email_default_header_status: headerStatus,
    //         email_default_footer_status: footerStatus,
    //         created_by: 1, 
    //         updated_by: 1 
    //     };

    //     const redirectUrl = '/dashboard/templates/template-list';

    //     if (isEdit) {
    //         updateMutation.mutate(
    //             { id: Number(id), payload }, 
    //             { onSuccess: () => router.push(redirectUrl) }
    //         );
    //     } else {
    //         createMutation.mutate(
    //             payload, 
    //             { onSuccess: () => router.push(redirectUrl) }
    //         );
    //     }
    // };

    const handleSave = () => {
    // 1. Check if fields are empty
    if (!name.trim() || !companyId) {
        // 2. Show the Mantine Notification
        notifications.show({
            title: 'Missing Information',
            message: 'Please provide Template Name, Company and Email body.',
            color: 'red',
            position: 'top-right',
            autoClose: 5000,
        });

        // 3. Stop the function here so it doesn't save
        return;
    }

    // 4. If not empty, proceed with the payload and mutation
    const redirectUrl = '/dashboard/templates/template-list';

    if (isEdit) {
        const payload = { 
            name, 
            body: content, 
            company_id: Number(companyId),
            updated_by: currentUserId || 1 
        };
        updateMutation.mutate(
            { id: Number(id), payload }, 
            { onSuccess: () => router.push(redirectUrl) }
        );
    } else {
        const payload = { 
            name, 
            body: content, 
            company_id: Number(companyId),
            created_by: currentUserId || 1, 
            updated_by: currentUserId || 1 
        };
        createMutation.mutate(
            payload, 
            { onSuccess: () => router.push(redirectUrl) }
        );
    }
};

    const handleSummarize = useCallback(() => {
        if (!content) return;
        emailSummary.mutate({ body: content, email_id: null });
    }, [content, emailSummary]);

    const handleImproveGrammar = useCallback(() => {
        if (!content) return;
        setPendingAction('improve_grammar');
        rewriteText.mutate(
            { text: content, tone: "professional", action: "improve_grammar" },
            { onSuccess: (result) => { setContent(result.rewritten_text); setPendingAction(null); },
              onError: () => setPendingAction(null) }
        );
    }, [content, rewriteText]);

    const handleChangeTone = useCallback(
        (tone: ReplyTone) => {
            if (!content) return;
            setPendingAction('change_tone');
            rewriteText.mutate(
                { text: content, tone, action: "change_tone" },
                { onSuccess: (result) => { setContent(result.rewritten_text); setPendingAction(null); },
                  onError: () => setPendingAction(null) }
            );
        },
        [content, rewriteText]
    );

    const handleGenerateReply = useCallback(
        (tone: ReplyTone = "professional") => {
            if (!content) return;
            generateReply.mutate(
                { conversation: content, tone },
                { onSuccess: (result) => setContent((prev) => prev + "\n\n---\n\n" + result.suggested_reply) }
            );
        },
        [content, generateReply]
    );

    const handleRewriteApply = useCallback((rewritten: string) => {
        setContent(rewritten);
    }, []);

    const handleReset = useCallback(() => {
        setContent(originalContent);
        emailSummary.reset();
        rewriteText.reset();
        generateReply.reset();
    }, [originalContent, emailSummary, rewriteText, generateReply]);

    const summaryResult = emailSummary.data?.summary ?? null;

    const config = useMemo(() => ({
        readonly: false,
        placeholder: 'Start typing...',
        height: 400,
        toolbarSticky: false,
        buttons: [
            'bold', 'italic', 'underline', 'eraser', '|', 
            'fontsize', 'brush', '|', 
            'ul', 'ol', 'align', '|', 
            'link', 'image', 'video', '|', 
            'fullsize', 'source'
        ],
        showCharsCounter: false,
        showWordsCounter: false,
        showXPathInStatusbar: false
    }), []);

    return (
        <Stack gap="md" mt={20}>
            <Flex justify="space-between" align="center">
                <Group>
                    <Box bg="#5F61E615" p={10} style={{ borderRadius: '8px' }}>
                        <AiOutlineMail size={24} color="#5F61E6" />
                    </Box>
                    <Box>
                        <Text fw={700} size="lg">{isEdit ? "Update" : "Create"} Email Template</Text>
                        <Text size="xs" c="dimmed">Add or modify your email template for automated scheduling</Text>
                    </Box>
                </Group>
                <Button 
                    color="#5F61E6" 
                    variant="outline"
                    leftSection={<AiOutlineUnorderedList size={14}/>} 
                    onClick={() => router.push('/dashboard/templates/template-list')}
                >
                    Back to List
                </Button>
            </Flex>

            {isEdit ? (
                <Tabs defaultValue="edit">
                    <Tabs.List>
                        <Tabs.Tab value="edit" leftSection={<AiOutlineMail size={14} />}>Edit</Tabs.Tab>
                        {versionCount > 1 && (
                            <Tabs.Tab value="versions" leftSection={<AiOutlineHistory size={14} />}>Version History</Tabs.Tab>
                        )}
                    </Tabs.List>

                    <Tabs.Panel value="edit" pt="md">
                        <Paper p="xl" radius="md" withBorder pos="relative">
                            <LoadingOverlay visible={isFetching} overlayProps={{ blur: 2 }} />
                            <Stack gap="lg">
                                <Group grow>
                                    <TextInput 
                                        label="Template Name" 
                                        required 
                                        placeholder="Enter Name" 
                                        value={name} 
                                        onChange={(e) => setName(e.target.value)} 
                                    />
                                    <Select 
                                        label="Company" 
                                        required 
                                        placeholder="Select Company" 
                                        data={companyOptions} 
                                        value={companyId} 
                                        onChange={setCompanyId}
                                        key={selectKey}
                                    />
                                </Group>
                                
                                <Box>
                                    <Group justify="space-between" mb={5}>
                                        <Text size="sm" fw={500}>Email Body (HTML) *</Text>
                                        {originalContent !== content && (
                                            <Button
                                                size="xs"
                                                variant="subtle"
                                                color="red"
                                                leftSection={<AiOutlineUndo size={14} />}
                                                onClick={handleReset}
                                            >
                                                Reset to Original
                                            </Button>
                                        )}
                                    </Group>

                                    <Paper p="sm" radius="md" mb="md">
                                        <Group gap="xs" wrap="wrap">
                                            <Button size="xs" variant="outline" color="yellow" leftSection={<IoSparklesOutline size={14} />} onClick={openRewrite}>
                                                AI Rewrite
                                            </Button>
                                            {/* Preview removed on template edit page */}
                                            <Button size="xs" variant="outline" color="gray" onClick={openSpam}>Spam Check</Button>
                                            <Button size="xs" variant="outline" color="green" onClick={openTest}>Send Test</Button>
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
                                        </Group>
                                    </Paper>

                                    {/* EmailPreviewPanel removed from template edit page */}
                                    <Modal opened={spamOpened} onClose={closeSpam} title="Spam Check">
                                        <SpamCheckPanel templateId={isEdit ? Number(id) : undefined} html={content} vars={{}} />
                                    </Modal>
                                    <TestSendModal opened={testOpened} onClose={closeTest} templateId={isEdit ? Number(id) : undefined} vars={{}} />

                                    {summaryResult && (
                                        <Alert color="grape" variant="light" withCloseButton onClose={() => emailSummary.reset()} mb="sm">
                                            <Text size="xs" fw={600} mb={2}>Summary:</Text>
                                            <Text size="sm">{summaryResult}</Text>
                                        </Alert>
                                    )}

                                    <Box pos="relative">
                                        {(pendingAction || generateReply.isPending) && (
                                            <Box
                                                style={{
                                                    position: 'absolute',
                                                    inset: 0,
                                                    zIndex: 10,
                                                    background: 'rgba(255,255,255,0.7)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <Group gap="xs">
                                                    <Loader size="sm" />
                                                    <Text size="sm" c="dimmed">
                                                        {pendingAction ? 'Rewriting...' : 'Generating reply...'}
                                                    </Text>
                                                </Group>
                                            </Box>
                                        )}
                                        <JoditEditor
                                            ref={editor}
                                            value={content}
                                            config={config}
                                            onBlur={(newContent: string) => setContent(newContent)}
                                            onChange={(newContent: string) => setContent(newContent)}
                                        />
                                    </Box>
                                </Box>

                                <AIRewriteModal
                                    opened={rewriteOpened}
                                    onClose={closeRewrite}
                                    text={content}
                                    onApply={handleRewriteApply}
                                />

                                <Box>
                                    <Text size="sm" fw={700} mb={10}>Insert Variables</Text>
                                    <Group>
                                        {['Name', 'Email', 'Company'].map((v) => (
                                            <Button 
                                                key={v} 
                                                variant="outline" 
                                                color="#5F61E6" 
                                                size="xs" 
                                                onClick={() => handleInsertVariable(v.toLowerCase())}
                                            >
                                                {v}
                                            </Button>
                                        ))}
                                    </Group>
                                </Box>

                                <Button 
                                    w={150} 
                                    color="#5F61E6" 
                                    onClick={handleSave} 
                                    loading={createMutation.isPending || updateMutation.isPending}
                                >
                                    Update Template
                                </Button>
                            </Stack>
                        </Paper>
                    </Tabs.Panel>

                    <Tabs.Panel value="versions" pt="md">
                        <Paper p="xl" radius="md" withBorder>
                            <VersionHistory templateId={Number(id)} currentName={name} currentBody={content} />
                        </Paper>
                    </Tabs.Panel>
                </Tabs>
            ) : (
                <Paper p="xl" radius="md" withBorder pos="relative">
                    <LoadingOverlay visible={isFetching} overlayProps={{ blur: 2 }} />
                    <Stack gap="lg">
                        <Group grow>
                            <TextInput 
                                label="Template Name" 
                                required 
                                placeholder="Enter Name" 
                                value={name} 
                                onChange={(e) => setName(e.target.value)} 
                            />
                            <Select 
                                label="Company" 
                                required 
                                placeholder="Select Company" 
                                data={companyOptions} 
                                value={companyId} 
                                onChange={setCompanyId}
                                key={selectKey}
                            />
                        </Group>

                        <Box>
                            <Group justify="space-between" mb={5}>
                                <Text size="sm" fw={500}>Email Body (HTML) *</Text>
                            </Group>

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
                                </Group>
                            </Paper>

                            {summaryResult && (
                                <Alert color="grape" variant="light" withCloseButton onClose={() => emailSummary.reset()} mb="sm">
                                    <Text size="xs" fw={600} mb={2}>Summary:</Text>
                                    <Text size="sm">{summaryResult}</Text>
                                </Alert>
                            )}

                            <Box pos="relative">
                                {(pendingAction || generateReply.isPending) && (
                                    <Box
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            zIndex: 10,
                                            background: 'rgba(255,255,255,0.7)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Group gap="xs">
                                            <Loader size="sm" />
                                            <Text size="sm" c="dimmed">
                                                {pendingAction ? 'Rewriting...' : 'Generating reply...'}
                                            </Text>
                                        </Group>
                                    </Box>
                                )}
                                <JoditEditor
                                    ref={editor}
                                    value={content}
                                    config={config}
                                    onBlur={(newContent: string) => setContent(newContent)}
                                    onChange={(newContent: string) => setContent(newContent)}
                                />
                            </Box>
                        </Box>

                        <AIRewriteModal
                            opened={rewriteOpened}
                            onClose={closeRewrite}
                            text={content}
                            onApply={handleRewriteApply}
                        />

                        <Box>
                            <Text size="sm" fw={700} mb={10}>Insert Variables</Text>
                            <Group>
                                {['Name', 'Email', 'Company'].map((v) => (
                                    <Button 
                                        key={v} 
                                        variant="outline" 
                                        color="#5F61E6" 
                                        size="xs" 
                                        onClick={() => handleInsertVariable(v.toLowerCase())}
                                    >
                                        {v}
                                    </Button>
                                ))}
                            </Group>
                        </Box>

                        <Button 
                            w={150} 
                            color="#5F61E6" 
                            onClick={handleSave} 
                            loading={createMutation.isPending || updateMutation.isPending}
                        >
                            Save Template
                        </Button>
                    </Stack>
                </Paper>
            )}
        </Stack>
    );
}

"use client";
import React from 'react';
import { 
    Modal, 
    Button, 
    TextInput, 
    Group, 
    Alert, 
    Select, 
    Grid, 
    Text,
    Stack
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { showNotification } from '@mantine/notifications';
import { BatchRecordDetail } from '@/types/batch';
import { useUpdateBatchRecord } from '@/lib/api/batchedit.api'; 
import { IconAlertCircle, IconCheck, IconX } from '@tabler/icons-react';

interface BatchDetailEditModalProps {
    opened: boolean;
    onClose: () => void;
    record: BatchRecordDetail | null;
    refetchDetails: () => void;
}

export default function BatchDetailEditModal({ opened, onClose, record, refetchDetails }: BatchDetailEditModalProps) {
    const updateMutation = useUpdateBatchRecord();

    const form = useForm({
        initialValues: {
            name: '',
            email: '',
            phone_number: '',
            address: '',
            date_of_birth: '',
            date_of_joining: '',
            employee_code: '',
            status: 'active',
            // System fields
            company_id: null as number | null,
            branch_id: null as number | null,
            department_id: null as number | null,
            designation_id: null as number | null,
        },
        validate: {
            name: (value) => (value.length < 2 ? 'Full name is required' : null),
            email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
            phone_number: (value) => (value ? null : 'Phone number is required'),
        },
    });

    React.useEffect(() => {
        if (opened && record) {
            // Mapping API response to form values
            form.setValues({
                name: record.name || '',
                email: record.email || '',
                phone_number: record.phone_number || '',
                address: record.address || '',
                // Slice dates in case they come as full ISO strings (YYYY-MM-DD)
                date_of_birth: record.date_of_birth ? record.date_of_birth.split('T')[0] : '',
                date_of_joining: record.date_of_joining ? record.date_of_joining.split('T')[0] : '',
                employee_code: record.employee_code || '',
                status: record.status || 'active',
                company_id: record.company_id,
                branch_id: record.branch_id,
                department_id: record.department_id,
                designation_id: record.designation_id,
            });
            form.resetDirty();
        }
    }, [opened, record]); 

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleSubmit = (values: any) => {
        if (!record) return;

        updateMutation.mutate(
            { id: record.id, payload: values },
            {
                onSuccess: () => {
                    refetchDetails(); 
                    onClose(); 
                    showNotification({
                        title: 'Success!',
                        message: `Record updated successfully.`,
                        color: 'teal',
                        icon: <IconCheck size={18} />,
                    });
                },
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onError: (error: any) => {
                    showNotification({
                        title: 'Update Failed',
                        message: error.response?.data?.message || 'An unexpected error occurred.',
                        color: 'red',
                        icon: <IconX size={18} />,
                    });
                }
            }
        );
    };

    if (!record) {
        return (
            <Modal opened={opened} onClose={onClose} centered title="Loading...">
                <Text>Loading record data...</Text>
            </Modal>
        );
    }

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            centered
            size="lg"
            title={<Text fw={700}>Edit Record: {record.name || record.email}</Text>}
        >
            {/* Status Alert */}
            {(record.duplicate_status || record.upload_status === 'failed') && (
                <Alert icon={<IconAlertCircle size={16} />} title="Attention Required" color="yellow" variant="light" mb="md">
                    {record.duplicate_status 
                        ? `This is a potential duplicate. Reason: ${record.duplicate_reason || 'Already exists'}` 
                        : 'This record has validation errors. Please correct them.'}
                </Alert>
            )}

            <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack gap="md">
                    <TextInput 
                        label="Full Name" 
                        placeholder="Juned Ahmed Chowdhury" 
                        required 
                        {...form.getInputProps('name')} 
                    />
                    
                    <Group grow>
                        <TextInput 
                            label="Email" 
                            placeholder="example@mail.com" 
                            required 
                            {...form.getInputProps('email')} 
                        />
                        <TextInput 
                            label="Phone Number" 
                            placeholder="+8801XXXXXXXXX" 
                            required 
                            {...form.getInputProps('phone_number')} 
                        />
                    </Group>

                    <Group grow>
                        <TextInput 
                            label="Employee Code" 
                            placeholder="EMP-1001" 
                            {...form.getInputProps('employee_code')} 
                        />
                        <Select
                            label="Status"
                            data={['active', 'inactive']}
                            {...form.getInputProps('status')}
                        />
                    </Group>

                    <Group grow>
                        <TextInput 
                            label="Date of Birth" 
                            type="date"
                            {...form.getInputProps('date_of_birth')} 
                        />
                        <TextInput 
                            label="Date of Joining" 
                            type="date"
                            {...form.getInputProps('date_of_joining')} 
                        />
                    </Group>

                    <TextInput 
                        label="Address" 
                        placeholder="Street, City, Country" 
                        {...form.getInputProps('address')} 
                    />

                    {/* Organizational Context (Read-Only) */}
                    <div style={{ padding: '12px', backgroundColor: 'var(--mantine-color-gray-0)', borderRadius: '8px' }}>
                        <Text size="xs" fw={700} c="dimmed" mb={8} tt="uppercase">Organizational Assignment</Text>
                        <Grid gutter="xs">
                            <Grid.Col span={6}>
                                <Text size="xs" fw={500}>Company:</Text>
                                <Text size="sm">{record.company?.company_name || 'N/A'}</Text>
                            </Grid.Col>
                            <Grid.Col span={6}>
                                <Text size="xs" fw={500}>Branch:</Text>
                                <Text size="sm">{record.branch?.name || 'N/A'}</Text>
                            </Grid.Col>
                            <Grid.Col span={6}>
                                <Text size="xs" fw={500}>Department:</Text>
                                <Text size="sm">{record.department?.name || 'N/A'}</Text>
                            </Grid.Col>
                            <Grid.Col span={6}>
                                <Text size="xs" fw={500}>Designation:</Text>
                                <Text size="sm">{record.designation?.name || 'N/A'}</Text>
                            </Grid.Col>
                        </Grid>
                    </div>

                    <Group justify="flex-end" mt="md">
                        <Button variant="outline" color="gray" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            bg="#5F61E6"
                            loading={updateMutation.isPending} 
                            disabled={!form.isDirty()}
                        >
                            Save Changes
                        </Button>
                    </Group>
                </Stack>
            </form>
        </Modal>
    );
}
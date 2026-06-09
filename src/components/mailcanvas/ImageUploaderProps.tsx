"use client";
import { Group, Text } from '@mantine/core';
import { Dropzone, IMAGE_MIME_TYPE, FileWithPath } from '@mantine/dropzone';
import { IconUpload, IconPhoto, IconX } from '@tabler/icons-react';

interface ImageUploaderProps {
  onUploadSuccess: (url: string) => void;
}

export function ImageUploader({ onUploadSuccess }: ImageUploaderProps) {
  const handleDrop = (files: FileWithPath[]) => {
    const file = files[0];
    const reader = new FileReader();

    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onUploadSuccess(base64); // This puts the "link" into your block state
    };

    reader.readAsDataURL(file);
  };

  return (
    <Dropzone
      onDrop={handleDrop}
      maxSize={3 * 1024 ** 2} // 3MB
      accept={IMAGE_MIME_TYPE}
      multiple={false}
    >
      <Group justify="center" gap="xl" mih={120} style={{ pointerEvents: 'none' }}>
        <Dropzone.Accept>
          <IconUpload size={32} stroke={1.5} color="var(--mantine-color-blue-6)" />
        </Dropzone.Accept>
        <Dropzone.Reject>
          <IconX size={32} stroke={1.5} color="var(--mantine-color-red-6)" />
        </Dropzone.Reject>
        <Dropzone.Idle>
          <IconPhoto size={32} stroke={1.5} color="var(--mantine-color-dimmed)" />
        </Dropzone.Idle>

        <div>
          <Text size="sm" inline>Drag image here or click to select</Text>
          <Text size="xs" c="dimmed" inline mt={7}>Max size: 3MB</Text>
        </div>
      </Group>
    </Dropzone>
  );
}
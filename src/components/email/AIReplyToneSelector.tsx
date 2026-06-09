"use client";

import { SegmentedControl } from "@mantine/core";
import { ReplyTone } from "@/lib/api/ai.api";

const toneOptions: { value: ReplyTone; label: string }[] = [
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "concise", label: "Concise" },
  { value: "formal", label: "Formal" },
];

interface Props {
  value: ReplyTone;
  onChange: (tone: ReplyTone) => void;
}

export default function AIReplyToneSelector({ value, onChange }: Props) {
  return (
    <SegmentedControl
      value={value}
      onChange={(val) => onChange(val as ReplyTone)}
      data={toneOptions}
      size="xs"
      fullWidth
    />
  );
}

"use client";

import { Center, Loader } from "@mantine/core";

export default function Loading() {
  return (
    <Center style={{ height: "100vh" }}>
      <Loader size="lg" color="#5F61E6" />
    </Center>
  );
}

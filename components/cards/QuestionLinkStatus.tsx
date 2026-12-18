"use client";

import { useLinkStatus } from "next/link";

export default function QuestionLinkStatus() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return (
    <span role="status" className="absolute top-1/2 -left-6 flex -translate-y-1/2">
      <span className="border-primary-500 size-4 rounded-full border-2 border-r-transparent motion-safe:animate-spin" />
      <span className="sr-only">Loading question…</span>
    </span>
  );
}

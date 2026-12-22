"use client";

import { useEffect, useRef } from "react";

import { incrementViews } from "@/lib/actions/question.action";

const View = ({ questionId }: { questionId: string }) => {
  const lastViewed = useRef<string | null>(null);

  useEffect(() => {
    if (lastViewed.current === questionId) return;
    lastViewed.current = questionId;
    void incrementViews({ questionId });
  }, [questionId]);

  return null;
};

export default View;

"use client";

import { useRetryProcess, getListQueryKey, getGetQueryKey } from "@/api/generated/announcement/announcement";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

interface AnnouncementActionsProps {
  id: string;
  status: string;
  onSuccess?: () => void;
}

export function AnnouncementActions({ id, status, onSuccess }: AnnouncementActionsProps) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useRetryProcess({
    mutation: {
      onSuccess: () => {
        // 성공 시 목록이나 상세 정보를 갱신하도록 쿼리 무효화 (Fuzzy matching)
        // getListQueryKey()[0] returns the base URL string, which works for fuzzy matching all lists
        queryClient.invalidateQueries({ queryKey: [getListQueryKey()[0]] });
        queryClient.invalidateQueries({ queryKey: getGetQueryKey(id) });
        if (onSuccess) onSuccess();
      },
    },
  });

  const isFailed = status === "FAILED";

  const handleRetry = () => {
    if (!isFailed) return;
    mutate({ id });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleRetry}
      disabled={!isFailed || isPending}
      className={isFailed ? "text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/50" : ""}
    >
      <RefreshCw className={`w-4 h-4 mr-2 ${isPending ? "animate-spin" : ""}`} />
      재분석
    </Button>
  );
}

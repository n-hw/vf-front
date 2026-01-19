"use client";

import { useList } from "@/api/generated/announcement/announcement";
import { Announcement, columns } from "./columns";
import { DataTable } from "./data-table";

export default function AnnouncementsPage() {
  // TODO: 페이지네이션 상태 관리 (useState)
  const { data, isLoading, error } = useList({
    pageable: {
      page: 0,
      size: 20,
      sort: ["createdAt,desc"],
    },
  });

  if (error) {
    return (
      <div className="p-4 rounded-md bg-destructive/10 text-destructive">
        공고 목록을 불러오는 중 오류가 발생했습니다: {(error as Error).message}
      </div>
    );
  }

  // 데이터 타입 캐스팅 (PagedModelContentItem -> Announcement)
  // 실제 API 응답 구조에 따라 수정 필요
  // data -> listResponse200 -> data (PagedModel) -> content (PagedModelContentItem[])
  const announcements = (data?.data?.content || []) as unknown as Announcement[];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">공고 관리</h2>
      </div>
      
      <DataTable 
        columns={columns} 
        data={announcements} 
        isLoading={isLoading} 
      />
    </div>
  );
}

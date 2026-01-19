import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowUpDown } from "lucide-react";
import Link from "next/link";

export type Announcement = {
  id: string;
  title: string;
  region: string;
  supportCategory: string;
  isRecruiting: boolean;
  analysisStatus: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  sourceType: "KSTARTUP";
  createdAt: string;
};

import { AnnouncementActions } from "./announcement-actions";

// ... existing imports

export const columns: ColumnDef<Announcement>[] = [
  // Removed selection column
  {
    accessorKey: "title",
    // ... existing title column
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          제목
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
        return (
            <Link 
                href={`/dashboard/announcements/${row.original.id}`} 
                className="font-medium max-w-[400px] truncate block hover:underline" 
                title={row.getValue("title")}
            >
                {row.getValue("title")}
            </Link>
        );
    },
  },
  {
    accessorKey: "region",
    header: "지역",
  },
  {
    accessorKey: "supportCategory",
    header: "지원분야",
  },
  {
    accessorKey: "isRecruiting",
    header: "모집 상태",
    cell: ({ row }) => {
      const isRecruiting = row.getValue("isRecruiting") as boolean;
      return <StatusBadge type="recruiting" status={isRecruiting} />;
    },
  },
  {
    accessorKey: "analysisStatus",
    header: "분석 상태",
    cell: ({ row }) => {
        const status = row.getValue("analysisStatus") as string;
        return <StatusBadge type="analysis" status={status} />;
    }
  },
  {
    accessorKey: "sourceType",
    header: "출처",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return (
        <AnnouncementActions 
          id={row.original.id} 
          status={row.getValue("analysisStatus")} 
        />
      );
    },
  },
];

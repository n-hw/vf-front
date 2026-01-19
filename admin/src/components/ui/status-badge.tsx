import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface StatusBadgeProps {
  status: string | boolean;
  type: "recruiting" | "analysis";
  className?: string;
}

export function StatusBadge({ status, type, className }: StatusBadgeProps) {
  if (type === "recruiting") {
    const isRecruiting = status === true;
    return (
      <span
        className={cn(
          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-sm transition-all border",
          isRecruiting
            ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/20 text-emerald-700 border-emerald-200/50 dark:from-emerald-500/20 dark:to-teal-500/30 dark:text-emerald-300 dark:border-emerald-800"
            : "bg-gradient-to-r from-slate-100 to-gray-200 text-slate-600 border-slate-200 dark:from-slate-800 dark:to-slate-700 dark:text-slate-400 dark:border-slate-700",
          className
        )}
      >
        {isRecruiting ? "모집중" : "마감"}
      </span>
    );
  }

  if (type === "analysis") {
    let variantStyles = "";
    let showSpinner = false;

    switch (status) {
      case "COMPLETED":
        variantStyles =
          "bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 border-indigo-200/50 dark:from-blue-900/30 dark:to-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800";
        break;
      case "FAILED":
        variantStyles =
          "bg-gradient-to-r from-red-50 to-rose-50 text-rose-700 border-rose-200/50 dark:from-red-900/30 dark:to-rose-900/30 dark:text-rose-300 dark:border-rose-800";
        break;
      case "IN_PROGRESS":
      case "PENDING":
        variantStyles =
          "bg-gradient-to-r from-violet-50 to-purple-50 text-violet-700 border-violet-200/50 dark:from-violet-900/30 dark:to-purple-900/30 dark:text-violet-300 dark:border-violet-800";
        showSpinner = true;
        break;
      default:
        variantStyles = "bg-secondary text-secondary-foreground border-transparent";
        break;
    }

    return (
      <span
        className={cn(
          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-sm transition-all border",
          variantStyles,
          className
        )}
      >
        {showSpinner && <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />}
        {status as string}
      </span>
    );
  }

  return null;
}

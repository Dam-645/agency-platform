"use client";

import { useNotificationStore } from "@/stores/notification-store";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export function Notifications() {
  const { notifications, remove } = useNotificationStore();

  return (
    <div className="fixed right-4 top-4 z-[100] flex flex-col gap-2">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={cn(
            "flex min-w-[280px] items-center justify-between gap-3 rounded-lg border px-4 py-3 shadow-lg",
            n.type === "success" &&
              "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100",
            n.type === "error" &&
              "border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100",
            n.type === "info" &&
              "border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          )}
        >
          <span className="text-sm">{n.message}</span>
          <button
            onClick={() => remove(n.id)}
            className="shrink-0 opacity-60 hover:opacity-100"
            aria-label="Закрыть"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

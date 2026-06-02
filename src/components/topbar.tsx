"use client";

import { usePathname } from "next/navigation";
import { useProfile } from "@/hooks/use-profile";
import { ROLE_LABELS } from "@/lib/constants";

const PAGE_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/admin/dashboard", title: "Аналитика" },
  { prefix: "/admin/tasks", title: "Задачи" },
  { prefix: "/admin/employees", title: "Сотрудники" },
  { prefix: "/admin/reports", title: "Отчёты" },
  { prefix: "/admin/payments", title: "Выплаты" },
  { prefix: "/admin/chat", title: "Чат команды" },
  { prefix: "/employee/dashboard", title: "Обзор" },
  { prefix: "/employee/tasks", title: "Мои задачи" },
  { prefix: "/employee/reports", title: "Мои отчёты" },
  { prefix: "/employee/payments", title: "Выплаты" },
  { prefix: "/employee/chat", title: "Чат команды" },
  { prefix: "/profile", title: "Профиль" },
];

function getPageTitle(pathname: string): string {
  const match = PAGE_TITLES.find(
    (item) =>
      pathname === item.prefix || pathname.startsWith(`${item.prefix}/`)
  );
  return match?.title ?? "Agency Tetips";
}

export function Topbar() {
  const pathname = usePathname();
  const { data: profile } = useProfile();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="flex h-14 items-center justify-between gap-4 px-4 lg:px-8">
        <div className="min-w-0 pl-12 lg:pl-0">
          <h1 className="truncate text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {title}
          </h1>
        </div>
        {profile && (
          <div className="hidden text-right text-sm sm:block">
            <p className="truncate font-medium text-zinc-900 dark:text-zinc-50">
              {profile.full_name || profile.email}
            </p>
            <p className="text-xs text-violet-600 dark:text-violet-400">
              {ROLE_LABELS[profile.role]}
            </p>
          </div>
        )}
      </div>
    </header>
  );
}

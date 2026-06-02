"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { useProfile } from "@/hooks/use-profile";
import { ADMIN_ROLES } from "@/lib/constants";
import {
  LayoutDashboard,
  ListTodo,
  Users,
  FileText,
  Wallet,
  MessageSquare,
  User,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
} from "lucide-react";
import { Button } from "./ui/button";
import { useThemeStore } from "@/stores/theme-store";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ROLE_LABELS } from "@/lib/constants";

const adminNav = [
  { href: "/admin/dashboard", label: "Аналитика", icon: LayoutDashboard },
  { href: "/admin/tasks", label: "Задачи", icon: ListTodo },
  { href: "/admin/employees", label: "Сотрудники", icon: Users },
  { href: "/admin/reports", label: "Отчёты", icon: FileText },
  { href: "/admin/payments", label: "Выплаты", icon: Wallet },
  { href: "/admin/chat", label: "Чат", icon: MessageSquare },
];

const employeeNav = [
  { href: "/employee/dashboard", label: "Обзор", icon: LayoutDashboard },
  { href: "/employee/tasks", label: "Мои задачи", icon: ListTodo },
  { href: "/employee/reports", label: "Отчёты", icon: FileText },
  { href: "/employee/payments", label: "Выплаты", icon: Wallet },
  { href: "/employee/chat", label: "Чат", icon: MessageSquare },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: profile } = useProfile();
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminPath = pathname.startsWith("/admin");
  const isAdmin =
    profile != null
      ? ADMIN_ROLES.includes(profile.role)
      : isAdminPath;
  const nav = isAdmin ? adminNav : employeeNav;

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const content = (
    <>
      <div className="flex h-16 items-center gap-2 border-b border-zinc-200 px-4 dark:border-zinc-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-sm font-bold text-white">
          AT
        </div>
        <div>
          <p className="font-semibold text-zinc-900 dark:text-zinc-50">{APP_NAME}</p>
          <p className="text-xs text-zinc-500">Автоматизация</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {nav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              item.href !== "/employee/dashboard" &&
              pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-violet-600 text-white"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
        <Link
          href="/profile"
          onClick={() => setMobileOpen(false)}
          className={cn(
            "mb-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
            pathname === "/profile"
              ? "bg-violet-600 text-white"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          )}
        >
          <User className="h-4 w-4" />
          Профиль
        </Link>
        {profile && (
          <p className="mb-2 truncate px-3 text-xs text-zinc-500">
            {profile.full_name || profile.email}
            <br />
            <span className="text-violet-600 dark:text-violet-400">
              {ROLE_LABELS[profile.role]}
            </span>
          </p>
        )}
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" className="flex-1" onClick={toggle}>
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          <Button variant="outline" size="sm" className="flex-1" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Выход
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Button
        variant="secondary"
        size="icon"
        className="fixed left-4 top-4 z-40 lg:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Меню"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 flex-col bg-white dark:bg-zinc-950">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              onClick={() => setMobileOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
            {content}
          </aside>
        </div>
      )}

      <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:flex">
        {content}
      </aside>
    </>
  );
}

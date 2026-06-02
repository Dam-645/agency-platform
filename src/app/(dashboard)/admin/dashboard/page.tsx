"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { StatCard } from "@/components/stat-card";
import { ListTodo, FileText, Wallet, Users } from "lucide-react";
import { formatRub } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";

export default function AdminDashboardPage() {
  const supabase = createClient();

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [tasks, reports, payments, employees] = await Promise.all([
        supabase.from("tasks").select("id, status", { count: "exact" }),
        supabase.from("reports").select("id, status").eq("status", "submitted"),
        supabase.from("payments").select("amount"),
        supabase
          .from("profiles")
          .select("id", { count: "exact" })
          .eq("role", "employee"),
      ]);

      const pendingReports = reports.data?.length ?? 0;
      const totalPaid =
        payments.data?.reduce((s, p) => s + Number(p.amount), 0) ?? 0;
      const activeTasks =
        tasks.data?.filter((t) => ["new", "in_progress"].includes(t.status))
          .length ?? 0;

      return {
        tasksTotal: tasks.count ?? 0,
        activeTasks,
        pendingReports,
        totalPaid,
        employees: employees.count ?? 0,
      };
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Аналитика
      </h1>
      <p className="mt-1 text-zinc-500">
        Обзор активности агентства Agency Tetips
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Всего задач"
          value={stats?.tasksTotal ?? "—"}
          subtitle={`${stats?.activeTasks ?? 0} активных`}
          icon={ListTodo}
        />
        <StatCard
          title="Отчёты на проверке"
          value={stats?.pendingReports ?? "—"}
          icon={FileText}
        />
        <StatCard
          title="Выплачено"
          value={stats ? formatRub(stats.totalPaid) : "—"}
          icon={Wallet}
        />
        <StatCard
          title="Сотрудников"
          value={stats?.employees ?? "—"}
          icon={Users}
        />
      </div>

      <Card className="mt-8">
        <CardHeader
          title="Добро пожаловать"
          description="Используйте боковое меню для управления задачами, отчётами, выплатами и командным чатом."
        />
      </Card>
    </div>
  );
}


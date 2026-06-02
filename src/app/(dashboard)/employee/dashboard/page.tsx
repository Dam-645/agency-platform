"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { StatCard } from "@/components/stat-card";
import { ListTodo, FileText, Wallet } from "lucide-react";
import { formatRub } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";

export default function EmployeeDashboardPage() {
  const { data: profile } = useProfile();
  const supabase = createClient();

  const { data: stats } = useQuery({
    queryKey: ["employee-stats", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const [tasks, reports, payments] = await Promise.all([
        supabase
          .from("tasks")
          .select("id, status")
          .eq("assigned_to", profile!.id),
        supabase
          .from("reports")
          .select("id, status")
          .eq("employee_id", profile!.id),
        supabase
          .from("payments")
          .select("amount")
          .eq("user_id", profile!.id),
      ]);

      const active =
        tasks.data?.filter((t) => ["new", "in_progress"].includes(t.status))
          .length ?? 0;
      const pendingReports =
        reports.data?.filter((r) => r.status === "submitted").length ?? 0;
      const earned = payments.data?.reduce((s, p) => s + Number(p.amount), 0) ?? 0;

      return { active, total: tasks.data?.length ?? 0, pendingReports, earned };
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">
        Привет, {profile?.full_name || "сотрудник"}!
      </h1>
      <p className="mt-1 text-zinc-500">Ваш рабочий обзор Agency Tetips</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Активные задачи"
          value={stats?.active ?? "—"}
          subtitle={`из ${stats?.total ?? 0}`}
          icon={ListTodo}
        />
        <StatCard
          title="Отчёты на проверке"
          value={stats?.pendingReports ?? "—"}
          icon={FileText}
        />
        <StatCard
          title="Получено"
          value={stats ? formatRub(stats.earned) : "—"}
          icon={Wallet}
        />
      </div>

      <Card className="mt-8">
        <CardHeader
          title="Быстрый старт"
          description="Откройте «Мои задачи», выполните работу в Make.com и отправьте отчёт."
        />
      </Card>
    </div>
  );
}


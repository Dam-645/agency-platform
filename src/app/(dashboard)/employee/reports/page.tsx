"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { REPORT_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { Report, ReportStatus } from "@/types/database";

type ReportRow = Report & { task: { title: string } | null };

export default function EmployeeReportsPage() {
  const { data: profile } = useProfile();
  const supabase = createClient();

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["employee-reports", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*, task:tasks(title)")
        .eq("employee_id", profile!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ReportRow[];
    },
  });

  const statusVariant = (s: ReportStatus) => {
    if (s === "approved") return "success";
    if (s === "rejected") return "danger";
    return "warning";
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Мои отчёты</h1>
      <p className="mt-1 text-zinc-500">История отправленных отчётов</p>

      <div className="mt-8 space-y-4">
        {isLoading && <p className="text-zinc-500">Загрузка...</p>}
        {!isLoading && reports.length === 0 && (
          <Card>
            <p className="text-center text-zinc-500">Отчётов пока нет</p>
          </Card>
        )}
        {reports.map((report) => (
          <Card key={report.id}>
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-semibold">{report.task?.title ?? "Задача"}</h3>
              <Badge variant={statusVariant(report.status)}>
                {REPORT_STATUS_LABELS[report.status]}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              {formatDateTime(report.created_at)}
            </p>
            <p className="mt-3 text-sm whitespace-pre-wrap">{report.text}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

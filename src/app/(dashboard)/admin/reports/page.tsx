"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { REPORT_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { Report, ReportStatus } from "@/types/database";
import { useNotificationStore } from "@/stores/notification-store";
import { Filter } from "lucide-react";

type ReportRow = Report & {
  task: { title: string } | null;
  employee: { full_name: string; email: string } | null;
};

export default function AdminReportsPage() {
  const [statusFilter, setStatusFilter] = useState("submitted");
  const supabase = createClient();
  const queryClient = useQueryClient();
  const notify = useNotificationStore((s) => s.add);

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["admin-reports", statusFilter],
    queryFn: async () => {
      let q = supabase
        .from("reports")
        .select(
          "*, task:tasks(title), employee:profiles(full_name, email)"
        )
        .order("created_at", { ascending: false });
      if (statusFilter !== "all") {
        q = q.eq("status", statusFilter);
      }
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as ReportRow[];
    },
  });

  async function review(id: string, status: ReportStatus) {
    const { error } = await supabase
      .from("reports")
      .update({ status })
      .eq("id", id);
    if (error) notify("error", error.message);
    else {
      notify(
        "success",
        status === "approved" ? "Отчёт одобрен" : "Отчёт отклонён"
      );
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    }
  }

  const statusVariant = (s: ReportStatus) => {
    if (s === "approved") return "success";
    if (s === "rejected") return "danger";
    return "warning";
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Отчёты</h1>
      <p className="mt-1 text-zinc-500">Проверка и модерация отчётов сотрудников</p>

      <div className="mt-6 flex items-center gap-2">
        <Filter className="h-4 w-4 text-zinc-500" />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="all">Все</option>
          {Object.entries(REPORT_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6 space-y-4">
        {isLoading && (
          <p className="text-center text-zinc-500">Загрузка...</p>
        )}
        {!isLoading && reports.length === 0 && (
          <Card>
            <p className="text-center text-zinc-500">Отчётов нет</p>
          </Card>
        )}
        {reports.map((report) => (
          <Card key={report.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold">
                  {report.task?.title ?? "Задача"}
                </h3>
                <p className="text-sm text-zinc-500">
                  {report.employee?.full_name || report.employee?.email} ·{" "}
                  {formatDateTime(report.created_at)}
                </p>
              </div>
              <Badge variant={statusVariant(report.status)}>
                {REPORT_STATUS_LABELS[report.status]}
              </Badge>
            </div>
            <p className="mt-4 text-sm whitespace-pre-wrap">{report.text}</p>
            {report.status === "submitted" && (
              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  onClick={() => review(report.id, "approved")}
                >
                  Одобрить
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => review(report.id, "rejected")}
                >
                  Отклонить
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

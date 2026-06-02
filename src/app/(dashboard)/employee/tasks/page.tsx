"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { TASK_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types/database";
import { ExternalLink } from "lucide-react";
import { useNotificationStore } from "@/stores/notification-store";

export default function EmployeeTasksPage() {
  const { data: profile } = useProfile();
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [reportText, setReportText] = useState("");
  const supabase = createClient();
  const queryClient = useQueryClient();
  const notify = useNotificationStore((s) => s.add);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["employee-tasks", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("assigned_to", profile!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Task[];
    },
  });

  const makeLink =
    detailTask?.make_link || profile?.make_link || null;

  async function updateStatus(status: TaskStatus) {
    if (!detailTask) return;
    const { error } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", detailTask.id);
    if (error) notify("error", error.message);
    else {
      notify("success", "Статус обновлён");
      setDetailTask({ ...detailTask, status });
      queryClient.invalidateQueries({ queryKey: ["employee-tasks"] });
    }
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!detailTask || !profile || !reportText.trim()) return;
    const { error } = await supabase.from("reports").insert({
      task_id: detailTask.id,
      employee_id: profile.id,
      text: reportText.trim(),
      attachments: [],
      status: "submitted",
    });
    if (error) notify("error", error.message);
    else {
      notify("success", "Отчёт отправлен на проверку");
      setReportText("");
      queryClient.invalidateQueries({ queryKey: ["employee-reports"] });
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Мои задачи</h1>
      <p className="mt-1 text-zinc-500">Задачи, назначенные вам</p>

      <div className="mt-8 space-y-4">
        {isLoading && <p className="text-zinc-500">Загрузка...</p>}
        {!isLoading && tasks.length === 0 && (
          <Card>
            <p className="text-center text-zinc-500">Нет назначенных задач</p>
          </Card>
        )}
        {tasks.map((task) => (
          <Card
            key={task.id}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <h3 className="font-semibold">{task.title}</h3>
              <p className="text-sm text-zinc-500">
                Дедлайн: {formatDate(task.deadline)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="default">
                {TASK_STATUS_LABELS[task.status]}
              </Badge>
              <Button size="sm" onClick={() => setDetailTask(task)}>
                Открыть
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={!!detailTask}
        onClose={() => setDetailTask(null)}
        title={detailTask?.title ?? "Задача"}
        className="max-w-xl"
      >
        {detailTask && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-500">{detailTask.description}</p>

            {makeLink && (
              <a
                href={makeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-medium text-white hover:bg-violet-500"
              >
                <ExternalLink className="h-4 w-4" />
                Открыть автоматизацию Make.com
              </a>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium">
                Обновить статус
              </label>
              <Select
                value={detailTask.status}
                onChange={(e) => updateStatus(e.target.value as TaskStatus)}
              >
                {Object.entries(TASK_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>

            <form onSubmit={submitReport} className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <label className="mb-1 block text-sm font-medium">
                Отправить отчёт
              </label>
              <Textarea
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Опишите выполненную работу..."
                required
              />
              <Button type="submit" className="mt-3 w-full">
                Отправить отчёт
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}

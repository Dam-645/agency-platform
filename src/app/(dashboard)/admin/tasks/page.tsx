"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TASK_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Task, TaskStatus, Profile } from "@/types/database";
import { Plus, ExternalLink, Filter } from "lucide-react";
import { useNotificationStore } from "@/stores/notification-store";
import { useProfile } from "@/hooks/use-profile";

type TaskRow = Task & { assignee: Profile | null };

export default function AdminTasksPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [detailTask, setDetailTask] = useState<TaskRow | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [form, setForm] = useState({
    title: "",
    description: "",
    assigned_to: "",
    make_link: "",
    deadline: "",
    status: "new" as TaskStatus,
  });
  const supabase = createClient();
  const queryClient = useQueryClient();
  const notify = useNotificationStore((s) => s.add);
  const { data: me } = useProfile();

  const { data: employees = [] } = useQuery({
    queryKey: ["employees-list"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .in("role", ["employee", "admin"])
        .order("full_name");
      return (data ?? []) as Profile[];
    },
  });

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["admin-tasks", statusFilter],
    queryFn: async () => {
      let q = supabase
        .from("tasks")
        .select("*, assignee:profiles(*)")
        .order("created_at", { ascending: false });
      if (statusFilter !== "all") {
        q = q.eq("status", statusFilter);
      }
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as TaskRow[];
    },
  });

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    const employee = employees.find((emp) => emp.id === form.assigned_to);
    const makeLink =
      form.make_link || employee?.make_link || null;

    const { error } = await supabase.from("tasks").insert({
      title: form.title,
      description: form.description,
      assigned_to: form.assigned_to || null,
      make_link: makeLink,
      deadline: form.deadline || null,
      status: form.status,
      created_by: me?.id,
    });

    if (error) {
      notify("error", error.message);
      return;
    }
    notify("success", "Задача создана");
    setModalOpen(false);
    setForm({
      title: "",
      description: "",
      assigned_to: "",
      make_link: "",
      deadline: "",
      status: "new",
    });
    queryClient.invalidateQueries({ queryKey: ["admin-tasks"] });
  }

  async function updateStatus(id: string, status: TaskStatus) {
    const { error } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", id);
    if (error) notify("error", error.message);
    else {
      notify("success", "Статус обновлён");
      queryClient.invalidateQueries({ queryKey: ["admin-tasks"] });
      if (detailTask?.id === id) {
        setDetailTask({ ...detailTask, status });
      }
    }
  }

  const statusVariant = (s: TaskStatus) => {
    if (s === "approved") return "success";
    if (s === "done") return "warning";
    if (s === "in_progress") return "default";
    return "neutral";
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Задачи</h1>
          <p className="text-zinc-500">Создание и назначение задач сотрудникам</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Новая задача
        </Button>
      </div>

      <div className="mt-6 flex items-center gap-2">
        <Filter className="h-4 w-4 text-zinc-500" />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="all">Все статусы</option>
          {Object.entries(TASK_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
      </div>

      <Card className="mt-6 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Название</th>
                <th className="px-4 py-3 text-left font-medium">Исполнитель</th>
                <th className="px-4 py-3 text-left font-medium">Статус</th>
                <th className="px-4 py-3 text-left font-medium">Дедлайн</th>
                <th className="px-4 py-3 text-right font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    Загрузка...
                  </td>
                </tr>
              )}
              {!isLoading && tasks.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    Задач пока нет
                  </td>
                </tr>
              )}
              {tasks.map((task) => (
                <tr
                  key={task.id}
                  className="border-b border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-4 py-3 font-medium">{task.title}</td>
                  <td className="px-4 py-3 text-zinc-500">
                    {task.assignee?.full_name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariant(task.status)}>
                      {TASK_STATUS_LABELS[task.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {formatDate(task.deadline)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDetailTask(task)}
                    >
                      Подробнее
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Новая задача">
        <form onSubmit={createTask} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Название</label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Описание</label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Исполнитель</label>
            <Select
              value={form.assigned_to}
              onChange={(e) =>
                setForm({ ...form, assigned_to: e.target.value })
              }
            >
              <option value="">Не назначен</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name || emp.email}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              Ссылка Make.com
            </label>
            <Input
              value={form.make_link}
              onChange={(e) => setForm({ ...form, make_link: e.target.value })}
              placeholder="https://make.com/..."
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Дедлайн</label>
            <Input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full">
            Создать
          </Button>
        </form>
      </Modal>

      <Modal
        open={!!detailTask}
        onClose={() => setDetailTask(null)}
        title={detailTask?.title ?? "Задача"}
      >
        {detailTask && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-500">{detailTask.description}</p>
            <p className="text-sm">
              <span className="font-medium">Исполнитель:</span>{" "}
              {detailTask.assignee?.full_name || "—"}
            </p>
            {detailTask.make_link && (
              <a
                href={detailTask.make_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-violet-600 hover:underline dark:text-violet-400"
              >
                <ExternalLink className="h-4 w-4" />
                Открыть Make.com
              </a>
            )}
            <div>
              <label className="mb-1 block text-sm font-medium">Статус</label>
              <Select
                value={detailTask.status}
                onChange={(e) =>
                  updateStatus(detailTask.id, e.target.value as TaskStatus)
                }
              >
                {Object.entries(TASK_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

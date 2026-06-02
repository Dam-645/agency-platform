"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ROLE_LABELS } from "@/lib/constants";
import type { Profile, UserRole } from "@/types/database";
import { useNotificationStore } from "@/stores/notification-store";
import { ExternalLink } from "lucide-react";

export default function AdminEmployeesPage() {
  const [editEmployee, setEditEmployee] = useState<Profile | null>(null);
  const [makeLink, setMakeLink] = useState("");
  const supabase = createClient();
  const queryClient = useQueryClient();
  const notify = useNotificationStore((s) => s.add);

  const { data: employees = [], isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("full_name");
      if (error) throw error;
      return (data ?? []) as Profile[];
    },
  });

  async function saveMakeLink(e: React.FormEvent) {
    e.preventDefault();
    if (!editEmployee) return;
    const { error } = await supabase
      .from("profiles")
      .update({ make_link: makeLink || null })
      .eq("id", editEmployee.id);
    if (error) notify("error", error.message);
    else {
      notify("success", "Ссылка Make.com сохранена");
      setEditEmployee(null);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Сотрудники</h1>
      <p className="mt-1 text-zinc-500">
        Управление командой и ссылками Make.com
      </p>

      <Card className="mt-8 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Имя</th>
                <th className="px-4 py-3 text-left font-medium">Email</th>
                <th className="px-4 py-3 text-left font-medium">Роль</th>
                <th className="px-4 py-3 text-left font-medium">Make.com</th>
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
              {employees.map((emp) => (
                <tr
                  key={emp.id}
                  className="border-b border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-4 py-3 font-medium">
                    {emp.full_name || "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{emp.email}</td>
                  <td className="px-4 py-3">
                    <Badge variant="default">
                      {ROLE_LABELS[emp.role as UserRole]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {emp.make_link ? (
                      <a
                        href={emp.make_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-400"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Ссылка
                      </a>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditEmployee(emp);
                        setMakeLink(emp.make_link ?? "");
                      }}
                    >
                      Настроить
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={!!editEmployee}
        onClose={() => setEditEmployee(null)}
        title={`Make.com — ${editEmployee?.full_name}`}
      >
        <form onSubmit={saveMakeLink} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Ссылка на сценарий Make.com
            </label>
            <Input
              value={makeLink}
              onChange={(e) => setMakeLink(e.target.value)}
              placeholder="https://make.com/..."
            />
          </div>
          <Button type="submit" className="w-full">
            Сохранить
          </Button>
        </form>
      </Modal>
    </div>
  );
}

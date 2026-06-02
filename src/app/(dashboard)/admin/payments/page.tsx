"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { formatRub, formatDate } from "@/lib/utils";
import type { Payment, Profile } from "@/types/database";
import { Plus } from "lucide-react";
import { useNotificationStore } from "@/stores/notification-store";

type PaymentRow = Payment & { employee: Profile | null };

export default function AdminPaymentsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    user_id: "",
    amount: "",
  });
  const supabase = createClient();
  const queryClient = useQueryClient();
  const notify = useNotificationStore((s) => s.add);

  const { data: employees = [] } = useQuery({
    queryKey: ["employees-list"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "employee");
      return (data ?? []) as Profile[];
    },
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const { data: rawPayments, error } = await supabase
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const payments = (rawPayments ?? []) as Payment[];
      const userIds = Array.from(
        new Set(payments.map((p) => p.user_id).filter(Boolean))
      );

      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .in("id", userIds);
      if (profilesError) throw profilesError;

      const byId = new Map((profiles ?? []).map((p) => [p.id, p as Profile]));

      return payments.map((p) => ({
        ...p,
        employee: byId.get(p.user_id) ?? null,
      })) as PaymentRow[];
    },
  });

  async function createPayment(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("payments").insert({
      user_id: form.user_id,
      amount: parseFloat(form.amount),
    });
    if (error) notify("error", error.message);
    else {
      notify("success", "Выплата создана");
      setModalOpen(false);
      setForm({ user_id: "", amount: "" });
      queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Выплаты</h1>
          <p className="text-zinc-500">Управление выплатами в рублях (₽)</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Новая выплата
        </Button>
      </div>

      <Card className="mt-8 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Сотрудник</th>
                <th className="px-4 py-3 text-left font-medium">Сумма</th>
                <th className="px-4 py-3 text-left font-medium">Дата</th>
                <th className="px-4 py-3 text-right font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                    Загрузка...
                  </td>
                </tr>
              )}
              {payments.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-4 py-3">
                    {p.employee?.full_name || p.employee?.email}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {formatRub(Number(p.amount))}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {formatDate(p.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm text-zinc-500">—</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Новая выплата"
      >
        <form onSubmit={createPayment} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Сотрудник</label>
            <Select
              value={form.user_id}
              onChange={(e) =>
                setForm({ ...form, user_id: e.target.value })
              }
              required
            >
              <option value="">Выберите сотрудника</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name || emp.email}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              Сумма (₽)
            </label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <div>
            <Button type="submit" className="w-full">
              Создать
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

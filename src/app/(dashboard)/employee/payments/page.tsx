"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { Card } from "@/components/ui/card";
import { formatRub, formatDate } from "@/lib/utils";
import type { Payment } from "@/types/database";

export default function EmployeePaymentsPage() {
  const { data: profile } = useProfile();
  const supabase = createClient();

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["employee-payments", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payments")
        .select("id, user_id, amount, created_at")
        .eq("user_id", profile!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Payment[];
    },
  });

  const totalPaid = payments.reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold">Выплаты</h1>
      <p className="mt-1 text-zinc-500">Ваши выплаты в рублях (₽)</p>

      <Card className="mt-8">
        <p className="text-sm text-zinc-500">Всего получено</p>
        <p className="text-3xl font-bold text-violet-600 dark:text-violet-400">
          {formatRub(totalPaid)}
        </p>
      </Card>

      <Card className="mt-6 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Сумма</th>
                <th className="px-4 py-3 text-left font-medium">Дата</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={2} className="px-4 py-8 text-center text-zinc-500">
                    Загрузка...
                  </td>
                </tr>
              )}
              {payments.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-zinc-100 dark:border-zinc-800"
                >
                  <td className="px-4 py-3 font-medium">
                    {formatRub(Number(p.amount))}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {formatDate(p.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

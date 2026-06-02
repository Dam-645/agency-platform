"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthCard } from "@/components/auth-card";
import { APP_NAME } from "@/lib/constants";
import { useNotificationStore } from "@/stores/notification-store";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const notify = useNotificationStore((s) => s.add);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role: "employee" },
      },
    });
    setLoading(false);

    if (error) {
      notify("error", error.message);
      return;
    }

    notify("success", "Аккаунт создан. Проверьте email для подтверждения.");
    router.push("/login");
    router.refresh();
  }

  return (
    <AuthCard>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Регистрация
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        Создайте аккаунт сотрудника {APP_NAME}.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Полное имя
          </label>
          <Input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Иван Иванов"
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Email
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Пароль
          </label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Создание..." : "Создать аккаунт"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Уже есть аккаунт?{" "}
        <Link
          href="/login"
          className="font-medium text-violet-600 hover:underline dark:text-violet-400"
        >
          Войти
        </Link>
      </p>
    </AuthCard>
  );
}

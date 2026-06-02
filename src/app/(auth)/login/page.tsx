"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthCard } from "@/components/auth-card";
import { APP_NAME } from "@/lib/constants";
import { useNotificationStore } from "@/stores/notification-store";
import { getDashboardPathForRole } from "@/lib/auth/routes";
import type { UserRole } from "@/types/database";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const notify = useNotificationStore((s) => s.add);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      notify(
        "error",
        error.message === "Invalid login credentials"
          ? "Неверный email или пароль"
          : error.message
      );
      return;
    }

    const userId = data.user?.id;
    if (!userId) {
      setLoading(false);
      notify("error", "Не удалось получить пользователя после входа");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", userId)
      .single();

    if (profileError || !profile?.role) {
      setLoading(false);
      notify(
        "error",
        "Профиль не найден. Обратитесь к администратору или попробуйте снова."
      );
      await supabase.auth.signOut();
      return;
    }

    const target = getDashboardPathForRole(profile.role as UserRole);
    // Full navigation ensures session cookies are applied before dashboard loads
    window.location.assign(target);
  }

  return (
    <AuthCard>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Вход в {APP_NAME}
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        С возвращением. Введите данные для продолжения.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Email
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.ru"
            required
            autoComplete="email"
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
            required
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Вход..." : "Войти"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Впервые в {APP_NAME}?{" "}
        <Link
          href="/register"
          className="font-medium text-violet-600 hover:underline dark:text-violet-400"
        >
          Создать аккаунт
        </Link>
      </p>
    </AuthCard>
  );
}

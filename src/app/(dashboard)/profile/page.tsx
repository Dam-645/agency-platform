"use client";

import { useState, useEffect } from "react";
import { useProfile } from "@/hooks/use-profile";
import { createClient } from "@/lib/supabase/client";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/constants";
import { useNotificationStore } from "@/stores/notification-store";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";

export default function ProfilePage() {
  const { data: profile, isLoading } = useProfile();
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [makeLink, setMakeLink] = useState("");
  const notify = useNotificationStore((s) => s.add);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setAvatarUrl(profile.avatar_url ?? "");
      setMakeLink(profile.make_link ?? "");
    }
  }, [profile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        avatar_url: avatarUrl || null,
        make_link: makeLink || null,
      })
      .eq("id", profile.id);

    if (error) notify("error", error.message);
    else {
      notify("success", "Профиль сохранён");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    }
  }

  if (isLoading) {
    return <p className="text-zinc-500">Загрузка профиля...</p>;
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold">Профиль</h1>
      <p className="mt-1 text-zinc-500">Настройки вашего аккаунта</p>

      <Card className="mt-8">
        <CardHeader title="Личные данные" />
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input value={profile?.email ?? ""} disabled />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Роль</label>
            <Input
              value={profile ? ROLE_LABELS[profile.role] : ""}
              disabled
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Полное имя</label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              URL аватара
            </label>
            <Input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              Ссылка Make.com
            </label>
            <Input
              value={makeLink}
              onChange={(e) => setMakeLink(e.target.value)}
              placeholder="https://make.com/..."
            />
            {makeLink && (
              <a
                href={makeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-sm text-violet-600 dark:text-violet-400"
              >
                <ExternalLink className="h-3 w-3" />
                Открыть сценарий
              </a>
            )}
          </div>
          <Button type="submit" className="w-full">
            Сохранить
          </Button>
        </form>
      </Card>
    </div>
  );
}

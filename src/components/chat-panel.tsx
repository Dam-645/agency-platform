"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { formatDateTime } from "@/lib/utils";
import type { ChatMessage, Profile } from "@/types/database";
import { Send } from "lucide-react";
import { useNotificationStore } from "@/stores/notification-store";

type MessageWithSender = ChatMessage & { sender: Profile | null };

export function ChatPanel() {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();
  const queryClient = useQueryClient();
  const notify = useNotificationStore((s) => s.add);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    supabase.auth
      .getUser()
      .then(({ data: { user }, error }) => {
        if (!mounted) return;
        if (error) return;
        setCurrentUserId(user?.id ?? null);
      })
      .catch(() => {
        if (!mounted) return;
        setCurrentUserId(null);
      });
    return () => {
      mounted = false;
    };
  }, [supabase]);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["chat-messages"],
    queryFn: async () => {
      const { data: rawMessages, error: messagesError } = await supabase
        .from("messages")
        .select("id, user_id, message, created_at")
        .order("created_at", { ascending: true })
        .limit(200);

      if (messagesError) throw messagesError;
      const msgList = (rawMessages ?? []) as ChatMessage[];

      const senderIds = Array.from(
        new Set(msgList.map((m) => m.user_id).filter(Boolean))
      );
      if (senderIds.length === 0) {
        return msgList.map((m) => ({ ...m, sender: null })) as MessageWithSender[];
      }

      // Resolve sender display names without relying on FK naming.
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", senderIds);
      if (profilesError) throw profilesError;

      const byId = new Map(
        (profiles ?? []).map((p) => [p.id, p as Profile])
      );

      return msgList.map((m) => ({
        ...m,
        sender: byId.get(m.user_id) ?? null,
      })) as MessageWithSender[];
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel("chat-messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["chat-messages"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, queryClient]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);

    try {
      // Ensure RLS passes by setting sender_id = auth.uid()
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        notify("error", "Пользователь не найден. Войдите заново.");
        return;
      }

      const payload = {
        user_id: userData.user.id,
        message: text.trim(),
      };

      const { error } = await supabase.from("messages").insert(payload);
      if (error) {
        notify("error", error.message || "Не удалось отправить сообщение");
        return;
      }

      setText("");
      // Optimistic UX; realtime will also update
      queryClient.invalidateQueries({ queryKey: ["chat-messages"] });
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="flex h-[calc(100vh-12rem)] flex-col p-0">
      <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
          Внутренний чат
        </h2>
        <p className="text-sm text-zinc-500">Общий чат команды в реальном времени</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {isLoading && (
          <p className="text-center text-sm text-zinc-500">Загрузка...</p>
        )}
        {!isLoading && messages.length === 0 && (
          <p className="text-center text-sm text-zinc-500">
            Сообщений пока нет. Начните общение!
          </p>
        )}
        {messages.map((msg) => {
          const isOwn = currentUserId != null && msg.user_id === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] rounded-xl px-4 py-2 ${
                  isOwn
                    ? "bg-violet-600 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800"
                }`}
              >
                <p className="text-xs font-medium opacity-80">
                  {msg.sender?.full_name || msg.sender?.email || "Пользователь"}
                </p>
                <p className="mt-0.5 text-sm">{msg.message}</p>
                <p className="mt-1 text-[10px] opacity-60">
                  {formatDateTime(msg.created_at)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={sendMessage}
        className="flex gap-2 border-t border-zinc-200 p-4 dark:border-zinc-800"
      >
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Написать сообщение..."
          disabled={sending}
        />
        <Button type="submit" disabled={sending || !text.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </Card>
  );
}

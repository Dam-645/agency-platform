import { Card } from "./ui/card";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="flex items-start justify-between">
      <div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{title}</p>
        <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {value}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
        )}
      </div>
      <div className="rounded-lg bg-violet-100 p-3 dark:bg-violet-900/30">
        <Icon className="h-5 w-5 text-violet-600 dark:text-violet-400" />
      </div>
    </Card>
  );
}

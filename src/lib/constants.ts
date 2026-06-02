import type { ReportStatus, TaskStatus, UserRole } from "@/types/database";

export const APP_NAME = "Agency Tetips";

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Владелец",
  admin: "Администратор",
  employee: "Сотрудник",
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Выполнена",
  approved: "Одобрена",
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  submitted: "На проверке",
  approved: "Одобрен",
  rejected: "Отклонён",
};

export const ADMIN_ROLES: UserRole[] = ["owner", "admin"];

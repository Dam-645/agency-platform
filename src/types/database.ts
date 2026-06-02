export type UserRole = "owner" | "admin" | "employee";
export type TaskStatus = "new" | "in_progress" | "done" | "approved";
export type ReportStatus = "submitted" | "approved" | "rejected";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  make_link: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigned_to: string | null;
  status: TaskStatus;
  make_link: string | null;
  deadline: string | null;
  created_by: string | null;
  created_at: string;
  assignee?: Profile | null;
}

export interface Report {
  id: string;
  task_id: string;
  employee_id: string;
  text: string;
  attachments: string[];
  status: ReportStatus;
  created_at: string;
  task?: Task | null;
  employee?: Profile | null;
}

export interface Payment {
  id: string;
  user_id: string;
  amount: number;
  created_at: string;
  employee?: Profile | null;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
  sender?: Profile | null;
}

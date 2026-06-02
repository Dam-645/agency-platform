-- Agency Tetips — полная схема БД, RLS и Realtime

-- Роли пользователей
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'employee');
CREATE TYPE task_status AS ENUM ('new', 'in_progress', 'done', 'approved');
CREATE TYPE report_status AS ENUM ('submitted', 'approved', 'rejected');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'cancelled');

-- Профили (связь с auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  role user_role NOT NULL DEFAULT 'employee',
  avatar_url TEXT,
  make_link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Задачи
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status task_status NOT NULL DEFAULT 'new',
  make_link TEXT,
  deadline TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Отчёты
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  text TEXT NOT NULL DEFAULT '',
  attachments JSONB DEFAULT '[]'::jsonb,
  status report_status NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Выплаты
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  status payment_status NOT NULL DEFAULT 'pending',
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Чат
CREATE TABLE public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Индексы
CREATE INDEX idx_tasks_assigned_to ON public.tasks(assigned_to);
CREATE INDEX idx_tasks_status ON public.tasks(status);
CREATE INDEX idx_reports_task_id ON public.reports(task_id);
CREATE INDEX idx_reports_employee_id ON public.reports(employee_id);
CREATE INDEX idx_payments_employee_id ON public.payments(employee_id);
CREATE INDEX idx_chat_messages_created_at ON public.chat_messages(created_at DESC);

-- Автосоздание профиля при регистрации
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'employee')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Обновление updated_at не требуется; используем created_at

-- Вспомогательные функции для RLS
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_management()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('owner', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_update_management" ON public.profiles FOR UPDATE TO authenticated
  USING (public.is_management())
  WITH CHECK (public.is_management());

CREATE POLICY "profiles_insert_management" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (public.is_management());

-- TASKS
CREATE POLICY "tasks_select" ON public.tasks FOR SELECT TO authenticated
  USING (
    public.is_management()
    OR assigned_to = auth.uid()
  );

CREATE POLICY "tasks_insert" ON public.tasks FOR INSERT TO authenticated
  WITH CHECK (public.is_management());

CREATE POLICY "tasks_update" ON public.tasks FOR UPDATE TO authenticated
  USING (public.is_management() OR assigned_to = auth.uid())
  WITH CHECK (public.is_management() OR assigned_to = auth.uid());

CREATE POLICY "tasks_delete" ON public.tasks FOR DELETE TO authenticated
  USING (public.is_management());

-- REPORTS
CREATE POLICY "reports_select" ON public.reports FOR SELECT TO authenticated
  USING (
    public.is_management()
    OR employee_id = auth.uid()
  );

CREATE POLICY "reports_insert" ON public.reports FOR INSERT TO authenticated
  WITH CHECK (employee_id = auth.uid());

CREATE POLICY "reports_update_management" ON public.reports FOR UPDATE TO authenticated
  USING (public.is_management())
  WITH CHECK (public.is_management());

-- PAYMENTS
CREATE POLICY "payments_select" ON public.payments FOR SELECT TO authenticated
  USING (
    public.is_management()
    OR employee_id = auth.uid()
  );

CREATE POLICY "payments_insert" ON public.payments FOR INSERT TO authenticated
  WITH CHECK (public.is_management());

CREATE POLICY "payments_update" ON public.payments FOR UPDATE TO authenticated
  USING (public.is_management())
  WITH CHECK (public.is_management());

-- CHAT
CREATE POLICY "chat_select" ON public.chat_messages FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "chat_insert" ON public.chat_messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid());

-- Realtime для чата
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;

-- Первый владелец: после регистрации обновите роль вручную:
-- UPDATE public.profiles SET role = 'owner' WHERE email = 'your@email.com';

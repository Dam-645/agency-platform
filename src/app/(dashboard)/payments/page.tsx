import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_ROLES } from "@/lib/constants";
import type { UserRole } from "@/types/database";

export default async function PaymentsAliasPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role as UserRole | undefined;
  redirect(
    role && ADMIN_ROLES.includes(role) ? "/admin/payments" : "/employee/payments"
  );
}


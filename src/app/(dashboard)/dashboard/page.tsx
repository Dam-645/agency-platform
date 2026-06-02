import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDashboardPathForRole } from "@/lib/auth/routes";
import type { UserRole } from "@/types/database";

export default async function DashboardAliasPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  redirect(getDashboardPathForRole(profile?.role as UserRole | undefined));
}


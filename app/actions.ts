"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function reportResource(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const resourceId = String(formData.get("resource_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500);
  if (!resourceId) return;

  // RLS: reporter_id must equal auth.uid()
  await supabase.from("reports").insert({ resource_id: resourceId, reporter_id: user.id, reason });
  revalidatePath("/admin");
}

export async function reviewResource(formData: FormData) {
  const supabase = await createClient();
  const { data: isStaff } = await supabase.rpc("is_staff");
  if (!isStaff) return;

  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!id || (decision !== "approved" && decision !== "rejected")) return;

  // RLS ("staff review resources") + column grant (status only) enforce this again at the DB.
  await supabase.from("resources").update({ status: decision }).eq("id", id);
  revalidatePath("/admin");
  revalidatePath("/");
}

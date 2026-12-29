"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  parseEventForm,
  POSTER_MAX_BYTES,
  POSTER_TOO_LARGE,
} from "@/lib/event-form";
import { createSupabase, requireAdmin } from "@/lib/supabase-server";

export type FormState = { error: string } | null;

const POSTER_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

type Supabase = Awaited<ReturnType<typeof createSupabase>>;

/** Deletes an uploaded poster. Posters in /public are not in storage, so they stay. */
async function removePoster(supabase: Supabase, url?: string | null) {
  const path = url?.split("/storage/v1/object/public/posters/")[1];
  if (!path) return;
  const { data, error } = await supabase.storage.from("posters").remove([path]);
  // The event is already saved, so a poster that stays in storage must not show as a failed save.
  if (error || data.length === 0) {
    console.error(`Poster ${path} was not deleted.`, error?.message ?? "");
  }
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: error.message };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "This account does not have admin access." };
  }
  // The browser can hold a cached redirect from before the login.
  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabase();
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}

export async function saveEvent(
  _: FormState,
  form: FormData
): Promise<FormState> {
  const supabase = await requireAdmin();

  let row: ReturnType<typeof parseEventForm> & { poster_url?: string };
  try {
    row = parseEventForm(form);
  } catch (error) {
    return { error: (error as Error).message };
  }

  const poster = form.get("poster");
  if (poster instanceof File && poster.size > 0) {
    const extension = POSTER_TYPES[poster.type];
    if (!extension) return { error: "The poster must be a PNG, JPG or WebP." };
    if (poster.size > POSTER_MAX_BYTES) {
      return { error: POSTER_TOO_LARGE };
    }
    const path = `${crypto.randomUUID()}.${extension}`;
    const bucket = supabase.storage.from("posters");
    const { error } = await bucket.upload(path, poster, {
      contentType: poster.type,
      // Each upload has a new name, so browsers can keep it for a year.
      cacheControl: "31536000",
    });
    if (error) return { error: `The poster did not upload: ${error.message}` };
    row.poster_url = bucket.getPublicUrl(path).data.publicUrl;
  }

  const id = String(form.get("id") ?? "");
  const events = supabase.from("events");
  const { data: before } =
    id && row.poster_url
      ? await events.select("poster_url").eq("id", id).maybeSingle()
      : { data: null };
  const { data, error } = await (
    id ? events.update(row).eq("id", id) : events.insert(row)
  ).select("id");
  if (error || data.length === 0) await removePoster(supabase, row.poster_url);
  if (error?.code === "23505") {
    return { error: "Another event already uses this page address." };
  }
  if (error) return { error: `The event was not saved: ${error.message}` };
  if (data.length === 0) return { error: "This event no longer exists." };
  await removePoster(supabase, before?.poster_url);

  updateTag("events");
  redirect("/admin?saved=1");
}

export async function setPublished(form: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("events")
    .update({ published: form.get("published") === "true" })
    .eq("id", String(form.get("id")));
  if (error) throw new Error(error.message);
  updateTag("events");
  redirect("/admin");
}

export async function deleteEvent(form: FormData) {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("events")
    .delete()
    .eq("id", String(form.get("id")))
    .select("poster_url");
  if (error) throw new Error(error.message);
  await removePoster(supabase, data[0]?.poster_url);
  updateTag("events");
  redirect("/admin");
}

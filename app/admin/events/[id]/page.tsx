import Link from "next/link";
import { notFound } from "next/navigation";
import type { TakshEvent } from "@/lib/events";
import { requireAdmin } from "@/lib/supabase-server";
import { EventForm } from "./EventForm";

// Reads the session cookie, so the page renders on each request.
export const instant = false;

/** `/admin/events/new` adds an event. `/admin/events/<uuid>` edits one. */
export default async function EditEventPage({
  params,
}: PageProps<"/admin/events/[id]">) {
  const supabase = await requireAdmin();
  const { id } = await params;

  let event: TakshEvent | null = null;
  if (id !== "new") {
    const { data } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!data) notFound();
    event = data;
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link href="/admin" className="inline-block underline underline-offset-4">
          All events
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold break-words">
          {event ? `Edit ${event.name}` : "Add event"}
        </h1>
      </div>
      <EventForm key={id} event={event} />
    </div>
  );
}

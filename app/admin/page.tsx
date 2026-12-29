import Link from "next/link";
import type { TakshEvent } from "@/lib/events";
import { requireAdmin } from "@/lib/supabase-server";
import { logout, setPublished } from "./actions";
import { DeleteButton } from "./DeleteButton";
import { PRIMARY, SECONDARY } from "./styles";

// Reads the session cookie, so the page renders on each request.
export const instant = false;

export default async function AdminPage() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  const events: TakshEvent[] = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-extrabold">Events</h1>
        <div className="flex items-center gap-3">
          <Link href="/admin/events/new" className={PRIMARY}>
            Add event
          </Link>
          <form action={logout}>
            <button type="submit" className={`${SECONDARY} !py-2.5`}>
              Sign out
            </button>
          </form>
        </div>
      </div>

      {events.length === 0 && <p>There are no events. Add the first one.</p>}

      <ul className="divide-y-2 divide-[#142B45]/15 border-y-2 border-[#142B45]">
        {events.map((event) => (
          <li
            key={event.id}
            className="py-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <h2 className="text-lg font-bold break-words">{event.name}</h2>
              <p className="text-sm text-[#142B45]/80">
                {event.published ? "Published" : "Draft"} · /events/{event.slug}
                {!event.unstop_url && " · No Unstop link"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {event.published && (
                <Link href={`/events/${event.slug}`} className={SECONDARY}>
                  View
                </Link>
              )}
              <Link href={`/admin/events/${event.id}`} className={SECONDARY}>
                Edit
              </Link>
              <form action={setPublished}>
                <input type="hidden" name="id" value={event.id} />
                <input
                  type="hidden"
                  name="published"
                  value={String(!event.published)}
                />
                <button type="submit" className={SECONDARY}>
                  {event.published ? "Unpublish" : "Publish"}
                </button>
              </form>
              <DeleteButton id={event.id} name={event.name} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

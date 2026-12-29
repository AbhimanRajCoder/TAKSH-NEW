import Link from "next/link";
import { EventPoster } from "@/components/EventPoster";
import type { TakshEvent } from "@/lib/events";
import { requireAdmin } from "@/lib/supabase-server";
import { logout, setPublished } from "./actions";
import { DeleteButton } from "./DeleteButton";
import { CARD, PRIMARY, SECONDARY } from "./styles";

// Reads the session cookie, so the page renders on each request.
export const instant = false;

export default async function AdminPage({
  searchParams,
}: PageProps<"/admin">) {
  const supabase = await requireAdmin();
  const { saved } = await searchParams;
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

      {saved && (
        <p
          role="status"
          className="border-2 border-[#142B45] bg-[#A6EDFF] px-4 py-3 font-semibold"
        >
          Event saved.
        </p>
      )}

      {events.length === 0 && <p>There are no events. Add the first one.</p>}

      <ul className="space-y-5">
        {events.map((event) => (
          <li key={event.id} className={`${CARD} flex`}>
            <div className="relative hidden sm:block w-36 shrink-0 bg-[#CFE5E5] border-r-2 border-[#142B45] overflow-hidden">
              <EventPoster event={event} sizes="144px" />
            </div>
            <div className="min-w-0 flex-1 p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h2 className="text-xl font-bold break-words">
                    {event.name}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 text-sm font-semibold border-2 border-[#142B45] ${
                      event.published ? "bg-[#142B45] text-white" : "border-dashed"
                    }`}
                  >
                    {event.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-sm text-[#142B45]/80 break-words">
                  {[event.prize, event.details].filter(Boolean).join(" · ")}
                </p>
              </div>

              <p className="text-sm break-all">
                <span className="font-semibold">Registration: </span>
                {event.unstop_url ? (
                  <a
                    href={event.unstop_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {event.unstop_url.replace("https://", "")}
                  </a>
                ) : (
                  <Link
                    href={`/admin/events/${event.id}#registration`}
                    className="font-semibold text-red-800 underline underline-offset-4"
                  >
                    Add the Unstop link
                  </Link>
                )}
              </p>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/events/${event.id}`}
                  className={`${PRIMARY} !px-4 !py-1.5 text-sm`}
                >
                  Edit
                </Link>
                {event.published && (
                  <Link href={`/events/${event.slug}`} className={SECONDARY}>
                    View page
                  </Link>
                )}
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
                <div className="sm:ml-auto">
                  <DeleteButton id={event.id} name={event.name} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

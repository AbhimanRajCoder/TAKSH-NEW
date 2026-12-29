"use client";

import { startTransition, useActionState, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { EventPoster } from "@/components/EventPoster";
import {
  LIST_FIELDS,
  POSTER_MAX_BYTES,
  POSTER_TOO_LARGE,
} from "@/lib/event-form";
import type { EventItem, TakshEvent } from "@/lib/events";
import { saveEvent } from "../../actions";
import { CARD, INPUT, PRIMARY, SECONDARY } from "../../styles";

function Field({
  label,
  hint,
  ...input
}: { label: string; hint?: string } & ComponentProps<"input">) {
  return (
    <label className="block font-semibold">
      {label}
      <input className={INPUT} {...input} />
      {hint && <span className="block mt-1 text-sm font-normal">{hint}</span>}
    </label>
  );
}

function TextArea({
  label,
  hint,
  ...textarea
}: { label: string; hint?: string } & ComponentProps<"textarea">) {
  return (
    <label className="block font-semibold">
      {label}
      <textarea className={INPUT} rows={4} {...textarea} />
      {hint && <span className="block mt-1 text-sm font-normal">{hint}</span>}
    </label>
  );
}

const SECTIONS = [
  ["basics", "Basics"],
  ["registration", "Registration"],
  ["poster", "Poster"],
  ["about", "About and rules"],
  ["schedule", "Schedule"],
  ["prizes", "Prizes"],
  ["announcements", "Announcements"],
  ["contacts", "Contacts"],
  ["faqs", "Q&A"],
] as const;

function Section({
  id,
  hint,
  children,
}: {
  id: (typeof SECTIONS)[number][0];
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${CARD} scroll-mt-6 p-5 sm:p-7 space-y-5`}>
      <div>
        <h2 className="text-xl font-bold">
          {SECTIONS.find(([key]) => key === id)?.[1]}
        </h2>
        {hint && <p className="mt-1 text-sm text-[#142B45]/80">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/** A list of title and detail pairs. The server reads the `<name>.title` and `<name>.detail` fields in order. */
function ListField({
  name,
  hint,
  items = [],
  titleLabel,
  detailLabel,
}: {
  name: (typeof LIST_FIELDS)[number];
  hint: string;
  items?: EventItem[];
  titleLabel: string;
  detailLabel: string;
}) {
  const [rows, setRows] = useState(() =>
    items.map((item, key) => ({ ...item, key }))
  );
  const [nextKey, setNextKey] = useState(items.length);

  return (
    <Section id={name} hint={hint}>
      {rows.map((row, idx) => (
        <div
          key={row.key}
          className="grid sm:grid-cols-[1fr_1.5fr_auto] gap-3 items-start border-b border-[#142B45]/20 pb-4"
        >
          <label className="block text-sm font-semibold">
            {titleLabel}
            <input
              name={`${name}.title`}
              defaultValue={row.title}
              className={INPUT}
            />
          </label>
          <label className="block text-sm font-semibold">
            {detailLabel}
            <textarea
              name={`${name}.detail`}
              defaultValue={row.detail}
              rows={2}
              className={INPUT}
            />
          </label>
          <button
            type="button"
            aria-label={`Remove row ${idx + 1} from ${name}`}
            onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
            className={`${SECONDARY} sm:mt-7 justify-self-start`}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => {
          setRows([...rows, { key: nextKey, title: "", detail: "" }]);
          setNextKey(nextKey + 1);
        }}
        className={SECONDARY}
      >
        Add row
      </button>
    </Section>
  );
}

export function EventForm({ event }: { event: TakshEvent | null }) {
  const [state, action, pending] = useActionState(saveEvent, null);
  const [posterError, setPosterError] = useState("");
  const error = posterError || state?.error;

  return (
    <form
      // Used only if the admin submits before the page has loaded its script.
      action={action}
      // React clears the fields after a form action, so an error would lose the edits. This prevents that.
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        // Next.js rejects a request that is too large before saveEvent can report it.
        const tooLarge = (form.get("poster") as File).size > POSTER_MAX_BYTES;
        setPosterError(tooLarge ? POSTER_TOO_LARGE : "");
        if (tooLarge) return;
        startTransition(() => action(form));
      }}
      className="grid lg:grid-cols-[11rem_minmax(0,1fr)] gap-8 items-start"
    >
      <input type="hidden" name="id" value={event?.id ?? ""} />

      <nav aria-label="Form sections" className="hidden lg:block sticky top-6">
        <ul className="border-l-2 border-[#142B45]/20">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="block -ml-0.5 border-l-2 border-transparent hover:border-[#142B45] px-4 py-1.5 text-sm font-semibold"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-6 min-w-0">
        <Section id="basics">
          <Field label="Name" name="name" required defaultValue={event?.name} />
          <Field label="Tagline" name="tagline" defaultValue={event?.tagline} />
          <TextArea
            label="Short description"
            name="summary"
            rows={3}
            defaultValue={event?.summary}
            hint="Shows on event cards and at the top of the event page."
          />
          <div className="grid sm:grid-cols-2 gap-5">
            <Field
              label="Category"
              name="category"
              placeholder="Marketing"
              defaultValue={event?.category}
            />
            <Field
              label="Prize pool"
              name="prize"
              placeholder="₹40,000"
              defaultValue={event?.prize}
            />
            <Field
              label="Team size and venue"
              name="details"
              placeholder="Teams of 2–4 · NST Pune"
              defaultValue={event?.details}
            />
            <Field
              label="Display order"
              name="sort_order"
              type="number"
              defaultValue={event?.sort_order ?? 0}
              hint="Lower numbers show first."
            />
          </div>
          <Field
            label="Page address"
            name="slug"
            defaultValue={event?.slug}
            hint="The last part of /events/… Leave it empty to make it from the name. If you change it, old links stop working."
          />
        </Section>

        <Section
          id="registration"
          hint="People register on Unstop. This link opens from the Register button on the event."
        >
          <Field
            label="Unstop registration link"
            name="unstop_url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://unstop.com/competitions/…"
            defaultValue={event?.unstop_url ?? ""}
            hint='Without a link, the button says "Registration opens soon".'
          />
          {event?.unstop_url && (
            <a
              href={event.unstop_url}
              target="_blank"
              rel="noopener noreferrer"
              className={SECONDARY}
            >
              Test the saved link
            </a>
          )}
        </Section>

        <Section id="poster">
          <div className="flex flex-col sm:flex-row gap-5">
            {event?.poster_url && (
              <div className="relative w-32 aspect-[4/5] shrink-0 border-2 border-[#142B45] overflow-hidden">
                <EventPoster event={event} sizes="128px" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <Field
                label={event?.poster_url ? "Replace the poster" : "Add a poster"}
                name="poster"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hint="PNG, JPG or WebP. 4 MB or smaller. A 4:5 portrait shape fits best."
              />
            </div>
          </div>
        </Section>

        <Section id="about">
          <TextArea
            label="About"
            name="about"
            rows={12}
            defaultValue={event?.about}
            hint="Leave an empty line between paragraphs. Start a line with • to make a list. The line above a list becomes its heading."
          />
          <TextArea
            label="Rules"
            name="rules"
            rows={8}
            defaultValue={event?.rules.join("\n")}
            hint="Write one rule on each line."
          />
        </Section>

        <ListField
          name="schedule"
          hint="Rounds and sessions, in order."
          items={event?.schedule}
          titleLabel="Round or session"
          detailLabel="Date, time or place"
        />
        <ListField
          name="prizes"
          hint="What each position wins."
          items={event?.prizes}
          titleLabel="Position"
          detailLabel="Prize"
        />
        <ListField
          name="announcements"
          hint="News for participants. Put the newest first."
          items={event?.announcements}
          titleLabel="Title"
          detailLabel="Message"
        />
        <ListField
          name="contacts"
          hint="These details are public on the event page."
          items={event?.contacts}
          titleLabel="Name and role"
          detailLabel="Email, phone or https link"
        />
        <ListField
          name="faqs"
          hint="Questions that participants ask."
          items={event?.faqs}
          titleLabel="Question"
          detailLabel="Answer"
        />

        <div className={`${CARD} sticky bottom-4 z-10 p-4 space-y-3`}>
          {error && (
            <p role="alert" className="font-semibold text-red-800">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-3 font-semibold">
              <input
                type="checkbox"
                name="published"
                defaultChecked={event?.published}
                className="w-5 h-5 accent-[#142B45]"
              />
              Show on the website
            </label>
            <button type="submit" disabled={pending} className={PRIMARY}>
              {pending ? "Saving…" : "Save event"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

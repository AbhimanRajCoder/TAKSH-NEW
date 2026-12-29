"use client";

import { startTransition, useActionState, useState } from "react";
import type { ComponentProps } from "react";
import { POSTER_MAX_BYTES, POSTER_TOO_LARGE } from "@/lib/event-form";
import type { EventItem, TakshEvent } from "@/lib/events";
import { saveEvent } from "../../actions";
import { INPUT, PRIMARY, SECONDARY } from "../../styles";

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

/** A list of title and detail pairs. The server reads the `<name>.title` and `<name>.detail` fields in order. */
function ListField({
  legend,
  name,
  items = [],
  titleLabel,
  detailLabel,
}: {
  legend: string;
  name: string;
  items?: EventItem[];
  titleLabel: string;
  detailLabel: string;
}) {
  const [rows, setRows] = useState(() =>
    items.map((item, key) => ({ ...item, key }))
  );
  const [nextKey, setNextKey] = useState(items.length);

  return (
    <fieldset className="space-y-4">
      <legend className="text-xl font-bold">{legend}</legend>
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
            aria-label={`Remove row ${idx + 1} from ${legend}`}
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
    </fieldset>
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
      className="space-y-10"
    >
      <input type="hidden" name="id" value={event?.id ?? ""} />

      <div className="space-y-5">
        <Field label="Name" name="name" required defaultValue={event?.name} />
        <Field
          label="Page address"
          name="slug"
          defaultValue={event?.slug}
          hint="The last part of /events/… Leave it empty to make it from the name. If you change it, old links stop working."
        />
        <Field
          label="Unstop registration link"
          name="unstop_url"
          type="url"
          placeholder="https://unstop.com/…"
          defaultValue={event?.unstop_url ?? ""}
          hint='Without a link, the page shows "Registration opens soon".'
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
        <Field label="Tagline" name="tagline" defaultValue={event?.tagline} />
        <TextArea
          label="Short description"
          name="summary"
          rows={2}
          defaultValue={event?.summary}
          hint="Shows on event cards and at the top of the event page."
        />
        <TextArea
          label="About"
          name="about"
          rows={7}
          defaultValue={event?.about}
        />
        <div>
          <Field
            label="Poster"
            name="poster"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hint="PNG, JPG or WebP. 4 MB or smaller. A 4:5 portrait shape fits best."
          />
          {event?.poster_url && (
            <p className="mt-1 text-sm">
              <a
                href={event.poster_url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                See the current poster
              </a>
              . It stays if you do not choose a new file.
            </p>
          )}
        </div>
        <TextArea
          label="Rules"
          name="rules"
          rows={5}
          defaultValue={event?.rules.join("\n")}
          hint="Write one rule on each line."
        />
      </div>

      <ListField
        legend="Schedule"
        name="schedule"
        items={event?.schedule}
        titleLabel="Round or session"
        detailLabel="Date, time or place"
      />
      <ListField
        legend="Prizes"
        name="prizes"
        items={event?.prizes}
        titleLabel="Position"
        detailLabel="Prize"
      />
      <ListField
        legend="Announcements"
        name="announcements"
        items={event?.announcements}
        titleLabel="Title"
        detailLabel="Message"
      />
      <ListField
        legend="Contacts"
        name="contacts"
        items={event?.contacts}
        titleLabel="Name and role"
        detailLabel="Email, phone or https link"
      />
      <ListField
        legend="Q&A"
        name="faqs"
        items={event?.faqs}
        titleLabel="Question"
        detailLabel="Answer"
      />

      <div className="space-y-5 border-t-2 border-[#142B45] pt-6">
        <label className="flex items-center gap-3 font-semibold">
          <input
            type="checkbox"
            name="published"
            defaultChecked={event?.published}
            className="w-5 h-5 accent-[#142B45]"
          />
          Published on the website
        </label>
        {error && (
          <p role="alert" className="font-semibold text-red-800">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending} className={PRIMARY}>
          {pending ? "Saving…" : "Save event"}
        </button>
      </div>
    </form>
  );
}

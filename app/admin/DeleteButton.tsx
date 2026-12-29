"use client";

import { useTransition } from "react";
import { deleteEvent } from "./actions";

/** Not a form: a form can submit before the page has loaded its script, and then it skips the confirmation. */
export function DeleteButton({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Delete ${name}`}
      onClick={() => {
        if (!confirm(`Delete "${name}"? You cannot undo this.`)) return;
        const form = new FormData();
        form.set("id", id);
        startTransition(() => deleteEvent(form));
      }}
      className="rounded-md border-2 border-red-800 text-red-800 hover:bg-red-800 hover:text-white disabled:opacity-60 text-sm font-semibold px-3 py-1.5 transition-colors cursor-pointer"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}

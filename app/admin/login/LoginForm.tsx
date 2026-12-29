"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { INPUT, PRIMARY } from "../styles";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="space-y-5">
      <label className="block font-semibold">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className={INPUT}
        />
      </label>
      <label className="block font-semibold">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={INPUT}
        />
      </label>
      {state && (
        <p role="alert" className="font-semibold text-red-800">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${PRIMARY} w-full`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

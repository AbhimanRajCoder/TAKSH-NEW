import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-env";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="max-w-sm mx-auto pt-10 space-y-6">
      <h1 className="font-display text-3xl font-extrabold">TAKSH admin</h1>
      {SUPABASE_URL && SUPABASE_KEY ? (
        <LoginForm />
      ) : (
        <p>
          Supabase is not configured. Add the values from{" "}
          <code>.env.example</code>, then build the site again.
        </p>
      )}
    </div>
  );
}

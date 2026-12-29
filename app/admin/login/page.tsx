import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-env";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto mt-6 sm:mt-16 bg-white pop-box-teal p-6 sm:p-9 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Sign in</h1>
        <p className="mt-1 text-[#142B45]/80">Manage the TAKSH events.</p>
      </div>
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

"use client";

import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.replace("/dashboard");
    });
  }, [router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const response =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (response.error) {
      setMessage(response.error.message);
      return;
    }

    if (mode === "signup" && !response.data.session) {
      setMessage("Check your email to confirm your account.");
      return;
    }

    router.replace("/dashboard");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-mist p-5">
      <div className="mb-8">
        <p className="font-bold text-fairway">Golf Round Coach</p>
        <h1 className="mt-2 text-4xl font-bold">Track the round. Practice what matters.</h1>
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-md bg-white p-4 shadow-sm">
        <div className="grid grid-cols-2 gap-2 rounded-md bg-mist p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={mode === "login" ? "tap-target rounded-md bg-white font-bold" : "tap-target rounded-md font-bold"}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={mode === "signup" ? "tap-target rounded-md bg-white font-bold" : "tap-target rounded-md font-bold"}
          >
            Sign up
          </button>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-bold">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="tap-target w-full rounded-md border border-black/15 px-3"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={6}
            className="tap-target w-full rounded-md border border-black/15 px-3"
          />
        </label>

        {message ? <p className="rounded-md bg-mist p-3 text-sm font-semibold">{message}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="tap-target w-full rounded-md bg-fairway px-4 py-3 font-bold text-white disabled:opacity-60"
        >
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
        </button>
      </form>
    </main>
  );
}

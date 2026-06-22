"use client";

import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AppFrame({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <main className="mx-auto min-h-screen max-w-md bg-mist">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-mist/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <Link href="/dashboard" className="text-lg font-bold text-fairway">
            Golf Round Coach
          </Link>
          <button onClick={signOut} className="tap-target rounded-md border border-black/15 px-3 text-sm font-semibold">
            Sign out
          </button>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{title}</h1>
      </header>
      <div className="px-4 py-5">{children}</div>
    </main>
  );
}

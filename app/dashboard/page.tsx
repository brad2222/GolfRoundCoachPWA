"use client";

import { ActionLink } from "@/components/ActionLink";
import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { supabase } from "@/lib/supabase";
import type { Round } from "@/lib/types";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  return (
    <AuthGate>
      <DashboardContent />
    </AuthGate>
  );
}

function DashboardContent() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [courseCount, setCourseCount] = useState(0);

  useEffect(() => {
    supabase
      .from("rounds")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => setRounds((data ?? []) as Round[]));

    supabase
      .from("courses")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => setCourseCount(count ?? 0));
  }, []);

  return (
    <AppFrame title="Dashboard">
      <div className="grid gap-3">
        <ActionLink href="/rounds/start">Start Round</ActionLink>
        <ActionLink href="/courses" secondary>
          Manage Courses
        </ActionLink>
        <ActionLink href="/rounds" secondary>
          Previous Rounds
        </ActionLink>
      </div>

      <section className="mt-6 rounded-md bg-white p-4">
        <h2 className="text-lg font-bold">Ready to play</h2>
        <p className="mt-1 text-ink/70">
          {courseCount > 0 ? `${courseCount} saved course setup${courseCount === 1 ? "" : "s"}.` : "Add a course to begin."}
        </p>
      </section>

      <section className="mt-4 rounded-md bg-white p-4">
        <h2 className="mb-2 text-lg font-bold">Recent rounds</h2>
        {rounds.length === 0 ? (
          <p className="text-ink/70">No rounds yet.</p>
        ) : (
          <div className="space-y-2">
            {rounds.map((round) => (
              <a key={round.id} href={`/rounds/${round.id}/summary`} className="block rounded-md border border-black/10 p-3">
                <p className="font-bold">{round.course_name}</p>
                <p className="text-sm text-ink/70">
                  {round.tee_name} tees - {round.round_date}
                </p>
              </a>
            ))}
          </div>
        )}
      </section>
    </AppFrame>
  );
}

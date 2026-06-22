"use client";

import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { summarizeRound } from "@/lib/summary";
import { supabase } from "@/lib/supabase";
import type { RoundWithHoles } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function PreviousRoundsPage() {
  return (
    <AuthGate>
      <PreviousRoundsContent />
    </AuthGate>
  );
}

function PreviousRoundsContent() {
  const [rounds, setRounds] = useState<RoundWithHoles[]>([]);

  useEffect(() => {
    supabase
      .from("rounds")
      .select("*, round_holes(*)")
      .order("round_date", { ascending: false })
      .then(({ data }) => setRounds((data ?? []) as RoundWithHoles[]));
  }, []);

  return (
    <AppFrame title="Previous Rounds">
      {rounds.length === 0 ? (
        <p className="rounded-md bg-white p-4 text-ink/70">No rounds saved yet.</p>
      ) : (
        <div className="space-y-3">
          {rounds.map((round) => {
            const holes = round.round_holes ?? [];
            const summary = summarizeRound(holes);
            const toPar = summary.toPar > 0 ? `+${summary.toPar}` : `${summary.toPar}`;
            const href = round.status === "complete" ? `/rounds/${round.id}/summary` : `/rounds/${round.id}/hole/1`;

            return (
              <Link key={round.id} href={href} className="block rounded-md bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{round.course_name}</h2>
                    <p className="text-sm text-ink/70">
                      {round.tee_name} tees - {round.round_date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">{holes.length ? summary.totalScore : "-"}</p>
                    <p className="text-sm text-ink/70">{holes.length ? toPar : "In progress"}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </AppFrame>
  );
}

"use client";

import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { StatRow } from "@/components/StatRow";
import { summarizeRound } from "@/lib/summary";
import { supabase } from "@/lib/supabase";
import type { RoundWithHoles } from "@/lib/types";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function RoundSummaryPage() {
  return (
    <AuthGate>
      <RoundSummaryContent />
    </AuthGate>
  );
}

function RoundSummaryContent() {
  const params = useParams<{ id: string }>();
  const [round, setRound] = useState<RoundWithHoles | null>(null);

  useEffect(() => {
    supabase
      .from("rounds")
      .select("*, round_holes(*)")
      .eq("id", params.id)
      .single()
      .then(({ data }) => {
        const loaded = data as RoundWithHoles | null;
        if (loaded) {
          loaded.round_holes = loaded.round_holes.slice().sort((a, b) => a.hole_number - b.hole_number);
        }
        setRound(loaded);
      });
  }, [params.id]);

  if (!round) {
    return (
      <AppFrame title="Round Summary">
        <p>Loading...</p>
      </AppFrame>
    );
  }

  const summary = summarizeRound(round.round_holes);
  const toPar = summary.toPar > 0 ? `+${summary.toPar}` : `${summary.toPar}`;

  return (
    <AppFrame title="Round Summary">
      <section className="rounded-md bg-white p-4">
        <h2 className="text-2xl font-bold">{round.course_name}</h2>
        <p className="text-ink/70">
          {round.tee_name} tees - {round.round_date}
        </p>
      </section>

      <section className="mt-4 rounded-md bg-white p-4">
        <h2 className="mb-1 text-lg font-bold">Score</h2>
        <StatRow label="Total score" value={summary.totalScore} />
        <StatRow label="To par" value={toPar} />
      </section>

      <section className="mt-4 rounded-md bg-white p-4">
        <h2 className="mb-1 text-lg font-bold">Round Stats</h2>
        <StatRow label="Fairways" value={`${summary.fairwaysHit} / ${summary.fairwaysAvailable}`} />
        <StatRow label="GIR" value={summary.girCount} />
        <StatRow label="Total putts" value={summary.totalPutts} />
        <StatRow label="Up and down" value={`${summary.upAndDownMade} / ${summary.upAndDownOpportunities}`} />
        <StatRow label="First putts holed" value={summary.firstPuttsHoled} />
        <StatRow label="First putts short" value={summary.firstPuttsShort} />
        <StatRow label="First putts long" value={summary.firstPuttsLong} />
      </section>

      <section className="mt-4 rounded-md bg-white p-4">
        <h2 className="mb-1 text-lg font-bold">Commitment</h2>
        <StatRow label="Commitment score" value={`${summary.commitmentPercentage}%`} />
        <StatRow label="C commitment holes" value={summary.cCommitmentHoles} />
        <StatRow label="Swing thought holes" value={summary.swingThoughtHoles} />
      </section>

      <section className="mt-4 rounded-md bg-white p-4">
        <h2 className="mb-3 text-lg font-bold">Practice</h2>
        <div className="space-y-2">
          {summary.recommendations.map((recommendation) => (
            <p key={recommendation} className="rounded-md bg-mist p-3 font-semibold">
              {recommendation}
            </p>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-3">
        <Link href="/dashboard" className="tap-target flex items-center justify-center rounded-md bg-fairway font-bold text-white">
          Dashboard
        </Link>
        <Link href="/rounds" className="tap-target flex items-center justify-center rounded-md border border-black/15 bg-white font-bold">
          Previous Rounds
        </Link>
      </div>
    </AppFrame>
  );
}

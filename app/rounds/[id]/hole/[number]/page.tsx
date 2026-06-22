"use client";

import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { SegmentedControl } from "@/components/SegmentedControl";
import {
  commitmentOptions,
  firstPuttOptions,
  focusOptions,
  girOptions,
  puttOptions,
  teeShotOptions,
  upAndDownOptions
} from "@/lib/options";
import { supabase } from "@/lib/supabase";
import type { Commitment, FirstPutt, Focus, Gir, PuttCount, RoundHole, TeeShot, UpAndDown } from "@/lib/types";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function HoleEntryPage() {
  return (
    <AuthGate>
      <HoleEntryContent />
    </AuthGate>
  );
}

function HoleEntryContent() {
  const params = useParams<{ id: string; number: string }>();
  const router = useRouter();
  const holeNumber = Number(params.number);
  const [hole, setHole] = useState<RoundHole | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("round_holes")
      .select("*")
      .eq("round_id", params.id)
      .eq("hole_number", holeNumber)
      .single()
      .then(({ data }) => setHole(data as RoundHole | null));
  }, [params.id, holeNumber]);

  function update<K extends keyof RoundHole>(key: K, value: RoundHole[K]) {
    setHole((current) => {
      if (!current) return current;
      const next = { ...current, [key]: value };
      if (key === "gir" && value === "yes") {
        next.up_and_down = "not_applicable";
      }
      return next;
    });
  }

  async function saveAndGo(destination: string, complete = false) {
    if (!hole) return;
    setSaving(true);
    setError("");

    const { error: updateError } = await supabase
      .from("round_holes")
      .update({
        score: hole.score,
        tee_shot: hole.tee_shot,
        gir: hole.gir,
        up_and_down: hole.gir === "yes" ? "not_applicable" : hole.up_and_down,
        putts: hole.putts,
        first_putt: hole.first_putt,
        commitment: hole.commitment,
        focus: hole.focus
      })
      .eq("id", hole.id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    if (complete) {
      await supabase.from("rounds").update({ status: "complete" }).eq("id", params.id);
    }

    router.push(destination);
  }

  if (!hole) {
    return (
      <AppFrame title="Hole Entry">
        <p>Loading...</p>
      </AppFrame>
    );
  }

  return (
    <AppFrame title={`Hole ${hole.hole_number}`}>
      <div className="mb-5 rounded-md bg-white p-4">
        <p className="text-5xl font-bold">Hole {hole.hole_number}</p>
        <p className="mt-1 text-xl text-ink/70">Par {hole.par}</p>
      </div>

      <div className="space-y-5">
        <section className="rounded-md bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-lg font-bold">Score</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => update("score", Math.max(1, hole.score - 1))}
                className="tap-target w-14 rounded-md border border-black/15 text-2xl font-bold"
              >
                -
              </button>
              <span className="w-10 text-center text-3xl font-bold">{hole.score}</span>
              <button
                onClick={() => update("score", Math.min(12, hole.score + 1))}
                className="tap-target w-14 rounded-md bg-fairway text-2xl font-bold text-white"
              >
                +
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-md bg-white p-4">
          <SegmentedControl
            label="Tee Shot"
            value={hole.tee_shot}
            options={teeShotOptions}
            onChange={(value: TeeShot) => update("tee_shot", value)}
          />
        </section>

        <section className="rounded-md bg-white p-4">
          <SegmentedControl
            label="GIR"
            value={hole.gir}
            options={girOptions}
            onChange={(value: Gir) => update("gir", value)}
          />
          {hole.gir === "no" ? (
            <div className="mt-5">
              <SegmentedControl
                label="Up and Down"
                value={hole.up_and_down}
                options={upAndDownOptions}
                onChange={(value: UpAndDown) => update("up_and_down", value)}
              />
            </div>
          ) : null}
        </section>

        <section className="rounded-md bg-white p-4">
          <SegmentedControl
            label="Putts"
            value={hole.putts}
            options={puttOptions}
            onChange={(value: PuttCount) => update("putts", value)}
          />
          <div className="mt-5">
            <SegmentedControl
              label="First Putt Result"
              value={hole.first_putt}
              options={firstPuttOptions}
              onChange={(value: FirstPutt) => update("first_putt", value)}
            />
          </div>
        </section>

        <section className="rounded-md bg-white p-4">
          <SegmentedControl
            label="Commitment"
            value={hole.commitment}
            options={commitmentOptions}
            onChange={(value: Commitment) => update("commitment", value)}
          />
          <div className="mt-5">
            <SegmentedControl
              label="Swing Focus"
              value={hole.focus}
              options={focusOptions}
              onChange={(value: Focus) => update("focus", value)}
            />
          </div>
        </section>

        {error ? <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}

        <div className="grid grid-cols-2 gap-3">
          <button
            disabled={saving || holeNumber === 1}
            onClick={() => saveAndGo(`/rounds/${params.id}/hole/${holeNumber - 1}`)}
            className="tap-target rounded-md border border-black/15 bg-white px-3 font-bold disabled:opacity-40"
          >
            Previous Hole
          </button>

          {holeNumber === 18 ? (
            <button
              disabled={saving}
              onClick={() => saveAndGo(`/rounds/${params.id}/summary`, true)}
              className="tap-target rounded-md bg-fairway px-3 font-bold text-white disabled:opacity-60"
            >
              Finish Round
            </button>
          ) : (
            <button
              disabled={saving}
              onClick={() => saveAndGo(`/rounds/${params.id}/hole/${holeNumber + 1}`)}
              className="tap-target rounded-md bg-fairway px-3 font-bold text-white disabled:opacity-60"
            >
              Next Hole
            </button>
          )}
        </div>
      </div>
    </AppFrame>
  );
}

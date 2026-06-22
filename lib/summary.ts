import type { RoundHole } from "./types";

function puttValue(value: RoundHole["putts"]) {
  return value === "3+" ? 3 : Number(value);
}

function commitmentPoints(value: RoundHole["commitment"]) {
  if (value === "A") return 2;
  if (value === "B") return 1;
  return 0;
}

export function summarizeRound(holes: RoundHole[]) {
  const totalScore = holes.reduce((sum, hole) => sum + hole.score, 0);
  const totalPar = holes.reduce((sum, hole) => sum + hole.par, 0);
  const fairwaysHit = holes.filter((hole) => hole.tee_shot === "fairway").length;
  const fairwaysAvailable = holes.filter((hole) => hole.tee_shot !== "not_applicable").length;
  const girCount = holes.filter((hole) => hole.gir === "yes").length;
  const totalPutts = holes.reduce((sum, hole) => sum + puttValue(hole.putts), 0);
  const upAndDownMade = holes.filter((hole) => hole.up_and_down === "made").length;
  const upAndDownOpportunities = holes.filter(
    (hole) => hole.gir === "no" && hole.up_and_down !== "not_applicable"
  ).length;
  const firstPuttsHoled = holes.filter((hole) => hole.first_putt === "holed").length;
  const firstPuttsShort = holes.filter((hole) => hole.first_putt === "short").length;
  const firstPuttsLong = holes.filter((hole) => hole.first_putt === "long").length;
  const cCommitmentHoles = holes.filter((hole) => hole.commitment === "C").length;
  const swingThoughtHoles = holes.filter((hole) => hole.focus === "swing_thought_present").length;
  const penalties = holes.filter((hole) => hole.tee_shot === "penalty").length;
  const possibleCommitment = Math.max(holes.length * 2, 1);
  const commitmentPercentage = Math.round(
    (holes.reduce((sum, hole) => sum + commitmentPoints(hole.commitment), 0) / possibleCommitment) * 100
  );

  const recommendations: string[] = [];
  if (girCount < 8) recommendations.push("Approach practice");
  if (penalties >= 2) recommendations.push("Driver/start line");
  if (totalPutts >= 34) recommendations.push("Putting speed control");
  if (firstPuttsShort > firstPuttsLong) recommendations.push("Get first putts to the hole");
  if (cCommitmentHoles >= 4) recommendations.push("Pre-shot routine / commitment work");
  if (swingThoughtHoles >= 5) recommendations.push("Target-focused practice");

  return {
    totalScore,
    totalPar,
    toPar: totalScore - totalPar,
    fairwaysHit,
    fairwaysAvailable,
    girCount,
    totalPutts,
    upAndDownMade,
    upAndDownOpportunities,
    firstPuttsHoled,
    firstPuttsShort,
    firstPuttsLong,
    cCommitmentHoles,
    swingThoughtHoles,
    penalties,
    commitmentPercentage,
    recommendations: recommendations.length ? recommendations : ["Keep the plan simple and repeat what worked today"]
  };
}

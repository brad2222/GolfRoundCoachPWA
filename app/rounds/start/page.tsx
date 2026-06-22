"use client";

import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { Field, SelectInput, TextInput } from "@/components/Field";
import { supabase } from "@/lib/supabase";
import type { CourseWithHoles } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export default function StartRoundPage() {
  return (
    <AuthGate>
      <StartRoundContent />
    </AuthGate>
  );
}

function StartRoundContent() {
  const router = useRouter();
  const [courses, setCourses] = useState<CourseWithHoles[]>([]);
  const [courseName, setCourseName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const courseNames = useMemo(() => Array.from(new Set(courses.map((course) => course.name))).sort(), [courses]);
  const teeOptions = useMemo(() => courses.filter((course) => course.name === courseName), [courses, courseName]);
  const selectedCourse = courses.find((course) => course.id === courseId);

  useEffect(() => {
    supabase
      .from("courses")
      .select("*, course_holes(*)")
      .order("name")
      .then(({ data }) => {
        const loaded = (data ?? []) as CourseWithHoles[];
        setCourses(loaded);
        setCourseName(loaded[0]?.name ?? "");
        setCourseId(loaded[0]?.id ?? "");
      });
  }, []);

  useEffect(() => {
    const firstTee = courses.find((course) => course.name === courseName);
    if (firstTee && !teeOptions.some((course) => course.id === courseId)) {
      setCourseId(firstTee.id);
    }
  }, [courseName, courses, courseId, teeOptions]);

  async function startRound(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedCourse) return;

    setSaving(true);
    setError("");

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      router.replace("/login");
      return;
    }

    const { data: round, error: roundError } = await supabase
      .from("rounds")
      .insert({
        user_id: user.id,
        course_id: selectedCourse.id,
        course_name: selectedCourse.name,
        tee_name: selectedCourse.tee_name,
        round_date: date,
        status: "in_progress"
      })
      .select("*")
      .single();

    if (roundError) {
      setError(roundError.message);
      setSaving(false);
      return;
    }

    const holes = selectedCourse.course_holes
      .slice()
      .sort((a, b) => a.hole_number - b.hole_number)
      .map((hole) => ({
        round_id: round.id,
        hole_number: hole.hole_number,
        par: hole.par,
        score: hole.par,
        tee_shot: hole.par === 3 ? "not_applicable" : "fairway",
        gir: "no",
        up_and_down: "not_applicable",
        putts: "2",
        first_putt: "not_applicable",
        commitment: "A",
        focus: "target_focused"
      }));

    const { error: holesError } = await supabase.from("round_holes").insert(holes);
    if (holesError) {
      setError(holesError.message);
      setSaving(false);
      return;
    }

    router.push(`/rounds/${round.id}/hole/1`);
  }

  return (
    <AppFrame title="Start Round">
      {courses.length === 0 ? (
        <p className="rounded-md bg-white p-4">Add a course before starting a round.</p>
      ) : (
        <form onSubmit={startRound} className="space-y-5">
          <Field label="Course">
            <SelectInput value={courseName} onChange={(event) => setCourseName(event.target.value)}>
              {courseNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </SelectInput>
          </Field>

          <Field label="Tee">
            <SelectInput value={courseId} onChange={(event) => setCourseId(event.target.value)}>
              {teeOptions.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.tee_name}
                </option>
              ))}
            </SelectInput>
          </Field>

          <Field label="Date">
            <TextInput type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>

          {error ? <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={saving}
            className="tap-target w-full rounded-md bg-fairway px-4 py-3 font-bold text-white disabled:opacity-60"
          >
            {saving ? "Starting..." : "Start Round"}
          </button>
        </form>
      )}
    </AppFrame>
  );
}

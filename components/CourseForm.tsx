"use client";

import { Field, TextInput } from "@/components/Field";
import { supabase } from "@/lib/supabase";
import type { CourseWithHoles } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CourseForm({ existing }: { existing?: CourseWithHoles }) {
  const router = useRouter();
  const sortedHoles = existing?.course_holes.slice().sort((a, b) => a.hole_number - b.hole_number);
  const [name, setName] = useState(existing?.name ?? "");
  const [teeName, setTeeName] = useState(existing?.tee_name ?? "");
  const [pars, setPars] = useState<number[]>(sortedHoles?.map((hole) => hole.par) ?? Array(18).fill(4));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updatePar(index: number, par: number) {
    setPars((current) => current.map((value, itemIndex) => (itemIndex === index ? par : value)));
  }

  async function saveCourse(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      router.replace("/login");
      return;
    }

    const payload = { user_id: user.id, name: name.trim(), tee_name: teeName.trim() };
    const courseResponse = existing
      ? await supabase.from("courses").update(payload).eq("id", existing.id).select("*").single()
      : await supabase.from("courses").insert(payload).select("*").single();

    if (courseResponse.error) {
      setError(courseResponse.error.message);
      setSaving(false);
      return;
    }

    const courseId = courseResponse.data.id;
    if (existing) {
      await supabase.from("course_holes").delete().eq("course_id", courseId);
    }

    const holes = pars.map((par, index) => ({
      course_id: courseId,
      hole_number: index + 1,
      par
    }));

    const holeResponse = await supabase.from("course_holes").insert(holes);
    if (holeResponse.error) {
      setError(holeResponse.error.message);
      setSaving(false);
      return;
    }

    router.push("/courses");
    router.refresh();
  }

  return (
    <form onSubmit={saveCourse} className="space-y-5">
      <Field label="Course name">
        <TextInput value={name} onChange={(event) => setName(event.target.value)} required />
      </Field>

      <Field label="Tee name">
        <TextInput value={teeName} onChange={(event) => setTeeName(event.target.value)} required />
      </Field>

      <section className="rounded-md bg-white p-3">
        <h2 className="mb-3 text-lg font-bold">Hole Pars</h2>
        <div className="grid grid-cols-2 gap-3">
          {pars.map((par, index) => (
            <label key={index} className="rounded-md border border-black/10 p-3">
              <span className="mb-2 block text-sm font-bold">Hole {index + 1}</span>
              <select
                value={par}
                onChange={(event) => updatePar(index, Number(event.target.value))}
                className="tap-target w-full rounded-md border border-black/15 bg-white px-2"
              >
                {[3, 4, 5, 6].map((value) => (
                  <option key={value} value={value}>
                    Par {value}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      {error ? <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}

      <button
        type="submit"
        disabled={saving}
        className="tap-target w-full rounded-md bg-fairway px-4 py-3 font-bold text-white disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save Course"}
      </button>
    </form>
  );
}

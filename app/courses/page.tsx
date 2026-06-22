"use client";

import { ActionLink } from "@/components/ActionLink";
import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { supabase } from "@/lib/supabase";
import type { CourseWithHoles } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CoursesPage() {
  return (
    <AuthGate>
      <CoursesContent />
    </AuthGate>
  );
}

function CoursesContent() {
  const [courses, setCourses] = useState<CourseWithHoles[]>([]);

  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
    const { data } = await supabase
      .from("courses")
      .select("*, course_holes(*)")
      .order("name")
      .order("hole_number", { foreignTable: "course_holes" });
    setCourses((data ?? []) as CourseWithHoles[]);
  }

  async function deleteCourse(id: string) {
    await supabase.from("courses").delete().eq("id", id);
    loadCourses();
  }

  return (
    <AppFrame title="Manage Courses">
      <ActionLink href="/courses/new">Add Course</ActionLink>

      <div className="mt-5 space-y-3">
        {courses.length === 0 ? (
          <p className="rounded-md bg-white p-4 text-ink/70">No courses saved yet.</p>
        ) : (
          courses.map((course) => {
            const totalPar = course.course_holes.reduce((sum, hole) => sum + hole.par, 0);
            return (
              <article key={course.id} className="rounded-md bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{course.name}</h2>
                    <p className="text-ink/70">
                      {course.tee_name} tees - Par {totalPar}
                    </p>
                  </div>
                  <button onClick={() => deleteCourse(course.id)} className="tap-target px-2 text-sm font-bold text-red-700">
                    Delete
                  </button>
                </div>
                <Link
                  href={`/courses/${course.id}/edit`}
                  className="tap-target mt-3 flex items-center justify-center rounded-md border border-black/15 font-bold"
                >
                  Edit
                </Link>
              </article>
            );
          })
        )}
      </div>
    </AppFrame>
  );
}

"use client";

import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { CourseForm } from "@/components/CourseForm";
import { supabase } from "@/lib/supabase";
import type { CourseWithHoles } from "@/lib/types";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditCoursePage() {
  return (
    <AuthGate>
      <EditCourseContent />
    </AuthGate>
  );
}

function EditCourseContent() {
  const params = useParams<{ id: string }>();
  const [course, setCourse] = useState<CourseWithHoles | null>(null);

  useEffect(() => {
    supabase
      .from("courses")
      .select("*, course_holes(*)")
      .eq("id", params.id)
      .single()
      .then(({ data }) => setCourse(data as CourseWithHoles | null));
  }, [params.id]);

  return <AppFrame title="Edit Course">{course ? <CourseForm existing={course} /> : <p>Loading...</p>}</AppFrame>;
}

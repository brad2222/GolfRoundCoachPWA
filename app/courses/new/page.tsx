import { AppFrame } from "@/components/AppFrame";
import { AuthGate } from "@/components/AuthGate";
import { CourseForm } from "@/components/CourseForm";

export default function NewCoursePage() {
  return (
    <AuthGate>
      <AppFrame title="Add Course">
        <CourseForm />
      </AppFrame>
    </AuthGate>
  );
}

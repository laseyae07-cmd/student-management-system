"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, PageHeader, buttonStyles } from "@/components/ui";
import { CourseForm } from "@/components/course-form";

export default function NewCoursePage() {
  const router = useRouter();

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add course"
        action={
          <Link href="/admin/courses" className={buttonStyles.secondary}>
            Back to courses
          </Link>
        }
      />
      <Card>
        <CourseForm onSaved={(course) => router.push(`/admin/courses/${course.id}`)} />
      </Card>
    </div>
  );
}

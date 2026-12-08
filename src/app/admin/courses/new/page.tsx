"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, PageHeader, buttonStyles } from "@/components/ui";
import { CourseForm } from "@/components/course-form";

export default function NewCoursePage() {
  const router = useRouter();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/courses" className={`${buttonStyles.link} mb-4 inline-flex items-center gap-1.5`}>
        <ArrowLeft className="size-4" aria-hidden />
        Courses
      </Link>
      <PageHeader title="Add course" description="Students can be enrolled once the course is saved." />
      <Card>
        <CourseForm onSaved={(course) => router.push(`/admin/courses/${course.id}`)} />
      </Card>
    </div>
  );
}

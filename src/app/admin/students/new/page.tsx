"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, PageHeader, buttonStyles } from "@/components/ui";
import { StudentForm } from "@/components/student-form";

export default function NewStudentPage() {
  const router = useRouter();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/students" className={`${buttonStyles.link} mb-4 inline-flex items-center gap-1.5`}>
        <ArrowLeft className="size-4" aria-hidden />
        Students
      </Link>
      <PageHeader
        title="Add student"
        description="This also creates the student's login. A student number is assigned automatically."
      />
      <Card>
        <StudentForm onSaved={(student) => router.push(`/admin/students/${student.id}`)} />
      </Card>
    </div>
  );
}

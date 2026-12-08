"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, PageHeader, buttonStyles } from "@/components/ui";
import { StudentForm } from "@/components/student-form";

export default function NewStudentPage() {
  const router = useRouter();

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add student"
        subtitle="This also creates the student's login. A student number is assigned automatically."
        action={
          <Link href="/admin/students" className={buttonStyles.secondary}>
            Back to students
          </Link>
        }
      />
      <Card>
        <StudentForm onSaved={(student) => router.push(`/admin/students/${student.id}`)} />
      </Card>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage, toFieldErrors } from "@/lib/form-errors";
import type { Course } from "@/lib/types";
import { ErrorMessage, Field, Input, Select, Textarea, buttonStyles } from "@/components/ui";

type Props = {
  course?: Course; // given = edit this course, missing = create a new one
  onSaved: (course: Course) => void;
};

export function CourseForm({ course, onSaved }: Props) {
  const isEdit = Boolean(course);
  const [values, setValues] = useState({
    code: course?.code ?? "",
    title: course?.title ?? "",
    description: course?.description ?? "",
    credits: String(course?.credits ?? 3),
    capacity: String(course?.capacity ?? 30),
    status: course?.status ?? "ACTIVE",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event: { target: { name: string; value: string } }) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setFieldErrors({});

    try {
      const result = await apiFetch<{ data: Course }>(isEdit ? `/api/courses/${course!.id}` : "/api/courses", {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify(values),
      });
      onSaved(result.data);
    } catch (err) {
      setFieldErrors(toFieldErrors(err));
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Course code" error={fieldErrors.code}>
          <Input name="code" value={values.code} onChange={handleChange} placeholder="CS101" required />
        </Field>
        <Field label="Title" error={fieldErrors.title}>
          <Input name="title" value={values.title} onChange={handleChange} required />
        </Field>
        <Field label="Credits" error={fieldErrors.credits}>
          <Input name="credits" type="number" min={1} max={30} value={values.credits} onChange={handleChange} required />
        </Field>
        <Field label="Capacity (max students)" error={fieldErrors.capacity}>
          <Input name="capacity" type="number" min={1} max={1000} value={values.capacity} onChange={handleChange} required />
        </Field>
        <Field label="Status" error={fieldErrors.status}>
          <Select name="status" value={values.status} onChange={handleChange}>
            <option value="ACTIVE">Active</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </Field>
      </div>

      <Field label="Description" error={fieldErrors.description}>
        <Textarea name="description" rows={3} value={values.description} onChange={handleChange} />
      </Field>

      <ErrorMessage message={error} />

      <button type="submit" disabled={saving} className={buttonStyles.primary}>
        {saving ? "Saving..." : isEdit ? "Save changes" : "Create course"}
      </button>
    </form>
  );
}

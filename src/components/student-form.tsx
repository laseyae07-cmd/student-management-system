"use client";

import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage, toFieldErrors } from "@/lib/form-errors";
import type { Student } from "@/lib/types";
import { ErrorMessage, Field, Input, Select, buttonStyles } from "@/components/ui";

type Props = {
  student?: Student; // given = edit this student, missing = create a new one
  onSaved: (student: Student) => void;
};

export function StudentForm({ student, onSaved }: Props) {
  const isEdit = Boolean(student);
  const [values, setValues] = useState({
    firstName: student?.firstName ?? "",
    lastName: student?.lastName ?? "",
    email: student?.email ?? "",
    phone: student?.phone ?? "",
    address: student?.address ?? "",
    dateOfBirth: student?.dateOfBirth ? student.dateOfBirth.slice(0, 10) : "",
    status: student?.status ?? "ACTIVE",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // One change handler for every field: uses the input's "name" to know which value to update
  function handleChange(event: { target: { name: string; value: string } }) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setFieldErrors({});

    // When editing, an empty password means "keep the current one", so don't send it
    const { password, ...rest } = values;
    const body = password ? { ...rest, password } : rest;

    try {
      const result = await apiFetch<{ data: Student }>(isEdit ? `/api/students/${student!.id}` : "/api/students", {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });
      setValues({ ...values, password: "" });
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
        <Field label="First name" error={fieldErrors.firstName}>
          <Input name="firstName" value={values.firstName} onChange={handleChange} required />
        </Field>
        <Field label="Last name" error={fieldErrors.lastName}>
          <Input name="lastName" value={values.lastName} onChange={handleChange} required />
        </Field>
        <Field label="Email" error={fieldErrors.email}>
          <Input name="email" type="email" value={values.email} onChange={handleChange} required />
        </Field>
        <Field label="Phone" error={fieldErrors.phone}>
          <Input name="phone" value={values.phone} onChange={handleChange} />
        </Field>
        <Field label="Date of birth" error={fieldErrors.dateOfBirth}>
          <Input name="dateOfBirth" type="date" value={values.dateOfBirth} onChange={handleChange} />
        </Field>
        <Field label="Status" error={fieldErrors.status}>
          <Select name="status" value={values.status} onChange={handleChange}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="GRADUATED">Graduated</option>
          </Select>
        </Field>
      </div>

      <Field label="Address" error={fieldErrors.address}>
        <Input name="address" value={values.address} onChange={handleChange} />
      </Field>

      <Field
        label={isEdit ? "New password (leave empty to keep the current one)" : "Password (at least 8 characters)"}
        error={fieldErrors.password}
      >
        <Input
          name="password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          required={!isEdit}
          minLength={8}
        />
      </Field>

      <ErrorMessage message={error} />

      <button type="submit" disabled={saving} className={buttonStyles.primary}>
        {saving ? "Saving..." : isEdit ? "Save changes" : "Create student"}
      </button>
    </form>
  );
}

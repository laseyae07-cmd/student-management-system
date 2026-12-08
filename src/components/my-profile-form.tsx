"use client";

import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage, toFieldErrors } from "@/lib/form-errors";
import type { Student } from "@/lib/types";
import { ErrorMessage, Field, Input, SuccessMessage, buttonStyles } from "@/components/ui";

// The form a student uses to edit their OWN profile (only the fields they're allowed to change)
export function MyProfileForm({ student, onSaved }: { student: Student; onSaved: (student: Student) => void }) {
  const [values, setValues] = useState({
    firstName: student.firstName,
    lastName: student.lastName,
    phone: student.phone ?? "",
    address: student.address ?? "",
    dateOfBirth: student.dateOfBirth ? student.dateOfBirth.slice(0, 10) : "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event: { target: { name: string; value: string } }) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    setFieldErrors({});
    try {
      const result = await apiFetch<{ data: Student }>("/api/me/profile", {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      onSaved(result.data);
      setSuccess("Your profile has been updated.");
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
        <Field label="Phone" error={fieldErrors.phone}>
          <Input name="phone" value={values.phone} onChange={handleChange} />
        </Field>
        <Field label="Date of birth" error={fieldErrors.dateOfBirth}>
          <Input name="dateOfBirth" type="date" value={values.dateOfBirth} onChange={handleChange} />
        </Field>
      </div>
      <Field label="Address" error={fieldErrors.address}>
        <Input name="address" value={values.address} onChange={handleChange} />
      </Field>

      <p className="text-xs text-gray-500">To change your email or status, please contact the administrator.</p>

      <ErrorMessage message={error} />
      <SuccessMessage message={success} />

      <button type="submit" disabled={saving} className={buttonStyles.primary}>
        {saving ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}

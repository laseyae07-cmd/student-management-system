"use client";

import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api-client";
import { errorMessage, toFieldErrors } from "@/lib/form-errors";
import { ErrorMessage, Field, Input, SuccessMessage, buttonStyles } from "@/components/ui";

export function ChangePasswordForm() {
  const empty = { currentPassword: "", newPassword: "", confirmPassword: "" };
  const [values, setValues] = useState(empty);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event: { target: { name: string; value: string } }) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});

    // Checked in the browser only: the server never needs the confirmation
    if (values.newPassword !== values.confirmPassword) {
      setFieldErrors({ confirmPassword: "The two new passwords don't match" });
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/api/me/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
      });
      setValues(empty);
      setSuccess("Password changed. Other devices have been logged out.");
    } catch (err) {
      setFieldErrors(toFieldErrors(err));
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Current password" error={fieldErrors.currentPassword}>
          <Input
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={values.currentPassword}
            onChange={handleChange}
            required
          />
        </Field>
        <Field label="New password" error={fieldErrors.newPassword}>
          <Input
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={values.newPassword}
            onChange={handleChange}
            required
          />
        </Field>
        <Field label="Repeat new password" error={fieldErrors.confirmPassword}>
          <Input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={handleChange}
            required
          />
        </Field>
      </div>

      <ErrorMessage message={error} />
      <SuccessMessage message={success} />

      <button type="submit" disabled={saving} className={buttonStyles.secondary}>
        {saving ? "Changing..." : "Change password"}
      </button>
    </form>
  );
}

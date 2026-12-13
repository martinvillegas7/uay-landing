"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Field, TextInput, apiFetch } from "@/components/admin/ui";

export default function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (next !== confirm) return toast.error("Las contraseñas nuevas no coinciden.");
    if (next.length < 10) return toast.error("La nueva contraseña debe tener al menos 10 caracteres.");
    setSaving(true);
    try {
      await apiFetch("/api/admin/auth/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      toast.success("Contraseña actualizada");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4 max-w-md">
      <Field label="Contraseña actual">
        <TextInput type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
      </Field>
      <Field label="Nueva contraseña" hint="Mínimo 10 caracteres.">
        <TextInput type="password" autoComplete="new-password" required value={next} onChange={(e) => setNext(e.target.value)} />
      </Field>
      <Field label="Confirmar nueva contraseña">
        <TextInput type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Field>
      <Button type="submit" disabled={saving}>
        {saving ? "Guardando..." : "Cambiar contraseña"}
      </Button>
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Field, TextInput } from "@/components/admin/ui";

export default function LoginForm({ notice }: { notice: string | null }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const blocked = Boolean(notice);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (blocked) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo iniciar sesión");
      toast.success("Bienvenida al panel de UAY");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {notice && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-[13px] leading-relaxed text-amber-950">{notice}</div>
      )}
      <Field label="Correo">
        <TextInput
          type="email"
          autoComplete="username"
          required
          disabled={blocked}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com"
        />
      </Field>
      <Field label="Contraseña">
        <TextInput
          type="password"
          autoComplete="current-password"
          required
          disabled={blocked}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••"
        />
      </Field>
      {error && <p className="text-[13px] text-red-700">{error}</p>}
      <button type="submit" disabled={loading || blocked} className="btn btn-cta w-full justify-center disabled:opacity-60">
        {loading ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}

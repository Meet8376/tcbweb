"use client";

import { upload } from "@vercel/blob/client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Avatar from "../ui/Avatar";

export const inputCls =
  "w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-ink placeholder:text-subtle outline-none transition focus:border-accent/60 focus:bg-white/[0.05] focus:ring-2 focus:ring-accent/15";

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`block space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-subtle">{hint}</span>}
    </label>
  );
}

type Setter = (key: string, value: unknown) => void;

export function Text({
  form, set, name, label, hint, placeholder, wide, type = "text", required,
}: {
  form: Record<string, unknown>; set: Setter; name: string; label: string; hint?: string;
  placeholder?: string; wide?: boolean; type?: string; required?: boolean;
}) {
  return (
    <Field label={label + (required ? " *" : "")} hint={hint} wide={wide}>
      <input
        className={inputCls}
        type={type}
        value={(form[name] as string | number | undefined) ?? ""}
        placeholder={placeholder}
        onChange={(e) => set(name, e.target.value)}
      />
    </Field>
  );
}

export function TextArea({
  form, set, name, label, hint, placeholder,
}: { form: Record<string, unknown>; set: Setter; name: string; label: string; hint?: string; placeholder?: string }) {
  return (
    <Field label={label} hint={hint} wide>
      <textarea
        className={`${inputCls} min-h-[84px] resize-y`}
        value={(form[name] as string | undefined) ?? ""}
        placeholder={placeholder}
        onChange={(e) => set(name, e.target.value)}
      />
    </Field>
  );
}

export function Select({
  form, set, name, label, options, hint,
}: {
  form: Record<string, unknown>; set: Setter; name: string; label: string; hint?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <Field label={label} hint={hint}>
      <select className={inputCls} value={(form[name] as string | undefined) ?? options[0]?.value} onChange={(e) => set(name, e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface">
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** URL field + direct-to-Blob upload with a live preview. */
export function PhotoInput({
  form, set, name, label, folder, previewName,
}: { form: Record<string, unknown>; set: Setter; name: string; label: string; folder: string; previewName: string }) {
  const file = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const value = (form[name] as string | undefined) ?? "";

  async function onFile(f: File) {
    setError("");
    setProgress(0);
    try {
      const safe = f.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const blob = await upload(`photos/${folder}/${safe}`, f, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        onUploadProgress: (p) => setProgress(Math.round(p.percentage)),
      });
      set(name, blob.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <Field label={label} hint="Upload a JPG/PNG/WebP up to 8 MB, or paste an image link." wide>
      <div className="flex items-center gap-3">
        <Avatar key={value} name={previewName || "?"} src={value || undefined} className="h-16 w-16 shrink-0 text-[10px]" rounded="rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <input className={inputCls} value={value} placeholder="https://…" onChange={(e) => set(name, e.target.value)} />
          <div className="flex items-center gap-2">
            <button type="button" className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-ink transition hover:border-accent/50 hover:text-accent" onClick={() => file.current?.click()} disabled={progress !== null}>
              {progress !== null ? `Uploading… ${progress}%` : "Upload photo"}
            </button>
            {value && (
              <button type="button" className="text-xs text-subtle hover:text-ink" onClick={() => set(name, "")}>
                Remove
              </button>
            )}
            {error && <span className="text-xs text-danger">{error}</span>}
          </div>
        </div>
        <input
          ref={file}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </div>
    </Field>
  );
}

/** Slide-over editor panel. */
export function Drawer({
  open, title, onClose, children, footer,
}: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  const headingId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={headingId}>
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-white/10 bg-surface shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
              <h2 id={headingId} className="font-display text-lg font-semibold">{title}</h2>
              <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-subtle hover:bg-white/5 hover:text-ink" aria-label="Close">
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            <div className="flex items-center justify-end gap-2 border-t border-white/5 px-6 py-4">{footer}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Two-step delete so nothing goes on a single misclick. */
export function ConfirmDelete({ onConfirm, disabled }: { onConfirm: () => void; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={`rounded-lg px-2.5 py-1.5 text-xs transition ${armed ? "bg-danger/15 text-danger" : "text-subtle hover:bg-white/5 hover:text-ink"}`}
    >
      {armed ? "Confirm delete" : "Delete"}
    </button>
  );
}

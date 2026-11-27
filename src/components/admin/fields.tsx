"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, LoaderCircle, Plus, Trash, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/* ---------- Layout helpers ---------- */

export function Panel({ title, description, children, actions }: { title: string; description?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-line bg-white/2 p-5", className)}>{children}</div>;
}

export function Grid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  return (
    <div className={cn("grid gap-4", cols === 2 && "sm:grid-cols-2", cols === 3 && "sm:grid-cols-3")}>{children}</div>
  );
}

function Label({ htmlFor, label, hint }: { htmlFor?: string; label: string; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-medium text-fg/80">
      {label}
      {hint && <span className="font-normal text-muted">{hint}</span>}
    </label>
  );
}

/* ---------- Inputs ---------- */

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  type?: "text" | "url" | "email" | "month" | "date";
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} hint={hint} />
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="field [color-scheme:dark]"
      />
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  hint,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id} label={label} hint={hint} />
      <textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="field resize-y leading-relaxed"
      />
    </div>
  );
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id} label={label} />
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="field [color-scheme:dark]">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-white/2 px-4 py-3">
      <span>
        <span className="block text-sm text-fg/90">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-white/15")}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
            checked && "translate-x-5",
          )}
        />
      </button>
    </label>
  );
}

/** Chips input — press Enter or comma to add. */
export function TagInput({
  label,
  value,
  onChange,
  placeholder = "Type and press Enter",
  hint,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  hint?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");

  function commit(raw: string) {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()));
    if (parts.length) onChange([...value, ...parts]);
    setDraft("");
  }

  return (
    <div>
      <Label htmlFor={id} label={label} hint={hint} />
      <div className="field flex min-h-11 flex-wrap items-center gap-1.5 py-2">
        {value.map((tag, i) => (
          <span key={`${tag}-${i}`} className="inline-flex items-center gap-1 rounded-lg bg-accent/15 py-1 pr-1 pl-2.5 text-xs text-fg">
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="rounded p-0.5 text-muted hover:bg-white/10 hover:text-fg"
              aria-label={`Remove ${tag}`}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={value.length ? "" : placeholder}
          onChange={(e) => {
            if (e.target.value.endsWith(",")) commit(e.target.value);
            else setDraft(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit(draft);
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => draft && commit(draft)}
          className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/60"
        />
      </div>
    </div>
  );
}

/** Shrinks large photos in the browser before upload (faster + stays under limits). */
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.size < 600 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const max = 1920;
    const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" });
  } catch {
    return file;
  }
}

export function UploadField({
  label,
  value,
  onChange,
  accept = "image/png,image/jpeg,image/webp,image/gif,image/avif",
  uploads,
  hint,
  preview = "image",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  accept?: string;
  uploads: "blob" | "local" | "none";
  hint?: string;
  preview?: "image" | "none";
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", await compressImage(file));
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || `Upload failed (${res.status})`);
      onChange(data.url);
      toast.success("Uploaded — remember to save.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <Label htmlFor={id} label={label} hint={hint} />
      <div className="flex gap-2">
        {preview === "image" && (
          <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white/3">
            {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <Upload className="size-4 text-muted" />}
          </div>
        )}
        <input
          id={id}
          type="url"
          value={value}
          placeholder="https://… or upload"
          onChange={(e) => onChange(e.target.value)}
          className="field"
        />
        {uploads !== "none" && (
          <>
            <input
              ref={input}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-line px-3 text-sm text-fg/80 transition hover:border-white/20 hover:text-fg disabled:opacity-50"
            >
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
              <span className="hidden sm:inline">Upload</span>
            </button>
          </>
        )}
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="grid w-10 shrink-0 place-items-center rounded-xl border border-line text-muted transition hover:text-rose-400"
            aria-label="Clear"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Generic list editor ---------- */

export function ListEditor<T extends { id: string }>({
  items,
  onChange,
  create,
  itemTitle,
  itemSubtitle,
  renderItem,
  addLabel,
  empty,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  itemTitle: (item: T) => string;
  itemSubtitle?: (item: T) => string;
  renderItem: (item: T, patch: (p: Partial<T>) => void) => ReactNode;
  addLabel: string;
  empty?: string;
}) {
  const [open, setOpen] = useState<string | null>(null);

  const patch = (id: string) => (p: Partial<T>) => onChange(items.map((it) => (it.id === id ? { ...it, ...p } : it)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">{empty ?? "Nothing here yet."}</p>
      )}
      {items.map((item, i) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id} className={cn("rounded-2xl border bg-white/2 transition-colors", isOpen ? "border-accent/40" : "border-line")}>
            <div className="flex items-center gap-2 p-3 pl-4">
              <button type="button" onClick={() => setOpen(isOpen ? null : item.id)} className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-medium">{itemTitle(item) || <span className="text-muted italic">Untitled</span>}</p>
                {itemSubtitle && <p className="truncate text-xs text-muted">{itemSubtitle(item)}</p>}
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                  <ChevronUp className="size-4" />
                </IconBtn>
                <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                  <ChevronDown className="size-4" />
                </IconBtn>
                <IconBtn
                  label="Delete"
                  danger
                  onClick={() => {
                    if (confirm(`Delete "${itemTitle(item) || "this item"}"?`)) onChange(items.filter((it) => it.id !== item.id));
                  }}
                >
                  <Trash className="size-4" />
                </IconBtn>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : item.id)}
                  className="ml-1 rounded-lg border border-line px-3 py-1.5 text-xs text-fg/80 hover:border-white/20"
                >
                  {isOpen ? "Close" : "Edit"}
                </button>
              </div>
            </div>
            {isOpen && <div className="space-y-4 border-t border-line p-4">{renderItem(item, patch(item.id))}</div>}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => {
          const item = create();
          onChange([...items, item]);
          setOpen(item.id);
        }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-3 text-sm text-muted transition hover:border-accent/50 hover:text-fg"
      >
        <Plus className="size-4" /> {addLabel}
      </button>
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "grid size-8 place-items-center rounded-lg text-muted transition hover:bg-white/5 disabled:opacity-30",
        danger ? "hover:text-rose-400" : "hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

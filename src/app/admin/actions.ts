"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { createSession, destroySession, isAdmin, isAdminConfigured, verifyPassword } from "@/lib/auth";
import { CONTENT_TAG } from "@/lib/content";
import type { Content } from "@/lib/schema";
import { seedContent } from "@/lib/seed";
import { isRateLimited, writeContent } from "@/lib/store";

export type LoginState = { error?: string };
export type SaveResult = { ok: true; content: Content } | { ok: false; error: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAdminConfigured()) {
    return { error: "ADMIN_PASSWORD is not set on the server." };
  }
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (await isRateLimited(`login:${ip}`, 8, 15 * 60)) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }
  const password = String(formData.get("password") ?? "");
  if (!verifyPassword(password)) {
    // Slow down brute-force attempts.
    await new Promise((r) => setTimeout(r, 900));
    return { error: "Wrong password. Try again." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin");
}

function describeError(err: unknown) {
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    const where = issue?.path.join(" → ") || "content";
    return `Invalid ${where}: ${issue?.message ?? "check your data"}`;
  }
  return err instanceof Error ? err.message : "Something went wrong while saving.";
}

export async function saveContent(data: unknown): Promise<SaveResult> {
  if (!(await isAdmin())) return { ok: false, error: "Your session expired. Please log in again." };
  try {
    const content = await writeContent(data);
    updateTag(CONTENT_TAG);
    return { ok: true, content };
  } catch (err) {
    console.error("[admin] save failed:", err);
    return { ok: false, error: describeError(err) };
  }
}

export async function resetToDemo(): Promise<SaveResult> {
  if (!(await isAdmin())) return { ok: false, error: "Your session expired. Please log in again." };
  try {
    const content = await writeContent(seedContent);
    updateTag(CONTENT_TAG);
    return { ok: true, content };
  } catch (err) {
    return { ok: false, error: describeError(err) };
  }
}

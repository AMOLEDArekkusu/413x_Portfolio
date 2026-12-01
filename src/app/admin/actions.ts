"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { checkPassword, clientId, createSession, destroySession, isAdmin, isAuthConfigured } from "@/lib/auth";
import {
  CONTENT_TAG,
  allowLoginAttempt,
  getHistory,
  resetLoginAttempts,
  saveContent,
  type HistoryEntry,
} from "@/lib/store";

export type LoginState = { error: string | null };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAuthConfigured()) return { error: "ADMIN_PASSWORD is not set on the server." };

  const id = await clientId();
  try {
    if (!(await allowLoginAttempt(id))) {
      return { error: "Too many attempts. Try again in 15 minutes." };
    }
  } catch {
    // Store unavailable — don't lock the owner out because rate limiting failed.
  }

  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) return { error: "Wrong password." };

  await resetLoginAttempts(id).catch(() => {});
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin");
}

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

export async function save(content: unknown): Promise<SaveResult> {
  if (!(await isAdmin())) return { ok: false, error: "Your session expired — sign in again." };
  let savedAt: string;
  try {
    ({ savedAt } = await saveContent(content));
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Save failed." };
  }
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
  return { ok: true, savedAt };
}

export async function loadHistory(): Promise<HistoryEntry[]> {
  if (!(await isAdmin())) return [];
  return getHistory().catch(() => []);
}

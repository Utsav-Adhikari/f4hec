"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  checkAdminCredentials,
  createAdminSession,
  getAdminAccount,
  getAdminSession,
  hashAdminPassword,
  saveAdminAccount,
} from "../../lib/admin-auth";
import { writeCmsSection } from "../../lib/cms";
import { sanitizeNewsSection } from "../../lib/news-content";
import { validateQsoLogs } from "../../lib/qso-logs";
import fs from "node:fs/promises";
import path from "node:path";

type DashboardState =
  | {
      error?: string;
      message?: string;
    }
  | undefined;

function getJson(formData: FormData, name: string) {
  const raw = formData.get(`${name}Json`) ?? formData.get(name);
  if (typeof raw !== "string") throw new Error("Missing JSON content.");
  return JSON.parse(raw);
}

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/login?next=/dashboard");
  return session;
}

export async function saveAdminProfile(
  _state: DashboardState,
  formData: FormData,
): Promise<DashboardState> {
  const session = await requireAdmin();
  const emailValue = formData.get("email");
  const nameValue = formData.get("name");
  const currentPasswordValue = formData.get("currentPassword");
  const newPasswordValue = formData.get("newPassword");
  const confirmationValue = formData.get("confirmPassword");
  const avatarValue = formData.get("avatar");
  const email = typeof emailValue === "string" ? emailValue.trim() : "";
  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  const currentPassword =
    typeof currentPasswordValue === "string" ? currentPasswordValue : "";
  const newPassword =
    typeof newPasswordValue === "string" ? newPasswordValue : "";
  const confirmation =
    typeof confirmationValue === "string" ? confirmationValue : "";
  const avatar = typeof avatarValue === "string" ? avatarValue : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: "Enter a valid email address." };
  }
  if (!name || name.length > 80) {
    return { error: "Enter a name of 1 to 80 characters." };
  }
  if (
    avatar &&
    (!/^\/images\/profile\/[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(avatar) ||
      avatar.includes(".."))
  ) {
    return { error: "Choose a valid profile image." };
  }
  if (!currentPassword) {
    return { error: "Enter your current password to save profile changes." };
  }
  if (newPassword && newPassword.length < 8) {
    return { error: "Your new password must be at least 8 characters long." };
  }
  if (newPassword.length > 1024) {
    return { error: "Your new password must be 1024 characters or fewer." };
  }
  if ((newPassword || confirmation) && newPassword !== confirmation) {
    return { error: "The new password and confirmation do not match." };
  }

  const account = await getAdminAccount();
  if (
    session.email !== account.email.trim().toLowerCase() ||
    !(await checkAdminCredentials(account.email, currentPassword))
  ) {
    return { error: "Your current password is incorrect." };
  }

  try {
    const updatedAccount = { ...account };
    delete updatedAccount.password;
    await saveAdminAccount({
      ...updatedAccount,
      ...hashAdminPassword(newPassword || currentPassword),
      email,
      name,
      avatar,
      sessionVersion: randomUUID(),
    });
  } catch (error) {
    console.error("Dashboard administrator profile could not be saved.", error);
    return { error: "Your profile changes could not be saved. Please try again." };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, await createAdminSession(email), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/manage-dxnations");
  revalidatePath("/dashboard/manage-qso-logs");
  return { message: "Profile settings saved." };
}

export async function uploadAdminProfileImage(
  formData: FormData,
): Promise<{ error?: string; path?: string }> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Select a profile image to upload." };
  }

  const extensions: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
  };
  const extension = extensions[file.type];
  if (!extension) {
    return { error: "Use a JPG, PNG, WebP, or GIF image." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "The profile image must be 5 MB or smaller." };
  }

  const fileName = `admin-${Date.now()}-${randomUUID()}${extension}`;
  const directory = path.join(process.cwd(), "public", "images", "profile");
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(
    path.join(directory, fileName),
    Buffer.from(await file.arrayBuffer()),
  );
  revalidatePath("/dashboard");
  return { path: `/images/profile/${fileName}` };
}

export async function saveHome(
  _state: DashboardState,
  formData: FormData,
): Promise<DashboardState> {
  await requireAdmin();
  try {
    await writeCmsSection("home", getJson(formData, "home"));
    revalidatePath("/");
    return { message: "Home content saved." };
  } catch {
    return { error: "Home content must be valid JSON." };
  }
}

export async function saveProfile(
  _state: DashboardState,
  formData: FormData,
): Promise<DashboardState> {
  await requireAdmin();
  try {
    await writeCmsSection("profile", getJson(formData, "profile"));
    revalidatePath("/profile");
    return { message: "Profile content saved." };
  } catch {
    return { error: "Profile content must be valid JSON." };
  }
}

export async function saveNews(
  _state: DashboardState,
  formData: FormData,
): Promise<DashboardState> {
  await requireAdmin();
  try {
    const news = sanitizeNewsSection(getJson(formData, "news"));
    await writeCmsSection("news", news);
    const posts =
      news && typeof news === "object" && !Array.isArray(news)
        ? (news as { posts?: Record<string, unknown> }).posts
        : undefined;
    if (posts) {
      for (const slug of Object.keys(posts)) {
        revalidatePath(`/news/${slug}`);
      }
    }
    revalidatePath("/news");
    revalidatePath("/news/[slug]", "page");
    revalidatePath("/", "layout");
    return { message: "News content saved." };
  } catch {
    return { error: "News content must be valid JSON." };
  }
}

export async function uploadNewsImage(
  formData: FormData,
): Promise<{ error?: string; path?: string }> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Select an image file to upload." };
  }

  const allowedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ]);
  if (!allowedTypes.has(file.type)) {
    return { error: "Use a JPG, PNG, WebP, or GIF image." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "The image must be 5 MB or smaller." };
  }

  const extension = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
  }[file.type];
  const baseName = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "news-image";
  const fileName = `${baseName}-${Date.now()}${extension}`;
  const directory = path.join(process.cwd(), "public", "images", "news");
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, fileName), Buffer.from(await file.arrayBuffer()));

  revalidatePath("/news");
  revalidatePath("/", "layout");
  return { path: `/images/news/${fileName}` };
}

export async function uploadActivationImage(
  formData: FormData,
): Promise<{ error?: string; path?: string }> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Select an activation image file to upload." };
  }

  const allowedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ]);
  if (!allowedTypes.has(file.type)) {
    return { error: "Use a JPG, PNG, WebP, or GIF image." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "The activation image must be 5 MB or smaller." };
  }

  const extension = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
  }[file.type];
  const baseName = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "activation-image";
  const fileName = `${baseName}-${Date.now()}${extension}`;
  const directory = path.join(process.cwd(), "public", "images", "activations");
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, fileName), Buffer.from(await file.arrayBuffer()));

  revalidatePath("/activations");
  revalidatePath("/activations/[slug]", "page");
  revalidatePath("/", "layout");
  return { path: `/images/activations/${fileName}` };
}

export async function uploadQslImage(
  formData: FormData,
): Promise<{ error?: string; path?: string }> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Select a QSL image file to upload." };
  }

  const allowedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ]);
  if (!allowedTypes.has(file.type)) {
    return { error: "Use a JPG, PNG, WebP, or GIF image." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "The image must be 5 MB or smaller." };
  }

  const extension = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
  }[file.type];
  const baseName = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "qsl-image";
  const fileName = `${baseName}-${Date.now()}${extension}`;
  const directory = path.join(process.cwd(), "public", "images", "qsl");
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, fileName), Buffer.from(await file.arrayBuffer()));

  revalidatePath("/qsl-gallery");
  return { path: `/images/qsl/${fileName}` };
}

export async function saveActivations(
  _state: DashboardState,
  formData: FormData,
): Promise<DashboardState> {
  await requireAdmin();
  try {
    await writeCmsSection("activations", getJson(formData, "activations"));
    revalidatePath("/activations");
    revalidatePath("/activations/[slug]", "page");
    revalidatePath("/", "layout");
    return { message: "DX activation content saved." };
  } catch {
    return { error: "DX activation content must be valid JSON." };
  }
}

export async function saveQsl(
  _state: DashboardState,
  formData: FormData,
): Promise<DashboardState> {
  await requireAdmin();
  try {
    await writeCmsSection("qsl", getJson(formData, "qsl"));
    revalidatePath("/qsl-gallery");
    return { message: "QSL content saved." };
  } catch {
    return { error: "QSL content must be valid JSON." };
  }
}

export async function saveQsoLogs(
  _state: DashboardState,
  formData: FormData,
): Promise<DashboardState> {
  await requireAdmin();
  const raw = formData.get("qsoLogsJson");
  if (typeof raw !== "string") {
    return { error: "QSO log data is missing." };
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { error: "QSO log data is not valid JSON." };
  }

  const result = validateQsoLogs(value);
  if (!result.ok) {
    return { error: result.error };
  }

  await writeCmsSection("qsoLogs", { records: result.records });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/manage-qso-logs");
  return { message: `${result.records.length.toLocaleString()} QSO log(s) saved.` };
}

export async function dashboardSignOut() {
  await requireAdmin();
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  redirect("/login?signOut=1");
}

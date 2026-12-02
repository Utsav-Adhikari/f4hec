import "server-only";

import {
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import credentials from "../credentials.json";

export const ADMIN_COOKIE = "f4hec_admin_session";

export type AdminAccount = {
  email: string;
  password?: string;
  passwordHash?: string;
  passwordSalt?: string;
  name: string;
  avatar: string;
  sessionVersion: string;
};

export type AdminProfile = Pick<AdminAccount, "email" | "name" | "avatar">;

function secret() {
  return process.env.ADMIN_SESSION_SECRET || "f4hec-local-admin-session-v1";
}

function normalizeAccount(value: unknown): AdminAccount {
  if (
    value === null ||
    typeof value !== "object" ||
    !("email" in value) ||
    typeof value.email !== "string" ||
    !(
      ("password" in value && typeof value.password === "string") ||
      ("passwordHash" in value &&
        typeof value.passwordHash === "string" &&
        "passwordSalt" in value &&
        typeof value.passwordSalt === "string")
    )
  ) {
    throw new Error("The dashboard administrator credentials are invalid.");
  }

  const passwordHash =
    "passwordHash" in value && typeof value.passwordHash === "string"
      ? value.passwordHash
      : undefined;
  const passwordSalt =
    "passwordSalt" in value && typeof value.passwordSalt === "string"
      ? value.passwordSalt
      : undefined;
  if (
    (passwordHash || passwordSalt) &&
    (!passwordHash ||
      !passwordSalt ||
      !/^[a-f0-9]{128}$/i.test(passwordHash) ||
      !/^[a-f0-9]{32}$/i.test(passwordSalt))
  ) {
    throw new Error("The dashboard administrator password hash is invalid.");
  }

  return {
    email: value.email,
    ...("password" in value && typeof value.password === "string"
      ? { password: value.password }
      : {}),
    ...(passwordHash && passwordSalt ? { passwordHash, passwordSalt } : {}),
    name:
      "name" in value && typeof value.name === "string" && value.name.trim()
        ? value.name
        : "Fred",
    avatar: "avatar" in value && typeof value.avatar === "string" ? value.avatar : "",
    sessionVersion:
      "sessionVersion" in value && typeof value.sessionVersion === "string"
        ? value.sessionVersion
        : "initial",
  };
}

function isFileNotFound(error: unknown): boolean {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "ENOENT"
  );
}

export async function getAdminAccount(): Promise<AdminAccount> {
  const filePath = path.join(process.cwd(), "credentials.json");
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return normalizeAccount(JSON.parse(raw));
  } catch (error) {
    if (isFileNotFound(error)) return normalizeAccount(credentials);
    throw error;
  }
}

export async function getAdminProfile(): Promise<AdminProfile> {
  const { email, name, avatar } = await getAdminAccount();
  return { email, name, avatar };
}

export async function saveAdminAccount(account: AdminAccount): Promise<void> {
  const filePath = path.join(process.cwd(), "credentials.json");
  const temporaryPath = path.join(
    path.dirname(filePath),
    `.credentials-${randomUUID()}.tmp`,
  );

  await fs.writeFile(
    temporaryPath,
    `${JSON.stringify(account, null, 2)}\n`,
    { encoding: "utf8", mode: 0o600 },
  );
  try {
    await fs.rename(temporaryPath, filePath);
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

export function hashAdminPassword(
  password: string,
): Pick<AdminAccount, "passwordHash" | "passwordSalt"> {
  const passwordSalt = randomBytes(16).toString("hex");
  return {
    passwordHash: scryptSync(password, passwordSalt, 64).toString("hex"),
    passwordSalt,
  };
}

export async function checkAdminCredentials(email: string, password: string) {
  if (password.length > 1024) return false;
  const account = await getAdminAccount();
  const emailMatches =
    email.trim().toLowerCase() === account.email.trim().toLowerCase();
  let passwordMatches = false;
  if (account.passwordHash && account.passwordSalt) {
    const expectedPasswordBuffer = Buffer.from(account.passwordHash, "hex");
    const passwordBuffer = scryptSync(password, account.passwordSalt, 64);
    passwordMatches =
      expectedPasswordBuffer.length === passwordBuffer.length &&
      timingSafeEqual(passwordBuffer, expectedPasswordBuffer);
  } else if (typeof account.password === "string") {
    const passwordBuffer = Buffer.from(password);
    const expectedPasswordBuffer = Buffer.from(account.password);
    passwordMatches =
      passwordBuffer.length === expectedPasswordBuffer.length &&
      timingSafeEqual(passwordBuffer, expectedPasswordBuffer);
  }
  return emailMatches && passwordMatches;
}

export async function createAdminSession(email: string) {
  const account = await getAdminAccount();
  const payload = Buffer.from(
    JSON.stringify({
      email: email.trim().toLowerCase(),
      sessionVersion: account.sessionVersion,
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!session) return null;

  const [payload, signature] = session.split(".");
  if (!payload || !signature) return null;

  const expected = createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");

  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  const account = await getAdminAccount();
  try {
    const decoded = Buffer.from(payload, "base64url").toString("utf8");
    let email = decoded;
    let sessionVersion = "initial";
    try {
      const sessionPayload: unknown = JSON.parse(decoded);
      if (
        sessionPayload !== null &&
        typeof sessionPayload === "object" &&
        "email" in sessionPayload &&
        typeof sessionPayload.email === "string" &&
        "sessionVersion" in sessionPayload &&
        typeof sessionPayload.sessionVersion === "string"
      ) {
        email = sessionPayload.email;
        sessionVersion = sessionPayload.sessionVersion;
      }
    } catch {
      // Older sessions contain only the administrator email.
    }

    return email === account.email.trim().toLowerCase() &&
      sessionVersion === account.sessionVersion
      ? { email }
      : null;
  } catch {
    return null;
  }
}

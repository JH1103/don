import { promises as fs } from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const PASSWORD_FILE = path.join(DATA_DIR, "admin.json");

type AdminConfig = {
  password?: string;
};

async function readConfig(): Promise<AdminConfig> {
  try {
    const raw = await fs.readFile(PASSWORD_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object") {
      return parsed as AdminConfig;
    }
    return {};
  } catch {
    return {};
  }
}

export async function getStoredAdminPassword(): Promise<string | null> {
  const cfg = await readConfig();
  const pw = cfg.password;
  if (typeof pw === "string" && pw.length > 0) return pw;
  return null;
}

export async function setStoredAdminPassword(password: string): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const cfg = await readConfig();
  cfg.password = password;
  await fs.writeFile(PASSWORD_FILE, JSON.stringify(cfg, null, 2), "utf-8");
}

import fs from "fs/promises";
import os from "os";
import path from "path";

export type StoreResult = {
  success: true;
  ephemeral?: true;
  note?: string;
};

const root = process.cwd();

export function storePath(filename: string) {
  return path.join(root, filename);
}

export async function readJson<T>(filename: string, fallback: T): Promise<T> {
  const file = storePath(filename);
  const tmp = path.join(os.tmpdir(), filename);

  try {
    return JSON.parse(await fs.readFile(file, "utf-8")) as T;
  } catch {
    try {
      return JSON.parse(await fs.readFile(tmp, "utf-8")) as T;
    } catch {
      await writeJson(filename, fallback).catch(() => undefined);
      return fallback;
    }
  }
}

export async function writeJson(filename: string, value: unknown): Promise<StoreResult> {
  const file = storePath(filename);
  const payload = JSON.stringify(value, null, 2);

  try {
    await fs.writeFile(file, payload);
    return { success: true };
  } catch (error: any) {
    if (error?.code === "EROFS" || /read-only/i.test(String(error))) {
      const tmp = path.join(os.tmpdir(), filename);
      await fs.writeFile(tmp, payload);
      return { success: true, ephemeral: true, note: `Saved to tmp (${tmp})` };
    }
    throw error;
  }
}

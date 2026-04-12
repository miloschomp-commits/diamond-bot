import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "verify.json");

interface VerifyStore {
  messageId: string | null;
}

function load(): VerifyStore {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) return { messageId: null };
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf-8")) as VerifyStore;
  } catch {
    return { messageId: null };
  }
}

function save(store: VerifyStore): void {
  fs.writeFileSync(FILE, JSON.stringify(store, null, 2));
}

export function getVerifyMessageId(): string | null {
  return load().messageId;
}

export function setVerifyMessageId(messageId: string): void {
  save({ messageId });
}

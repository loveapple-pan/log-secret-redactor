// Mask API keys, emails, then card numbers, in that exact order.
// latin1 keeps every non-sensitive byte unchanged.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const KEY = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function scrub(text: string): string {
  if (text.includes("_")) text = text.replace(KEY, "[KEY]");
  if (text.includes("@")) text = text.replace(EMAIL, "[EMAIL]");
  if (/\d/.test(text)) text = text.replace(CARD, "[CARD]");
  return text;
}

let inputs: string[] = [];
try {
  inputs = readdirSync("/input").filter((name) => name.endsWith(".in"));
} catch {
  inputs = [];
}

if (inputs.length > 0) {
  mkdirSync("/output", { recursive: true });
  for (const name of inputs) {
    const text = readFileSync(`/input/${name}`, "latin1");
    writeFileSync(`/output/${name.slice(0, -3)}.out`, scrub(text), "latin1");
  }
} else {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  process.stdout.write(Buffer.from(scrub(Buffer.concat(chunks).toString("latin1")), "latin1"));
}

import { createCipheriv, createHash, randomBytes, scryptSync } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const password = process.env.LICENSE_BACKUP_PASSWORD;
const output = process.env.LICENSE_KEY_PATH;
if (!password || !output) throw new Error("LICENSE_BACKUP_PASSWORD and LICENSE_KEY_PATH are required");
const ownerKey = randomBytes(16).toString("hex");
const salt = randomBytes(16);
const iv = randomBytes(12);
const encryptionKey = scryptSync(password, salt, 32);
const cipher = createCipheriv("aes-256-gcm", encryptionKey, iv);
const encrypted = Buffer.concat([cipher.update(ownerKey, "utf8"), cipher.final()]);
const payload = {
  algorithm: "aes-256-gcm+scrypt",
  createdAt: new Date().toISOString(),
  salt: salt.toString("base64"),
  iv: iv.toString("base64"),
  tag: cipher.getAuthTag().toString("base64"),
  encryptedOwnerKey: encrypted.toString("base64"),
  ownerKeySha256: createHash("sha256").update(ownerKey).digest("hex"),
};
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(payload, null, 2), { mode: 0o600 });
console.log(`LICENSE_HASH=${payload.ownerKeySha256}`);
console.log(`Encrypted owner key saved to ${output}`);

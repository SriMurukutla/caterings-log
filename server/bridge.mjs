import express from "express";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { createHash, randomUUID, randomBytes, scryptSync, createCipheriv, createDecipheriv } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const app = express();
const port = Number(process.env.CATERINGS_BRIDGE_PORT || 8787);
const dataDir = process.env.CATERINGS_DATA_DIR || path.resolve("bridge-data");
const dataFile = path.join(dataDir, "orders.json");
const seenFile = path.join(dataDir, "seen.json");
const connectionsFile = path.join(dataDir, "connections.enc.json");
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  const allowed = process.env.CATERINGS_ALLOWED_ORIGIN || "*";
  res.setHeader("Access-Control-Allow-Origin", allowed);
  res.setHeader("Access-Control-Allow-Headers", "content-type,x-caterings-key");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

await mkdir(dataDir, { recursive: true });
const load = async (file, fallback) => { try { return JSON.parse(await readFile(file, "utf8")); } catch { return fallback; } };
let orders = await load(dataFile, []);
let seen = new Set(await load(seenFile, []));
let whatsapp = {};
const encryptionKey = () => scryptSync(process.env.CATERINGS_BRIDGE_KEY || "", "caterings-log-whatsapp", 32);
const encryptConnection = (value) => { const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",encryptionKey(),iv),encrypted=Buffer.concat([cipher.update(JSON.stringify(value),"utf8"),cipher.final()]);return {iv:iv.toString("base64"),tag:cipher.getAuthTag().toString("base64"),data:encrypted.toString("base64")}; };
const decryptConnection = (value) => { const decipher=createDecipheriv("aes-256-gcm",encryptionKey(),Buffer.from(value.iv,"base64"));decipher.setAuthTag(Buffer.from(value.tag,"base64"));return JSON.parse(Buffer.concat([decipher.update(Buffer.from(value.data,"base64")),decipher.final()]).toString("utf8")); };
try { if(process.env.CATERINGS_BRIDGE_KEY) whatsapp=decryptConnection(await load(connectionsFile,{})); } catch { whatsapp={}; }
const persist = async () => Promise.all([
  writeFile(dataFile, JSON.stringify(orders, null, 2)),
  writeFile(seenFile, JSON.stringify([...seen], null, 2)),
]);
const field = (text, name) => text.match(new RegExp(`(?:^|\\n)${name}\\s*:\\s*(.+)`, "i"))?.[1]?.trim() || "";
function extractOrder(text, source = "message", sourceId = "") {
  const itemText = field(text, "Items");
  const items = itemText.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean).map((part) => {
    const m = part.match(/^(\d+(?:\.\d+)?)\s+(?:(8\s*oz|16\s*oz|32\s*oz|gallons?|gal|cups?|shallow\s+half\s+tray|shallow\s+full\s+tray|half\s+tray|full\s+tray|pieces?|pcs?)\s+)?(.+)$/i);
    return [Number(m?.[1] || 1), (m?.[2] || "pieces").toLowerCase().replace(/\s+/g," "), m?.[3] || part, "Unassigned"];
  });
  const customer = field(text, "Customer") || field(text, "Customer name");
  const date = field(text, "Date");
  if (!customer || !date || !items.length) return null;
  const equipment = field(text, "Equipment").split(/[,;]/).map((entry) => entry.trim()).filter(Boolean).map((entry) => { const match = entry.match(/^(\d+)\s*[x×]?\s*(.+)$/i); return { name: match?.[2] || entry, qty: Number(match?.[1] || 1) }; });
  return {
    id: randomUUID(), source, sourceId, customer,
    phone: field(text, "Phone") || field(text, "Contact"), date,
    time: field(text, "Time") || "Time pending",
    meal: field(text, "Meal") || field(text, "Kind") || "Other",
    service: /delivery/i.test(field(text, "Service")) ? "delivery" : "pickup",
    address: field(text, "Address") || field(text, "Location"),
    payment: /paid/i.test(field(text, "Payment")) && !/unpaid/i.test(field(text, "Payment")) ? "paid" : "unpaid",
    status: "Confirmed", note: field(text, "Notes") || field(text, "Description"), items, equipment,
  };
}
async function ingest(text, source, sourceId) {
  const fingerprint = createHash("sha256").update(`${source}:${sourceId || text}`).digest("hex");
  if (seen.has(fingerprint)) return { duplicate: true };
  const order = extractOrder(text, source, sourceId);
  if (!order) return { accepted: false, reason: "Message needs Customer, Date and Items." };
  seen.add(fingerprint); orders.push(order); await persist();
  return { accepted: true, order };
}

app.use((req, res, next) => {
  const key = process.env.CATERINGS_BRIDGE_KEY;
  if (key && req.path.startsWith("/api/") && req.get("x-caterings-key") !== key) return res.status(401).json({ error: "Unauthorized" });
  next();
});
app.get("/health", (_req, res) => res.json({ ok: true, service: "Caterings Order Bridge", orders: orders.length }));
app.get("/api/orders", (_req, res) => res.json({ orders }));
app.post("/api/messages", async (req, res) => res.json(await ingest(String(req.body.text || ""), req.body.source || "direct", req.body.id || "")));
app.get("/api/connections/whatsapp", (_req,res)=>res.json({configured:Boolean(whatsapp.phoneId&&whatsapp.accessToken),businessId:whatsapp.businessId||"",phoneId:whatsapp.phoneId||"",verifiedName:whatsapp.verifiedName||"",displayPhone:whatsapp.displayPhone||""}));
app.post("/api/connections/whatsapp", async (req,res)=>{if(!process.env.CATERINGS_BRIDGE_KEY)return res.status(400).json({error:"Set CATERINGS_BRIDGE_KEY before saving WhatsApp credentials."});const {businessId,phoneId,accessToken,verifyToken}=req.body||{};if(!businessId||!phoneId||!accessToken||!verifyToken)return res.status(400).json({error:"Business ID, phone ID, access token and verification token are required."});try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000),url=`https://graph.facebook.com/v27.0/${encodeURIComponent(businessId)}/phone_numbers?fields=id,display_phone_number,verified_name`;const response=await fetch(url,{headers:{authorization:`Bearer ${accessToken}`},signal:controller.signal});clearTimeout(timer);const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body?.error?.message||`Meta returned ${response.status}`);const matched=(body.data||[]).find((number)=>String(number.id)===String(phoneId));if(!matched)throw new Error("Phone number ID is not registered under this WhatsApp Business account.");whatsapp={businessId:String(businessId),phoneId:String(phoneId),accessToken:String(accessToken),verifyToken:String(verifyToken),verifiedName:matched.verified_name||"",displayPhone:matched.display_phone_number||""};await writeFile(connectionsFile,JSON.stringify(encryptConnection(whatsapp),null,2),{mode:0o600});res.json({ok:true,configured:true,verifiedName:whatsapp.verifiedName,displayPhone:whatsapp.displayPhone});}catch(error){res.status(400).json({error:`Meta verification failed: ${error.message}`});}});

// Official WhatsApp Business Cloud API webhook.
app.get("/webhooks/whatsapp", (req, res) => req.query["hub.verify_token"] === (whatsapp.verifyToken || process.env.WHATSAPP_VERIFY_TOKEN) ? res.send(req.query["hub.challenge"]) : res.sendStatus(403));
app.post("/webhooks/whatsapp", async (req, res) => {
  const messages = req.body?.entry?.flatMap((e) => e.changes || []).flatMap((c) => c.value?.messages || []) || [];
  for (const msg of messages) if (msg.type === "text") await ingest(msg.text.body, "whatsapp", msg.id);
  res.sendStatus(200);
});

let telegramOffset = 0;
async function pollTelegram() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates?timeout=25&offset=${telegramOffset}`);
    const body = await response.json();
    for (const update of body.result || []) {
      telegramOffset = Math.max(telegramOffset, update.update_id + 1);
      const message = update.message || update.channel_post;
      if (message?.text) await ingest(message.text, "telegram", String(message.message_id));
    }
  } catch (error) { console.error("Telegram poll:", error.message); }
}

async function pollEmail() {
  if (!process.env.IMAP_HOST || !process.env.IMAP_USER || !process.env.IMAP_PASSWORD) return;
  const client = new ImapFlow({ host: process.env.IMAP_HOST, port: Number(process.env.IMAP_PORT || 993), secure: true, auth: { user: process.env.IMAP_USER, pass: process.env.IMAP_PASSWORD }, logger: false });
  try {
    await client.connect(); const lock = await client.getMailboxLock("INBOX");
    try {
      for await (const msg of client.fetch({ seen: false }, { uid: true, source: true })) {
        const parsed = await simpleParser(msg.source);
        await ingest(parsed.text || "", "email", parsed.messageId || String(msg.uid));
        await client.messageFlagsAdd(msg.uid, ["\\Seen"], { uid: true });
      }
    } finally { lock.release(); }
  } catch (error) { console.error("Email poll:", error.message); }
  finally { try { await client.logout(); } catch {} }
}

setInterval(pollTelegram, 3000); setInterval(pollEmail, 60000);
pollTelegram(); pollEmail();
app.listen(port, () => console.log(`Caterings Order Bridge listening on ${port}`));

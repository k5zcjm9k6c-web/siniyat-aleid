import { getStore } from "@netlify/blobs";
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

// SHA-256 of the 192-bit random admin token. The token itself is never stored.
const ADMIN_HASH = "3ba0cfd8cbe5058edb62b4d15393fc980714db9fce1c3ee29e2224bfd2ca26b3";
const DEFAULT_DAY = "2027-03-09"; // 1 Shawwal 1448, Umm al-Qura calendar
const HOURS = [7, 13, 16, 20];
const GIFTS = ["envelope", "maamoul", "candy", "coffee", "jasmine", "bakhoor", "dates", "rose", "oud", "cake", "balloon"];
const okGift = (g) => GIFTS.includes(g) || /^box-[0-5]-[0-4]-[0-4]$/.test(g);
const MAX_GIFTS = 300;
const MAX_PHOTO = 600e3;
const ABC = "abcdefghjkmnpqrstuvwxyz23456789";

const store = (name) => getStore({ name, consistency: "strong" });
const sha = (s) => createHash("sha256").update(s).digest();
const same = (a, hex) => { const b = Buffer.from(hex, "hex"); return a.length === b.length && timingSafeEqual(a, b); };
const id = (n) => Array.from({ length: n }, () => ABC[randomInt(ABC.length)]).join("");
const b64 = (s) => Buffer.from(s, "utf8").toString("base64url");
const un64 = (s) => Buffer.from(s, "base64url").toString("utf8");

class Fail extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const reply = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "same-origin", "strict-transport-security": "max-age=31536000", ...extra },
});

// ---- Encryption: AES-256-GCM, one derived key per tray ----
let master;
async function masterKey() {
  if (master) return master;
  const s = store("vault");
  let k = await s.get("master");
  if (!k) {
    await s.set("master", randomBytes(32).toString("base64"), { onlyIfNew: true });
    k = await s.get("master");
  }
  if (!k) throw new Error("no key");
  return (master = Buffer.from(k, "base64"));
}
const trayKey = async (slug) => Buffer.from(hkdfSync("sha256", await masterKey(), slug, "tray-message-v1", 32));
async function seal(slug, gid, text) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", await trayKey(slug), iv);
  c.setAAD(Buffer.from(`${slug}/${gid}`));
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}
async function unseal(slug, gid, packed, raw = false) {
  const b = Buffer.from(packed, "base64");
  const d = createDecipheriv("aes-256-gcm", await trayKey(slug), b.subarray(0, 12));
  d.setAAD(Buffer.from(`${slug}/${gid}`));
  d.setAuthTag(b.subarray(12, 28));
  const out = Buffer.concat([d.update(b.subarray(28)), d.final()]);
  return raw ? out : out.toString("utf8");
}

// ---- Input ----
function clean(v, max, what, multiline = false) {
  if (typeof v !== "string") throw new Fail(400, `اكتب ${what}`);
  let s = v.normalize("NFC").replace(multiline ? /[^\P{C}\n\u200c\u200d]/gu : /[^\P{C}\u200c\u200d]/gu, "").trim();
  s = multiline ? s.replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  if (!s) throw new Fail(400, `اكتب ${what}`);
  if ([...s].length > max) throw new Fail(400, `${what} أطول من ${max} حرف`);
  return s;
}
// Accepts JPEG only and drops every metadata block (location, camera, comments).
function cleanPhoto(b64text) {
  const bad = new Fail(400, "الصورة غير صالحة، جرّب صورة ثانية");
  if (typeof b64text !== "string") throw bad;
  const b = Buffer.from(b64text, "base64");
  if (b.length > MAX_PHOTO) throw new Fail(413, "الصورة كبيرة");
  if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) throw bad;
  const parts = [b.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) throw bad;
    const mark = b[i + 1], end = i + 2 + b.readUInt16BE(i + 2);
    if (mark === 0xda) {
      const eoi = b.lastIndexOf(Buffer.from([0xff, 0xd9]));
      if (eoi < i) throw bad;
      parts.push(b.subarray(i, eoi + 2));
      return Buffer.concat(parts);
    }
    if (end > b.length) throw bad;
    if (!((mark >= 0xe1 && mark <= 0xef) || mark === 0xfe)) parts.push(b.subarray(i, end));
    i = end;
  }
  throw bad;
}
async function readBody(req, max = 4000) {
  if (!(req.headers.get("content-type") || "").startsWith("application/json")) throw new Fail(415, "طلب غير صالح");
  const raw = await req.text();
  if (raw.length > max) throw new Fail(413, "الرسالة طويلة");
  try { const j = JSON.parse(raw); if (j && typeof j === "object") return j; } catch {}
  throw new Fail(400, "طلب غير صالح");
}
function sameOrigin(req) {
  const o = req.headers.get("origin");
  let ok = false;
  try { ok = new URL(o).host === new URL(req.url).host; } catch {}
  if (!ok) throw new Fail(403, "الطلب لازم يكون من الموقع نفسه");
}
// Hourly cap per visitor. The address is HMAC-ed and never stored.
async function limit(context, kind, max) {
  const hour = Math.floor(Date.now() / 3600e3);
  const who = createHmac("sha256", await masterKey()).update(`${hour}|${context.ip || "?"}`).digest("hex").slice(0, 24);
  const s = store("limits");
  const prefix = `${hour}/${kind}/${who}/`;
  const { blobs } = await s.list({ prefix });
  if (blobs.length >= max) throw new Fail(429, "محاولات كثيرة، جرّب بعد ساعة");
  await s.set(prefix + id(8), "1");
  if (randomInt(25) === 0) context.waitUntil?.((async () => {
    const old = (await s.list()).blobs.filter((b) => +b.key.split("/")[0] < hour - 1).slice(0, 200);
    await Promise.all(old.map((b) => s.delete(b.key)));
  })());
}

// ---- Data ----
async function eidDay() { return (await store("config").get("eid-day")) || DEFAULT_DAY; }
const at = (day, hour) => Date.parse(`${day}T${String(hour).padStart(2, "0")}:00:00+03:00`);
async function getTray(slug) {
  if (!/^[a-z2-9]{10}$/.test(slug || "")) throw new Fail(404, "ما لقينا هالصينية");
  const t = await store("trays").get(slug, { type: "json" });
  if (!t) throw new Fail(404, "ما لقينا هالصينية");
  return t;
}
const isOwner = (req, tray) => { const k = req.headers.get("x-owner-key"); return !!k && k.length < 100 && same(sha(k), tray.owner); };
const needOwner = (req, tray) => { if (!isOwner(req, tray)) throw new Fail(403, "هذا لصاحب الصينية بس"); };
const needAdmin = async (req, context) => {
  const k = req.headers.get("x-admin-key") || "";
  if (k.length > 100 || !same(sha(k), ADMIN_HASH)) { await limit(context, "admin", 20); throw new Fail(403, "الرابط غير صحيح"); }
};
// Key: slug/time-id-gift-name, so one list call returns the whole tray without touching any message.
async function gifts(slug) {
  const { blobs } = await store("gifts").list({ prefix: `${slug}/` });
  return blobs.map(({ key }) => {
    const [, time, gid, tag, from] = key.match(/^[^/]+\/([^.]+)\.([^.]+)\.([^.]+)\.(.+)$/);
    const [gift, photo] = tag.split("~");
    return { key, id: gid, gift, photo: photo === "p", from: un64(from), time: parseInt(time, 36) };
  }).sort((a, b) => a.time - b.time);
}
async function removeTray(slug) {
  const s = store("gifts");
  await store("trays").delete(slug);
  await Promise.all((await gifts(slug)).map((g) => s.delete(g.key)));
  const p = store("photos");
  await Promise.all((await p.list({ prefix: `${slug}/` })).blobs.map((b) => p.delete(b.key)));
  const r = store("reports");
  await Promise.all((await r.list({ prefix: `${slug}/` })).blobs.map((b) => r.delete(b.key)));
}

async function route(req, context) {
  const path = new URL(req.url).pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const m = req.method;
  const [a, slug, c, gid] = path;
  if (m !== "GET") sameOrigin(req);

  if (a === "config" && m === "GET") { const day = await eidDay(); return { now: Date.now(), day, eid: at(day, 0) }; }

  if (a === "trays" && !slug && m === "POST") {
    const body = await readBody(req);
    if (body.website) throw new Fail(400, "طلب غير صالح");
    const name = clean(body.name, 24, "اسمك");
    const hour = HOURS.includes(body.hour) ? body.hour : 7;
    await limit(context, "tray", 20);
    const s = id(10), key = randomBytes(32).toString("base64url");
    const { modified } = await store("trays").setJSON(s, { name, hour, owner: sha(key).toString("hex"), created: Date.now() }, { onlyIfNew: true });
    if (modified === false) throw new Fail(500, "ما انفتحت الصينية، حاول مرة ثانية");
    return { slug: s, key };
  }

  if (a === "trays" && slug) {
    const tray = await getTray(slug);
    const day = await eidDay();
    const openAt = at(day, tray.hour);

    if (!c && m === "GET") {
      const now = Date.now(), open = now >= openAt, owner = isOwner(req, tray);
      const list = await gifts(slug);
      const s = store("gifts");
      const items = await Promise.all(list.map(async (g) => {
        const out = { id: g.id, gift: g.gift, from: g.from, photo: g.photo };
        // The only place a message is ever decrypted: past the opening time AND holding the owner key.
        if (open && owner) { try { 
          const t = await unseal(slug, g.id, await s.get(g.key));
          if (t[0] === "\u0001") Object.assign(out, JSON.parse(t.slice(1))); else out.text = t;
         } catch { out.text = ""; } }
        return out;
      }));
      return { name: tray.name, hour: tray.hour, now, day, eid: at(day, 0), openAt, open, owner, items };
    }
    if (!c && m === "DELETE") { needOwner(req, tray); await removeTray(slug); return { ok: true }; }

    if (c === "photos" && gid && m === "GET") {
      needOwner(req, tray);
      if (Date.now() < openAt) throw new Fail(403, "الصورة مقفلة لين يوم العيد");
      const packed = /^[a-z2-9]{12}$/.test(gid) && await store("photos").get(`${slug}/${gid}`);
      if (!packed) throw new Fail(404, "ما لقينا الصورة");
      return new Response(await unseal(slug, `${gid}/photo`, packed, true), { headers: { "content-type": "image/jpeg", "cache-control": "no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'" } });
    }
    if (c === "gifts" && !gid && m === "POST") {
      const body = await readBody(req, 850e3);
      if (body.website) throw new Fail(400, "طلب غير صالح");
      const from = clean(body.from, 24, "اسمك");
      const text = clean(body.text, 280, "الرسالة", true);
      const box = String(body.gift).startsWith("box-");
      const label = box && body.label ? clean(body.label, 24, "اسم الهدية") : undefined;
      const photo = body.photo ? cleanPhoto(body.photo) : null;
      if (!okGift(body.gift)) throw new Fail(400, "اختر وش تحط في الصينية");
      await limit(context, "gift", 60);
      if ((await gifts(slug)).length >= MAX_GIFTS) throw new Fail(409, "الصينية امتلت");
      const g = id(12);
      if (photo) await store("photos").set(`${slug}/${g}`, await seal(slug, `${g}/photo`, photo), { onlyIfNew: true });
      await store("gifts").set(`${slug}/${Date.now().toString(36)}.${g}.${body.gift}${photo ? "~p" : ""}.${b64(from)}`, await seal(slug, g, "\u0001" + JSON.stringify({ text, label })), { onlyIfNew: true });
      return { ok: true, id: g };
    }
    if (c === "gifts" && gid && m === "DELETE") {
      needOwner(req, tray);
      const g = (await gifts(slug)).find((x) => x.id === gid);
      if (g) { await store("gifts").delete(g.key); await store("photos").delete(`${slug}/${g.id}`); }
      return { ok: true };
    }
    if (c === "report" && m === "POST") {
      const body = await readBody(req);
      const reason = clean(body.reason, 200, "سبب البلاغ", true);
      await limit(context, "report", 5);
      await store("reports").setJSON(`${slug}/${id(8)}`, { reason, time: Date.now() });
      return { ok: true };
    }
  }

  if (a === "admin") {
    await needAdmin(req, context);
    if (!slug && m === "GET") {
      const [t, g, r] = await Promise.all([store("trays").list(), store("gifts").list(), store("reports").list()]);
      const reports = await Promise.all(r.blobs.slice(0, 100).map(async (b) => {
        const s = b.key.split("/")[0];
        const [rep, tray] = await Promise.all([store("reports").get(b.key, { type: "json" }), store("trays").get(s, { type: "json" })]);
        return { slug: s, name: tray?.name || "محذوفة", ...rep };
      }));
      return { day: await eidDay(), trays: t.blobs.length, gifts: g.blobs.length, reports };
    }
    if (slug === "eid" && m === "POST") {
      const { day } = await readBody(req);
      if (!/^20\d\d-\d\d-\d\d$/.test(day || "") || Number.isNaN(at(day, 0))) throw new Fail(400, "التاريخ غير صحيح");
      await store("config").set("eid-day", day);
      return { ok: true, day };
    }
    if (slug === "trays" && c && m === "DELETE") { await getTray(c); await removeTray(c); return { ok: true }; }
  }
  throw new Fail(404, "غير موجود");
}

export default async (req, context) => {
  try { const out = await route(req, context); return out instanceof Response ? out : reply(out); }
  catch (e) {
    if (e instanceof Fail) return reply({ error: e.message }, e.status);
    console.error("api error", e?.name, e?.message);
    return reply({ error: "صار خطأ عندنا، حاول بعد شوي" }, 500);
  }
};

export const config = {
  path: "/api/*",
  rateLimit: { windowSize: 60, windowLimit: 150, aggregateBy: ["ip", "domain"] },
};

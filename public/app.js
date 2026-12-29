import { BOX, EMBLEM, GIFTS, RIBBON, giftName, balloon, garland, giftSvg, lantern, moon, petals, plate, wells } from "/art.js";
import { COPY, PLANE, burst, copy, digits, fly, motion, party } from "/moments.js";

const app = document.getElementById("app");
const HOURS = { 7: "7 الصبح", 13: "1 الظهر", 16: "4 العصر", 20: "8 المساء" };
let skew = 0, clocks = [];
const now = () => Date.now() + skew;
document.getElementById("bunting").innerHTML = garland().repeat(12);
document.getElementById("petals").innerHTML = petals;

// ---- Song: tries to start at once; browsers that forbid that start it on the first tap. ----
const song = document.getElementById("song"), soundBtn = document.getElementById("sound");
const quiet = { get on() { try { return localStorage.getItem("quiet") === "1"; } catch { return false; } }, set(v) { try { localStorage.setItem("quiet", v ? "1" : "0"); } catch {} } };
const showSound = () => { const on = !song.paused; soundBtn.setAttribute("aria-pressed", on); soundBtn.textContent = on ? "أوقف اللحن" : "شغّل اللحن"; };
const playSong = () => { song.volume = 0.55; return song.play().then(() => true, () => false); };
song.onplay = song.onpause = showSound;
soundBtn.onclick = () => { if (song.paused) { quiet.set(false); playSong(); } else { quiet.set(true); song.pause(); } };
if (!quiet.on) {
  const first = (e) => { if (e.target.closest?.("#sound")) return stop(); if (!quiet.on && song.paused) playSong().then((ok) => ok && stop()); };
  const stop = () => ["pointerup", "keydown"].forEach((n) => removeEventListener(n, first, true));
  ["pointerup", "keydown"].forEach((n) => addEventListener(n, first, true));
  playSong().then((ok) => ok && stop());
}
let resume = false;
document.addEventListener("visibilitychange", () => { if (document.hidden) { resume = !song.paused; song.pause(); } else if (resume) playSong(); });

// ---- Helpers. User text only ever goes in through text nodes. ----
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (k === "art") n.innerHTML = v; // our own drawings only
    else n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat().filter((x) => x != null && x !== false));
  return n;
}
const art = (g) => { const t = document.createElement("template"); t.innerHTML = giftSvg(g); return t.content.firstChild; };
const labelled = (props, icon, text) => { const b = el("button", { type: "button", ...props, art: icon }); b.append(el("span", {}, text)); return b; };
async function api(path, { method = "GET", body, key, admin } = {}) {
  const headers = {};
  if (body) headers["content-type"] = "application/json";
  if (key) headers["x-owner-key"] = key;
  if (admin) headers["x-admin-key"] = admin;
  let r, j;
  try { r = await fetch("/api/" + path, { method, headers, body: body && JSON.stringify(body) }); }
  catch { throw new Error("ما فيه اتصال، تأكد من النت وحاول مرة ثانية"); }
  try { j = await r.json(); } catch { throw new Error(r.status === 429 ? "محاولات كثيرة، انتظر دقيقة" : "صار خطأ عندنا، حاول بعد شوي"); }
  if (!r.ok) throw new Error(j.error);
  if (j.now) skew = j.now - Date.now();
  return j;
}
const memory = {
  all() { try { return JSON.parse(localStorage.getItem("trays") || "{}"); } catch { return {}; } },
  save(o) { try { localStorage.setItem("trays", JSON.stringify(o)); } catch {} },
  put(slug, v) { this.save({ ...this.all(), [slug]: v }); },
  drop(slug) { const o = this.all(); delete o[slug]; this.save(o); },
};
let toastTimer;
function toast(t) { const n = document.getElementById("toast"); n.textContent = t; n.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => n.classList.remove("on"), 2600); }
const count = (n) => n === 0 ? "الصينية فاضية، وتوسع 300 حبة" : n === 1 ? "حبة وحدة في الصينية" : n === 2 ? "حبتين في الصينية" : n <= 10 ? `${n} حبات في الصينية` : `${n} حبة في الصينية`;
const dayText = (ms) => new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Riyadh" }).format(ms);

function sheet(title, ...kids) {
  const d = el("dialog", { "aria-label": title, onclose: () => d.remove(), onclick: (e) => e.target === d && d.close() },
    el("div", { class: "sheet" }, el("div", { class: "top" }, el("h2", {}, title), el("button", { type: "button", class: "link", onclick: () => d.close() }, "إغلاق")), ...kids));
  document.body.append(d);
  d.showModal();
  if (motion()) d.animate([{ transform: "translateY(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" });
  return d;
}

// ---- Timers ----
function clock(target, done) {
  const parts = ["يوم", "ساعة", "دقيقة", "ثانية"].map((t) => { const n = el("span", { class: "num" }); return [n, el("div", {}, n, el("small", {}, t))]; });
  const root = el("div", { class: "clock", role: "timer" }, parts.map((p) => p[1]));
  let fired = false;
  const c = { root, tick() {
    const s = Math.max(0, Math.ceil((target - now()) / 1000));
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => digits(parts[i][0], v));
    if (s === 0 && !fired) { fired = true; done?.(); }
  } };
  clocks.push(c); c.tick();
  return root;
}
setInterval(() => clocks.forEach((c) => c.tick()), 1000);
let partied = false;
function eidTimer(eid) {
  const box = el("section", { class: "eid", "aria-label": "مؤقت العيد" });
  const sky = el("div", { class: "sky", "aria-hidden": "true", art: ["#E8558A", "#F2BE4E", "#CDB9F2", "#F9A8C4", "#A9DEC3"].map(balloon).join("") }), lamps = el("div", { class: "lamps", "aria-hidden": "true", art: lantern("#F27BA5") + lantern("#B79CED") }), hang = el("div", { class: "moon", "aria-hidden": "true", art: moon });
  const celebrate = () => box.replaceChildren(sky, lamps, hang, el("div", { class: "now" }, "عيدكم مبارك"), el("p", {}, "كل عام وأنتم بخير"));
  if (now() >= eid) { celebrate(); if (!partied) { partied = true; setTimeout(party, 500); } }
  else box.append(sky, lamps, hang, el("p", {}, "باقي على العيد"), clock(eid, () => queueMicrotask(() => { celebrate(); party(120); })));
  return box;
}

// ---- Tray ----
const PAGE = 37;
function tray(items, o = {}) {
  const pages = Math.max(1, Math.ceil(items.length / PAGE)), root = el("div");
  let p = pages - 1;
  const go = (d) => () => { p += d; draw(); };
  const draw = (drop) => {
    root.replaceChildren(oneTray(items.slice(p * PAGE, (p + 1) * PAGE), { ...o, drop }));
    if (pages > 1) root.append(el("div", { class: "pager" }, el("button", { type: "button", disabled: p === 0, onclick: go(-1) }, "اللي قبل"), el("span", {}, `صينية ${p + 1} من ${pages}`), el("button", { type: "button", disabled: p === pages - 1, onclick: go(1) }, "اللي بعد")));
  };
  draw(o.drop);
  return root;
}
function oneTray(shown, { tap, ready, drop } = {}) {
  const { size, spots } = wells(shown.length);
  const box = el("div", { class: "tray", art: `<svg viewBox="0 0 500 500" aria-hidden="true">${plate(shown.length)}</svg>` });
  box.addEventListener("pointerdown", (e) => { const r = box.getBoundingClientRect(); burst(box, e.clientX - r.left + "px", e.clientY - r.top + "px", 8, 46); });
  shown.forEach((it, i) => {
    const b = el("button", { type: "button", class: "gift" + (ready ? " ready" : ""), disabled: !tap, "aria-label": `${giftName(it.gift)} من ${it.from}`, onclick: () => tap(it, b) }, art(it.gift));
    const named = shown.length <= 19;
    if (named) b.append(el("span", {}, it.from));
    b.style.left = spots[i][0] / 5 + "%"; b.style.top = spots[i][1] / 5 - (named ? 1.6 : 0) + "%"; b.style.width = size * (named ? 0.82 : 1.04) / 5 + "%";
    box.append(b);
    if (motion() && (drop === "all" || drop === it.id)) b.animate([{ transform: "scale(1.9)", opacity: 0 }, { transform: "scale(.94)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 480, delay: drop === "all" ? 150 + i * 70 : 100, easing: "cubic-bezier(.3,0,.3,1)", fill: "backwards" });
  });
  return box;
}

// ---- Home ----
const hp = () => el("input", { class: "hp", type: "text", name: "website", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
async function home() {
  const { eid } = await api("config");
  const demo = [["maamoul", "نورة"], ["envelope", "خالي سعد"], ["jasmine", "أمي"], ["coffee", "أبو فهد"], ["candy", "ريم"], ["bakhoor", "جدتي"], ["box-1-0-1", "ليان"], ["dates", "عمي"], ["rose", "سارة"], ["cake", "فهد"], ["balloon", "جود"], ["oud", "جدي"], ["box-3-1-0", "هند"]].map(([gift, from], i) => ({ id: "d" + i, gift, from }));
  const err = el("p", { class: "err", role: "alert" });
  const go = el("button", { class: "btn" }, "افتح صينيتي");
  const form = el("form", { onsubmit: async (e) => {
    e.preventDefault(); err.textContent = ""; go.disabled = true;
    const f = new FormData(form), name = f.get("name").trim();
    try {
      const { slug, key } = await api("trays", { method: "POST", body: { name, hour: +f.get("hour"), website: f.get("website") } });
      memory.put(slug, { key, name });
      history.pushState(null, "", "/t/" + slug);
      await view(slug); share(slug, key, name, true); party();
    } catch (x) { err.textContent = x.message; go.disabled = false; }
  } },
    el("label", {}, "صينية مين؟", el("input", { type: "text", name: "name", maxlength: "24", required: true, autocomplete: "given-name", placeholder: "اسمك أو اسم العايلة" })),
    el("fieldset", {}, el("legend", {}, "متى تنفتح يوم العيد؟"), el("div", { class: "hours" }, Object.entries(HOURS).map(([h, t]) => el("label", {}, el("input", { type: "radio", name: "hour", value: h, checked: h === "7" }), t)))),
    hp(), err, go);
  const mine = Object.entries(memory.all());
  render("two", eidTimer(eid), el("div", { class: "rug" }, el("div", { class: "lace top" }), tray(demo, { drop: "all" })),
    el("section", { class: "panel" }, el("h1", {}, "افتح صينيتك، وأهلك يملونها للعيد"),
      el("p", { class: "lead" }, "كل واحد يحط لك حلاوة أو هدية يصممها، ومعها كلمة وصورة، وما ينفتح شي إلا يوم العيد."),
      mine.length > 0 && el("div", { class: "links" }, mine.map(([s, v]) => el("a", { class: "link", href: "/t/" + s }, "صينية " + v.name))), form,
      el("div", { class: "links" }, el("a", { class: "link", href: "/privacy" }, "الخصوصية"))));
}

// ---- One tray ----
async function view(slug, drop) {
  const saved = memory.all()[slug];
  const t = await api("trays/" + slug, { key: saved?.key });
  if (saved && !t.owner) memory.drop(slug);
  document.title = "صينية " + t.name;
  const mine = t.owner;
  const tap = (it, b) => { if (b && t.open) burst(b.parentNode, b.style.left, b.style.top); read(slug, it, t, saved?.key); };
  let status;
  if (t.open) status = el("p", { class: "lead" }, mine ? "انفتحت! اضغط على أي حبة واقرأ كلمتها." : `انفتحت الصينية، و${t.name} يقرأ كلامكم الحين.`);
  else status = el("div", { class: "mine", "aria-label": "مؤقت الصينية" }, el("p", {}, `تنفتح الصينية ${dayText(t.openAt)}، الساعة ${HOURS[t.hour]}`),
    clock(t.openAt, () => setTimeout(async () => { await view(slug).catch(() => {}); party(140); }, 800 + Math.random() * 2500)));
  const list = () => sheet("مين حط؟", t.items.length ? el("ul", { class: "names" }, [...t.items].reverse().map((it) => el("li", {}, art(it.gift), el("span", { class: "grow" }, it.from + (it.photo ? " (معها صورة)" : "")),
    mine && el("button", { type: "button", class: "link", onclick: (e) => { e.target.closest("dialog").close(); tap(it); } }, t.open ? "اقرأ" : "خيارات")))) : el("p", {}, "الصينية فاضية. حط أول حبة."));
  const shareBtn = el("button", { type: "button", class: "btn", onclick: () => share(slug, saved.key, t.name) }, t.open ? "شارك صينيتك" : "أرسل الرابط لأهلك");
  const addBtn = el("button", { type: "button", class: "btn", onclick: () => add(slug, t) }, `حط شي لـ${t.name}`);
  render("two", eidTimer(t.eid), el("div", { class: "rug" }, el("div", { class: "lace top" }), tray(t.items, { tap, ready: t.open && mine, drop })),
    el("section", { class: "panel" }, el("h1", {}, "صينية " + t.name), el("p", { class: "lead" }, count(t.items.length)), status,
      mine ? shareBtn : addBtn,
      el("div", { class: "links" }, el("button", { type: "button", class: "link", onclick: list }, "مين حط؟"),
        mine ? el("button", { type: "button", class: "link", onclick: () => remove(slug, saved.key) }, "حذف الصينية") : el("button", { type: "button", class: "link", onclick: () => report(slug) }, "بلاغ"),
        !mine && el("a", { class: "link", href: "/" }, "افتح صينيتك"))));
}

// Redraws the picture small on the phone, which also leaves its metadata behind.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url; await img.decode();
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    for (const q of [0.82, 0.68, 0.5, 0.32]) {
      const data = c.toDataURL("image/jpeg", q);
      if (data.length < 760e3) return data;
    }
    throw 0;
  } catch { throw new Error("ما قدرنا نقرأ هالصورة، جرّب صورة ثانية"); }
  finally { URL.revokeObjectURL(url); }
}
function add(slug, t) {
  const err = el("p", { class: "err", role: "alert" }), left = el("span", { class: "count" }, "280");
  const send = labelled({ class: "btn", type: "submit" }, PLANE, "حطها في الصينية");
  let photo = null;
  const preview = el("img", { alt: "الصورة المرفقة" }), drop = el("button", { type: "button", class: "link bad", onclick: () => { photo = null; file.value = ""; shot.hidden = true; pickText.textContent = "أرفق صورة"; } }, "شيل الصورة");
  const shot = el("div", { class: "shot", hidden: true }, preview, drop), pickText = el("span", {}, "أرفق صورة");
  const file = el("input", { type: "file", accept: "image/*", onchange: async () => {
    if (!file.files[0]) return;
    err.textContent = ""; pickText.textContent = "نجهز الصورة…"; send.disabled = true;
    try { photo = await shrink(file.files[0]); preview.src = photo; shot.hidden = false; pickText.textContent = "غيّر الصورة"; }
    catch (x) { photo = null; shot.hidden = true; pickText.textContent = "أرفق صورة"; err.textContent = x.message; }
    file.value = ""; send.disabled = false;
  } });
  const swatches = (name, title, list, on) => el("fieldset", {}, el("legend", {}, title), el("div", { class: "sw" }, list.map((v, i) => {
    const s = Array.isArray(v) ? el("span", { art: `<svg viewBox="34 34 32 32" aria-hidden="true"><path d="${v[1]}" fill="#4B1238"/></svg>` }) : el("span");
    if (!Array.isArray(v)) s.style.background = v;
    return el("label", {}, el("input", { type: "radio", name, value: i, checked: i === on, "aria-label": Array.isArray(v) ? v[0] : `${title} ${i + 1}` }), s);
  })));
  const big = el("div", { class: "big" });
  const maker = el("div", { class: "maker" }, big, el("div", { class: "opts" }, swatches("bc", "العلبة", BOX, 0), swatches("br", "الشريطة", RIBBON, 0), swatches("be", "الرمز", EMBLEM, 0)),
    el("label", { class: "wide" }, "وش داخلها؟ (اختياري)", el("input", { type: "text", name: "label", maxlength: "24", placeholder: "ساعة، عطر، رحلة، حضن…" })));
  const code = (f) => f.get("gift") === "box" ? `box-${f.get("bc")}-${f.get("br")}-${f.get("be")}` : f.get("gift");
  const sync = () => { const f = new FormData(form); maker.hidden = f.get("gift") !== "box"; if (!maker.hidden) big.replaceChildren(art(code(f))); };
  const option = (g, name, on) => el("label", {}, el("input", { type: "radio", name: "gift", value: g, checked: on }), art(g === "box" ? "box-0-0-0" : g), name);
  const form = el("form", { onchange: sync, onsubmit: async (e) => {
    e.preventDefault(); err.textContent = ""; send.disabled = true;
    const f = new FormData(form);
    try {
      const [r] = await Promise.all([api(`trays/${slug}/gifts`, { method: "POST", body: { gift: code(f), label: f.get("gift") === "box" ? f.get("label") : "", photo: photo ? photo.split(",")[1] : undefined, from: f.get("from"), text: f.get("text"), website: f.get("website") } }), fly(send)]);
      d.close(); await view(slug, r.id); app.querySelector(".rug").scrollIntoView({ block: "center" }); party(45);
      toast(t.open ? "وصلت، وتنفتح الحين" : "وصلت، وتنفتح يوم العيد");
    } catch (x) { err.textContent = x.message; send.disabled = false; }
  } },
    el("fieldset", {}, el("legend", {}, "وش تحط؟"), el("div", { class: "pick" }, option("box", "صمّم هدية", true), Object.entries(GIFTS).map(([g, [name]]) => option(g, name)))), maker,
    el("label", {}, "كلمتك", left, el("textarea", { name: "text", maxlength: "280", required: true, placeholder: "عيدك مبارك، وعساك من عواده", oninput: (e) => (left.textContent = 280 - e.target.value.length) })),
    el("div", {}, el("label", { class: "btn alt file" }, file, pickText), shot),
    el("label", {}, "من مين؟", el("input", { type: "text", name: "from", maxlength: "24", required: true, autocomplete: "name", placeholder: "اسمك يظهر على الصينية" })),
    hp(), err, send);
  sync();
  const d = sheet("صينية " + t.name, form);
}

function read(slug, it, t, key) {
  const del = t.owner && el("button", { type: "button", class: "link bad", onclick: async (e) => {
    if (e.target.dataset.sure == null) { e.target.dataset.sure = ""; e.target.textContent = "متأكد؟ اضغط مرة ثانية"; return; }
    try { await api(`trays/${slug}/gifts/${it.id}`, { method: "DELETE", key }); d.close(); await view(slug); toast("انحذفت"); } catch (x) { toast(x.message); }
  } }, "حذف هالحبة");
  const opened = it.text != null, shot = el("div", { class: "photo" });
  const msg = el("div", { class: "msg" }, art(it.gift), it.label && el("h3", {}, it.label),
    opened ? el("blockquote", {}, it.text || "ما قدرنا نفتح هالكلمة") : el("p", {}, t.open ? "هذي لصاحب الصينية بس." : it.photo ? "الكلمة والصورة مقفلة لين يوم العيد." : "الكلمة مقفلة لين يوم العيد."), shot);
  const d = sheet("من " + it.from, msg, del);
  if (!opened) return;
  if (motion()) msg.firstChild.animate([{ transform: "scale(.6) rotate(-8deg)" }, { transform: "scale(1.15) rotate(5deg)", offset: 0.6 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
  burst(msg, "50%", "75px", 14, 110);
  if (it.photo) {
    shot.textContent = "نفتح الصورة…";
    fetch(`/api/trays/${slug}/photos/${it.id}`, { headers: { "x-owner-key": key } }).then((r) => r.ok ? r.blob() : Promise.reject()).then((b) => {
      const url = URL.createObjectURL(b);
      shot.replaceChildren(el("img", { src: url, alt: `صورة من ${it.from}` }), el("a", { class: "link", href: url, download: "eid.jpg" }, "احفظ الصورة"));
      d.addEventListener("close", () => URL.revokeObjectURL(url));
    }).catch(() => (shot.textContent = "ما انفتحت الصورة، سكّرها وجرّب مرة ثانية"));
  }
}

function share(slug, key, name, fresh) {
  const url = `${location.origin}/t/${slug}`, text = `حط لي حلاوة العيد في صينيتي، وتنفتح يوم العيد:\n${url}`;
  const copyBtn = labelled({ class: "btn alt", onclick: async () => toast(await copy(copyBtn, url) ? "نسخنا الرابط" : "ما انتسخ، جرّب مرة ثانية") }, COPY, "انسخ الرابط");
  const keyBtn = labelled({ class: "btn alt", onclick: async () => toast(await copy(keyBtn, `${url}#k=${key}`) ? "نسخنا رابطك الخاص" : "ما انتسخ، جرّب مرة ثانية") }, COPY, "انسخ رابطي الخاص");
  sheet(fresh ? "صينيتك جاهزة" : "شارك الصينية", el("p", {}, "أرسل هالرابط للكل عشان يحطون لك:"),
    el("div", { class: "stack" }, el("a", { class: "btn", target: "_blank", rel: "noopener noreferrer", href: "https://wa.me/?text=" + encodeURIComponent(text) }, "أرسل بالواتساب"), copyBtn),
    el("div", { class: "key" }, el("p", {}, el("b", {}, "رابطك الخاص هو مفتاحك.")), el("p", {}, "احفظه عندك ولا ترسله لأحد، لأن اللي معه يقرأ رسايلك. تحتاجه لو غيّرت جوالك أو مسحت بيانات المتصفح، وما نقدر نرجعه لك إذا ضاع."), el("div", { class: "stack" }, keyBtn)));
}
function remove(slug, key) {
  const d = sheet("حذف الصينية", el("p", {}, "تنحذف الصينية وكل الرسايل اللي فيها نهائيا، وما ترجع."), el("div", { class: "stack" }, el("button", { type: "button", class: "btn", onclick: async (e) => {
    e.target.disabled = true;
    try { await api("trays/" + slug, { method: "DELETE", key }); memory.drop(slug); d.close(); history.pushState(null, "", "/"); await start(); toast("انحذفت الصينية"); } catch (x) { toast(x.message); e.target.disabled = false; }
  } }, "احذفها نهائيا")));
}
function report(slug) {
  const err = el("p", { class: "err", role: "alert" });
  const form = el("form", { onsubmit: async (e) => { e.preventDefault(); try { await api(`trays/${slug}/report`, { method: "POST", body: { reason: new FormData(form).get("reason") } }); d.close(); toast("وصل بلاغك"); } catch (x) { err.textContent = x.message; } } },
    el("label", {}, "وش المشكلة؟", el("textarea", { name: "reason", maxlength: "200", required: true })), err, el("button", { class: "btn" }, "أرسل البلاغ"));
  const d = sheet("بلاغ على الصينية", form);
}
document.getElementById("how").onclick = () => sheet("كيف تمشي؟",
  el("ol", {}, el("li", {}, "تفتح صينية باسمك بدون تسجيل، وتختار الساعة اللي تنفتح فيها يوم العيد."), el("li", {}, "ترسل الرابط، وكل واحد يحط لك حلاوة أو هدية يصممها، ويقدر يرفق صورة."), el("li", {}, "يوم العيد يخلص المؤقت، وتنفتح لك كل الكلمات.")),
  el("p", {}, "حتى أنت ما تقدر تقرأ الكلام قبل الموعد. الموعد حسب تقويم أم القرى، ويتعدل إذا اختلفت الرؤية."), el("a", { class: "link", href: "/privacy" }, "الخصوصية"));

// ---- Privacy and admin ----
function privacy() {
  const s = (h, p) => [el("h2", {}, h), el("p", {}, p)];
  render("prose", el("h1", {}, "الخصوصية"),
    s("وش نحفظ؟", "اسم الصينية، وساعة فتحها، واسم كل واحد حط فيها، وكلمته وصورته إذا أرفق. ونشيل من الصورة موقع التصوير ومعلومات الجهاز. ما نطلب جوال ولا إيميل، وما نستخدم إعلانات ولا أدوات تتبع."),
    s("مين يقرأ الكلام؟", "صاحب الصينية بس، وبعد الموعد. قبلها الموقع ما يعطي الكلام لأحد. أما أسماء اللي حطوا فتظهر لكل من معه رابط الصينية."),
    s("كيف نحميه؟", "الكلمات والصور محفوظة مشفرة، ورابطك الخاص ما نحفظ منه إلا بصمة ما ترجع لأصلها. والقفل على الخادم، فتغيير ساعة الجوال ما يفتح شي."),
    s("كيف أحذف؟", "صاحب الصينية يقدر يحذف أي حبة أو الصينية كلها، وتنحذف نهائيا."),
    s("انتبه", "لا تكتب كلمات سر ولا أرقام بطاقات ولا معلومات حساسة."));
}
async function admin() {
  let key = new URLSearchParams(location.hash.slice(1)).get("k");
  if (key) { sessionStorage.setItem("admin", key); history.replaceState(null, "", "/admin"); }
  key = sessionStorage.getItem("admin");
  if (!key) throw new Error("افتح لوحة الإدارة من رابطها الخاص");
  const a = await api("admin", { admin: key });
  const day = el("input", { type: "date", value: a.day, required: true });
  const act = (fn, ok) => async (e) => { e.preventDefault(); try { await fn(); await admin(); toast(ok); } catch (x) { toast(x.message); } };
  render("prose", el("h1", {}, "إدارة الموقع"), el("p", {}, `الصواني: ${a.trays}، والرسايل: ${a.gifts}`),
    el("form", { onsubmit: act(() => api("admin/eid", { method: "POST", admin: key, body: { day: day.value } }), "تعدل يوم العيد لكل الصواني") }, el("label", {}, "أول يوم العيد", day), el("button", { class: "btn" }, "احفظ التاريخ")),
    el("h2", {}, "البلاغات"), a.reports.length ? el("ul", { class: "names" }, a.reports.map((r) => el("li", {}, el("span", { class: "grow" }, `${r.name}: ${r.reason}`), el("a", { class: "link", href: "/t/" + r.slug }, "افتح"),
      el("button", { type: "button", class: "link bad", onclick: (e) => confirm("تنحذف الصينية وكل رسايلها نهائيا؟") && act(() => api("admin/trays/" + r.slug, { method: "DELETE", admin: key }), "انحذفت")(e) }, "احذف")))) : el("p", {}, "ما فيه بلاغات."));
}

// ---- Router ----
function render(cls, ...kids) { app.className = cls; app.replaceChildren(...kids.flat().filter(Boolean)); clocks = clocks.filter((c) => app.contains(c.root)); }
async function start() {
  document.title = "صينية العيد";
  const slug = location.pathname.match(/^\/t\/([a-z2-9]{10})\/?$/)?.[1];
  try {
    if (slug) {
      const k = new URLSearchParams(location.hash.slice(1)).get("k");
      if (k) { memory.put(slug, { key: k, name: memory.all()[slug]?.name || "" }); history.replaceState(null, "", "/t/" + slug); }
      await view(slug);
    } else if (location.pathname === "/privacy") privacy();
    else if (location.pathname === "/admin") await admin();
    else await home();
  } catch (x) {
    render("prose", el("h1", {}, x.message), el("div", { class: "links" }, el("button", { type: "button", class: "link", onclick: start }, "حاول مرة ثانية"), el("a", { class: "link", href: "/" }, "الصفحة الرئيسية")));
  }
}
addEventListener("popstate", () => { document.querySelectorAll("dialog").forEach((d) => d.close()); start(); });
start();

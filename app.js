/* Match | Me — closet organizer, outfit planner and personal stylist (demo).
   Follows Liat's hi-fi Figma flow: splash → sign in → welcome → quick tour →
   upload (camera / gallery) → edit → customize → save → closet / match / stylist →
   save outfit → browse outfits. Everything lives in this browser (localStorage).
   The stylist is a rule-based stand-in for the AI tool (colour, season, occasion). */
(() => {
  "use strict";

  const KEY = "matchme:v1";
  const app = document.getElementById("app");
  const overlay = document.getElementById("overlay-root");
  const device = document.querySelector(".device");
  const CAT = new Map(window.MM_CATALOG.map((i) => [i.id, i]));
  const CATS = window.MM_CATS;
  const NEUTRAL = new Set(["black", "white", "grey", "beige", "denim", "navy"]);
  const COLORS = [
    ["black", "#222"], ["white", "#fff"], ["grey", "#9a9a9a"], ["beige", "#d8c3a5"], ["denim", "#5b7fa8"], ["navy", "#1f2d4d"],
    ["blue", "#5aa6e6"], ["green", "#3d8b4f"], ["olive", "#8a8a4a"], ["red", "#c8102e"], ["pink", "#ee3675"], ["peach", "#f6b99b"],
    ["purple", "#8e5bbf"], ["mauve", "#a86f88"], ["yellow", "#f2b705"], ["orange", "#fb6a05"],
  ];
  const SUBTYPES = { accessories: [["bag", "Bag"], ["hat", "Hat"], ["glasses", "Sunglasses"], ["scarf", "Scarf"], ["jewel", "Jewellery"]], dresses: [["full", "Dress"], ["bottom", "Skirt"]] };
  const SLOT_OF = { shirts: "top", tops: "top", pants: "bottom", dresses: "full", shoes: "shoes", jackets: "outer", accessories: "bag" };
  const ACC_SLOTS = new Set(["bag", "hat", "glasses", "scarf", "jewel"]);
  const TOUR = [
    { t: "Never waste time again<br>in front of a messy closet", h: "Your digital wardrobe", p: "well organized, always accessible<br>Anytime &amp; Anywhere" },
    { t: "Have fun choosing<br>what to wear next", h: "Mix &amp; Match", p: "Maximize the use of everything<br>you have in your closet" },
    { t: "Be fashionably ready<br>for anything", h: "Look Book", p: "Keep a collection of<br>your favorite outfits" },
    { t: "Get Inspired &amp;<br>Enjoy your wardrobe", h: "Match | Me", p: "Let Match | Me create a fashionable look, that will fit perfectly to the occasion, the weather and to your personal style" },
  ];

  /* ---------- icons ---------- */
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3.5 10.5 12 3.8l8.5 6.7V20a.8.8 0 0 1-.8.8H15v-6h-6v6H4.3a.8.8 0 0 1-.8-.8z"/></svg>',
    hanger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6.5A2 2 0 1 1 12 8.5c-.6 0-1 .4-1 1V11l9.4 6.3c.7.5.4 1.7-.5 1.7H4.1c-.9 0-1.2-1.2-.5-1.7L12 11"/></svg>',
    mm: '<svg viewBox="0 0 40 34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5c1 1.6 4 1.6 5 0l2 4-2.6 1.6L21 24H9.6l3.6-13.4L10.6 9z"/><path d="M15.5 24v6M12 30h7"/><path d="M27 20c2-.3 3.6-1.6 4-3.6l1.2-3 1 .6-.4 3.2c1.2 1.4 2.6 2 4 2.2v3.2h-10z"/><path d="M30 6.5l.8-2.2.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8z" fill="currentColor"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h.01M12 13h.01M16.5 13h.01M7.5 16.5h.01M12 16.5h.01M16.5 16.5h.01" stroke-width="2.2"/></svg>',
    menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    back: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
    close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.6l1.4-2h5l1.4 2h2.6A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.4"/></svg>',
    flip: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a8 4 0 0 0 16 0"/><path d="M20 11a8 4 0 0 0-16 0"/><path d="m17.5 15.5 2.5-2.5 2 2.5M6.5 8.5 4 11 2 8.5"/></svg>',
    rotate: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/></svg>',
    crop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5V18h15.5"/><path d="M2.5 6H18v15.5"/></svg>',
    cut: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.4 20 17M8.2 16.6 20 7"/></svg>',
    reset: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5M12 16h.01"/></svg>',
    zoom: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>',
    check: '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 6.3 2.4 2.4 4.6-5"/></svg>',
    prev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 6-6 6 6 6"/></svg>',
    next: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg>',
    chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
    apple: '<svg width="16" height="18" viewBox="0 0 16 19" fill="currentColor"><path d="M13.2 10c0-2.4 2-3.5 2-3.6a4.3 4.3 0 0 0-3.4-1.8c-1.4-.2-2.8.8-3.5.8S6.5 4.6 5.3 4.6A4.6 4.6 0 0 0 1.4 7c-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8 2.1-1.2 2.9-2.4a10 10 0 0 0 1.3-2.7A4.2 4.2 0 0 1 13.2 10zM10.9 3A4.2 4.2 0 0 0 11.8 0a4.4 4.4 0 0 0-2.8 1.5 4 4 0 0 0-1 2.9A3.6 3.6 0 0 0 10.9 3z"/></svg>',
    fb: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.2L14 2.2c-3.3 0-4 2.4-4 4v2.3H8V12h2v10h4V12h2.7l.3-3.5z"/></svg>',
    google: '<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285f4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.6a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3.1-4.5 3.1-7.6z"/><path fill="#34a853" d="M12 22.5c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.7v2.7A10.5 10.5 0 0 0 12 22.5z"/><path fill="#fbbc05" d="M6.2 14.1a6.3 6.3 0 0 1 0-4V7.4H2.7a10.5 10.5 0 0 0 0 9.4z"/><path fill="#ea4335" d="M12 5.7c1.5 0 2.9.5 4 1.5l3-3A10.5 10.5 0 0 0 2.7 7.4l3.5 2.7C7 7.5 9.3 5.7 12 5.7z"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 3.5h3.5l1.5 4-2.2 1.4a10 10 0 0 0 5.3 5.3L14.5 12l4 1.5V17a2 2 0 0 1-2 2A13.5 13.5 0 0 1 3 5.5a2 2 0 0 1 2-2z"/></svg>',
  };
  const logo = (cls = "") => `<span class="logo ${cls}">Match<i></i>Me</span>`;
  const mmLabel = '<span class="btn-mm" style="display:inline-flex;align-items:center;gap:6px">Match<i></i>Me</span>';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const go = (h) => { location.hash = h; };
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const parseISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const TODAY = iso(new Date());
  const fmtDay = (s) => parseISO(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const fmtShort = (s) => parseISO(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function rng(seedStr) { let h = 1779033703 ^ seedStr.length; for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

  /* ---------- data ---------- */
  let DB = load();
  function fresh() {
    const shop = window.MM_SHOP;
    const items = window.MM_CATALOG.filter((i) => !(i.id in shop)).map((i) => ({ ...i, img: `assets/items/${i.id}.png` }));
    const outfits = window.MM_LOOKS.map((l, k) => ({ ...l, created: Date.now() - k * 864e5 }));
    const plan = {};
    const now = new Date();
    [-12, -9, -7, -5, -3, -2, -1, 1, 2].forEach((off, k) => { plan[iso(addDays(now, off))] = outfits[k % outfits.length].id; });
    const trip = { id: "trip-1", name: "Weekend in Eilat", from: iso(addDays(now, 8)), to: iso(addDays(now, 10)), packed: {} };
    ["look-18", "look-17", "look-16"].forEach((id, k) => { plan[iso(addDays(now, 8 + k))] = id; });
    return { v: 1, signedIn: false, name: "Liat", items, outfits, plan, wish: ["acc-7"], trips: [trip], lookNo: 19 };
  }
  function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) return d; } catch (e) { /* ignore */ } return fresh(); }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(DB)); return true; }
    catch (e) { toast("Storage is full", "Delete a few uploaded items and try again."); return false; }
  }
  const item = (id) => DB.items.find((i) => i.id === id) || (CAT.has(id) ? { ...CAT.get(id), img: `assets/items/${id}.png` } : null);
  const owned = (id) => DB.items.some((i) => i.id === id);
  const outfit = (id) => DB.outfits.find((o) => o.id === id);

  /* session (not persisted) */
  const S = { sel: new Set(), match: null, preview: null, photo: null, draft: null, stylist: null, saved: null, pick: null, filter: { season: "", style: "", color: "" }, outFilter: "all", calMonth: null, stream: null };

  /* ---------- overlays ---------- */
  let toastTimer;
  function toast(msg, small) {
    document.querySelectorAll(".toast").forEach((n) => n.remove());
    const n = document.createElement("div");
    n.className = "toast"; n.setAttribute("role", "status");
    n.innerHTML = `${esc(msg)}${small ? `<small>${esc(small)}</small>` : ""}`;
    device.appendChild(n);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => n.remove(), 2200);
  }
  function sheet(html) {
    overlay.innerHTML = `<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><button class="icon-btn x" data-act="close" aria-label="Close">${I.close}</button>${html}</div>`;
  }
  /* iOS-style system alert, as in the design (sign-in and camera permission) */
  function alertBox(title, text, cancel, ok, okAct, data = "") {
    overlay.innerHTML = `<div class="scrim soft"></div><div class="ios-alert" role="alertdialog" aria-modal="true" aria-label="${esc(title)}">
      <b>${title}</b><p>${text}</p>
      <div class="ios-btns"><button data-act="close">${cancel}</button><button data-act="${okAct}" ${data}>${ok}</button></div></div>`;
    overlay.querySelector(".ios-btns button:last-child").focus();
  }
  const closeOverlay = () => { overlay.innerHTML = ""; };

  /* ---------- shared chrome ---------- */
  const screen = (cls, inner) => `<section class="screen ${cls}">${inner}</section>`;
  const appbar = (back) => `<header class="appbar">${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${I.back}</a>` : "<span></span>"}${logo()}<button class="icon-btn" data-act="menu" aria-label="Menu">${I.menu}</button></header>`;
  const head = (title, sub, cls = "") => `<div class="head ${cls}"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>`;
  function tabbar(cur) {
    const t = [["home", "#/home", I.home, "Upload"], ["closet", "#/closet", I.hanger, "Closet"], ["stylist", "#/stylist", I.mm, "Match | Me stylist"], ["outfits", "#/outfits", I.heart, "Outfits"], ["calendar", "#/calendar", I.cal, "Calendar"]];
    return `<nav class="tabbar" aria-label="Main">${t.map(([k, h, ic, l]) => `<a href="${h}" class="${k === "stylist" ? "mm" : ""}" aria-label="${l}" title="${l}" ${cur === k ? 'aria-current="page"' : ""}>${ic}</a>`).join("")}</nav>`;
  }
  /* item tile with the design's zoom icon in the corner */
  const tile = (it, { on = false, act = "item", cls = "", zoom = true } = {}) => it ? `<div class="tile ${on ? "on" : ""} ${cls}" role="button" tabindex="0" data-act="${act}" data-id="${esc(it.id)}" aria-pressed="${on}" aria-label="${esc(it.name)}"><img src="${esc(it.img)}" alt="" loading="lazy">${zoom ? `<button class="zoom" data-act="zoom" data-id="${esc(it.id)}" aria-label="Zoom in on ${esc(it.name)}">${I.zoom}</button>` : ""}</div>` : "";
  const notice = (a, b) => `<div class="notice">${a}<br>${b}</div>`;

  /* ---------- outfit collage ---------- */
  function board(ids, { label = "", cls = "" } = {}) {
    const its = ids.map(item).filter(Boolean);
    const by = (s) => its.filter((i) => i.slot === s);
    const outer = by("outer")[0], top = by("top")[0], bottom = by("bottom")[0], full = by("full")[0], shoes = by("shoes")[0];
    const bag = by("bag")[0], hat = by("hat")[0], glasses = by("glasses")[0], scarf = by("scarf")[0], jewel = by("jewel")[0];
    const P = [];
    const put = (it, l, t, w, h, z = 1) => it && P.push(`<img src="${esc(it.img)}" alt="${esc(it.name)}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;z-index:${z}">`);
    const right = !!outer;
    if (full) { put(outer, 2, 15, 44, 44, 1); put(full, right ? 40 : 27, 11, right ? 48 : 46, 66, 2); }
    else { put(outer, 2, 15, 44, 42, 1); put(top, right ? 42 : 28, 12, right ? 40 : 44, 35, 2); put(bottom, right ? 42 : 32, 45, right ? 36 : 38, 44, 1); }
    put(glasses, 4, 3, 30, 11, 3); put(hat, 60, 1, 34, 15, 3);
    put(scarf, right ? 64 : 68, 19, 30, 30, 3); put(jewel, 72, 31, 22, 14, 3);
    put(bag, right ? 66 : 3, right ? 55 : 50, 30, 24, 3);
    put(shoes, right ? 4 : 6, 76, 32, 20, 3);
    return `<div class="board ${cls}">${P.join("")}${label ? `<span class="tag-no">${esc(label)}</span>` : ""}</div>`;
  }

  /* ---------- stylist engine (rule-based stand-in for the AI tool) ---------- */
  function generate(seed, { style = "", season = "", spin = 0 } = {}) {
    const r = rng(`${seed.id}|${style}|${season}|${spin}`);
    const pick = (arr) => arr[Math.floor(r() * arr.length)];
    const fits = (i) => (!season || i.season === "all" || i.season === season) && i.id !== seed.id;
    const pool = (slot) => DB.items.filter((i) => i.slot === slot && fits(i));
    const P = { top: pool("top"), bottom: pool("bottom"), full: pool("full"), shoes: pool("shoes"), outer: pool("outer"), bag: pool("bag"), hat: pool("hat"), glasses: pool("glasses"), scarf: pool("scarf"), jewel: pool("jewel") };
    const want = style || seed.style;
    const cands = [];
    for (let n = 0; n < 400; n++) {
      const o = [seed];
      const s = seed.slot;
      const useDress = s === "full" || (!["top", "bottom"].includes(s) && P.full.length && r() < 0.35);
      if (useDress) { if (s !== "full") o.push(pick(P.full)); }
      else { if (s !== "top" && P.top.length) o.push(pick(P.top)); if (s !== "bottom" && P.bottom.length) o.push(pick(P.bottom)); }
      if (s !== "shoes" && P.shoes.length) o.push(pick(P.shoes));
      const cold = season === "cold" || (!season && r() < 0.35);
      if (s !== "outer" && P.outer.length && (cold || (want === "smart" && r() < 0.4))) o.push(pick(P.outer));
      if (s !== "bag" && P.bag.length && r() < 0.85) o.push(pick(P.bag));
      if (s !== "glasses" && P.glasses.length && r() < 0.35) o.push(pick(P.glasses));
      if (s !== "hat" && P.hat.length && season !== "cold" && r() < 0.2) o.push(pick(P.hat));
      if (s !== "scarf" && P.scarf.length && cold && r() < 0.5) o.push(pick(P.scarf));
      if (s !== "jewel" && P.jewel.length && want === "smart" && r() < 0.4) o.push(pick(P.jewel));
      const its = o.filter(Boolean);
      if (!its.some((i) => i.slot === "shoes") || !(its.some((i) => i.slot === "full") || (its.some((i) => i.slot === "top") && its.some((i) => i.slot === "bottom")))) continue;
      cands.push({ its, score: score(its, want, season) + r() * 0.8 });
    }
    cands.sort((a, b) => b.score - a.score);
    const out = [];
    for (const c of cands) {
      const ids = c.its.map((i) => i.id);
      if (out.some((o) => ids.filter((x) => !o.ids.includes(x)).length < 2)) continue;
      out.push({ ids, why: why(c.its, seed, want) });
      if (out.length === 8) break;
    }
    return out;
  }
  function score(its, want, season) {
    let sc = 0;
    const accents = new Set(its.filter((i) => !NEUTRAL.has(i.color)).map((i) => i.color));
    if (accents.size >= 3) sc -= 6 * (accents.size - 2);
    if (accents.size === 2) sc -= 1;
    if (its.filter((i) => i.print).length > 1) sc -= 7;
    its.forEach((i) => { sc += i.style === want ? 1.2 : -0.6; if (season && i.season === season) sc += 0.6; });
    const sh = its.find((i) => i.slot === "shoes");
    if (sh && want === "smart" && sh.style === "casual") sc -= 1.5;
    if (its.filter((i) => ACC_SLOTS.has(i.slot)).length > 3) sc -= 2;
    return sc;
  }
  function why(its, seed, want) {
    const others = its.filter((i) => i !== seed);
    const accent = others.find((i) => !NEUTRAL.has(i.color) && i.color !== seed.color);
    const neutral = others.find((i) => NEUTRAL.has(i.color) && ["top", "bottom", "full", "outer"].includes(i.slot));
    const shoes = others.find((i) => i.slot === "shoes");
    const pl = (n) => /s$/.test(n);
    const a = accent ? `The ${accent.name.toLowerCase()} ${pl(accent.name) ? "add" : "adds"} a pop of ${accent.color === "denim" ? "texture" : "colour"}.` : neutral ? `The ${neutral.name.toLowerCase()} ${pl(neutral.name) ? "keep" : "keeps"} the palette calm so your ${seed.name.toLowerCase()} ${pl(seed.name) ? "lead" : "leads"}.` : `A tonal look built around your ${seed.name.toLowerCase()}.`;
    const b = shoes ? ` ${shoes.name} keep it ${want === "smart" ? "polished" : "easy"}.` : "";
    return a + b;
  }

  function wearCounts(days = 30) {
    const from = iso(addDays(new Date(), -days)); const c = {};
    Object.entries(DB.plan).forEach(([d, oid]) => { if (d >= from && d <= TODAY) (outfit(oid)?.items || []).forEach((id) => { c[id] = (c[id] || 0) + 1; }); });
    return c;
  }

  /* =================== screens =================== */
  const R = {};

  /* ----- splash, sign in, welcome, tour ----- */
  R.splash = () => {
    setTimeout(() => { if (!location.hash || location.hash === "#/" || location.hash === "#/splash") go("#/signin"); }, 2800);
    // logo motion from the design: a line, then the two Ms, then the letters fill in
    return screen("splash light-status", `<div style="text-align:center" data-act="go" data-h="#/signin"><span class="logo xl anim" aria-label="Match | Me"><b>M</b><s>atch</s><i></i><b>M</b><s>e</s></span></div>`);
  };
  R.signin = () => screen("signin light-status", `
    <div class="body">
      <div class="brand">${logo("xl")}<p>A smart wardrobe organizer,<br>look planner and personal stylist</p></div>
      <div class="sso">
        <button class="apple" data-act="sso" data-p="apple.com">${I.apple} Sign in with Apple</button>
        <button class="fb" data-act="sso" data-p="facebook.com">${I.fb} Login with Facebook</button>
        <button class="google" data-act="sso" data-p="google.com">${I.google} Login with Google</button>
        <button class="phone" data-act="signin">${I.phone} Login with phone number</button>
      </div>
      <p class="note">Demo: every option opens the same sample closet.<br>Your photos and outfits stay on this device.</p>
    </div>`);
  /* welcome, as in the updated design: logo, headline, and "New user? Get a quick tour" (tap anywhere else to continue) */
  R.welcome = () => screen("welcome light-status", `
    <div class="body" data-act="go" data-h="#/home">
      <div class="w-logo">${logo()}</div>
      <div class="w-mid"><h1>Be your own best<br>personal stylist</h1><p>Organize.Style.Plan.Pack</p></div>
      <a class="w-tour" href="#/tour/1" data-act="go" data-h="#/tour/1"><span class="w-tour-t"><b>New user?</b><span>Get a quick tour</span></span>${I.chev}</a>
      <p class="w-skip">Tap anywhere to start</p>
    </div>`);
  R.tour = (n) => {
    const k = Math.min(4, Math.max(1, Number(n) || 1)), s = TOUR[k - 1];
    return screen("tour", `
    <div class="body">
      <h1 class="tour-t">${s.t}</h1>
      <img class="tour-img" src="assets/tour-${k}.png" alt="">
      <h2 class="tour-h">${s.h}</h2>
      <p class="tour-p">${s.p}</p>
      <div class="tour-foot"><div class="dots" aria-label="Step ${k} of 4">${[1, 2, 3, 4].map((d) => `<span class="${d === k ? "on" : ""}"></span>`).join("")}</div>
      <a class="tour-next" href="${k < 4 ? `#/tour/${k + 1}` : "#/enjoy"}">NEXT ${I.chev}</a></div>
    </div>`);
  };
  R.enjoy = () => {
    setTimeout(() => { if (location.hash === "#/enjoy") go("#/home"); }, 1500);
    return screen("enjoy", `<div class="body" data-act="go" data-h="#/home"><p>Enjoy <span class="logo">Match<i></i>Me</span> !</p></div>`);
  };

  /* ----- upload ----- */
  /* exact layout of the Figma "Upload a photo" screen (1125px frame scaled to 390) */
  const CAM_SOLID = '<svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="7.5" stroke-linejoin="round"><path d="M14 31h17l8-9h22l8 9h17v45H14z"/><circle cx="50" cy="52" r="15"/></svg>';
  R.home = () => screen("has-tabs upload-screen", `${appbar()}
    <div class="body upload">
      <h1 class="up-t">Upload a  photo</h1>
      <p class="up-s">Take a new photo or upload from gallery<br>and see how it fits in your wardrobe</p>
      <button class="cam" data-act="camera" aria-label="Take a photo">${CAM_SOLID}</button>
      <span class="up-cap">Take a photo</span>
      <p class="up-note">You can also add a photo from gallery</p>
      <button class="btn btn-primary up-btn" data-act="gallery">Upload a photo</button>
    </div>${tabbar("home")}`);

  R.camera = () => screen("camera light-status", `
    <div class="cam-top"><a class="icon-btn" href="#/home" aria-label="Close camera" style="color:#fff">${I.close}</a><button class="icon-btn" data-act="flip" aria-label="Switch camera" style="color:#fff">${I.flip}</button></div>
    <img id="cam-view" class="cam-view" src="assets/demo-photo.png" alt="Camera view: a mirror photo of a printed midi skirt">
    <p class="cam-hint">Take your photo at arms length.<br>Make sure the whole item is visible.<br><span>Demo: the camera shows a sample photo</span></p>
    <button class="shutter" data-act="shoot" aria-label="Take photo"></button>`);

  /* photo steps: edit (crop) → customize (cut out) → save */
  const STEP = {
    edit: ["Edit photo", "Resize or crop to add item to Match | Me"],
    customize: ["Customize photo", "Cut out the desired item and remove backdrop"],
    save: ["Save photo", "Save the item to use it with Match | Me"],
  };
  R.photo = (step = "edit") => {
    const p = S.photo;
    if (!p) { setTimeout(() => go("#/home"), 0); return screen("", ""); }
    p.step = STEP[step] ? step : "edit";
    const [t, sub] = STEP[p.step];
    const back = p.step === "edit" ? "#/home" : p.step === "customize" ? "#/photo/edit" : "#/photo/customize";
    return screen("has-tabs", `${appbar(back)}
    <div class="body pad">
      ${head(t, sub)}
      <div class="stage ${p.step !== "edit" && p.cut ? "checker" : ""}" id="stage"><canvas width="460" height="600"></canvas>${p.step === "edit" ? '<div class="crop" id="crop"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div>' : ""}</div>
      <div class="tools">
        <button data-act="rotate" aria-label="Rotate" title="Rotate">${I.rotate}</button>
        <button data-act="to-step" data-s="edit" aria-label="Crop" title="Crop" aria-pressed="${p.step === "edit"}">${I.crop}</button>
        <button data-act="cut" aria-label="Remove backdrop" title="Remove backdrop" aria-pressed="${p.step !== "edit" && p.cut}">${I.cut}</button>
        <button data-act="reset-photo" aria-label="Start over" title="Start over">${I.reset}</button>
      </div>
      <p class="tool-hint">${p.step === "edit" ? "Drag the corners to frame the item." : p.cut ? "Backdrop removed. Tap the scissors to undo." : "Tap the scissors to remove a plain backdrop."}</p>
      <div class="stack" style="margin-top:10px">
        ${p.step === "save" ? "" : `<button class="btn btn-outline" data-act="to-step" data-s="customize">Edit photo</button>`}
        <button class="btn btn-primary" data-act="${p.step === "save" ? "save-photo" : "to-step"}" data-s="save">Save photo</button>
      </div>
    </div>${tabbar("home")}`);
  };

  R.saved = () => {
    const d = S.draft;
    if (!d) { setTimeout(() => go("#/home"), 0); return screen("", ""); }
    setTimeout(() => { if (location.hash === "#/saved") go("#/use"); }, 1900);
    return screen("has-tabs grey", `${appbar()}
    <div class="body pad" data-act="go" data-h="#/use">
      ${head("Saved new item", "Item added to your collection")}
      <div class="frame-img"><img src="${d.img}" alt="Your new item">${notice("A new item was added successfully", "to your MATCH | ME collection !")}</div>
    </div>${tabbar("home")}`);
  };

  R.use = () => {
    const d = S.draft;
    if (!d) { setTimeout(() => go("#/home"), 0); return screen("", ""); }
    const chip = (grp, val, label, on, sw) => `<button class="chip" data-act="draft" data-g="${grp}" data-v="${val}" aria-pressed="${on}">${sw ? `<span class="sw" style="background:${sw}"></span>` : ""}${label}</button>`;
    const sub = SUBTYPES[d.cat];
    return screen("has-tabs", `${appbar("#/photo/save")}
    <div class="body pad">
      ${head("Save photo", "Add this item directly to your wardrobe<br>or match a complete new outfit")}
      <div class="frame-img sm"><img src="${d.img}" alt="Your new item"></div>
      <div class="stack" style="margin-top:14px">
        <button class="btn btn-outline" data-act="add-item" data-then="closet">Add to your wardrobe</button>
        <button class="btn btn-outline" data-act="add-item" data-then="match">Match outfit</button>
        <button class="btn btn-primary" data-act="add-item" data-then="stylist">${mmLabel}</button>
      </div>
      <div class="details">
        <p class="details-h">Item details <span>so Match | Me can style it</span></p>
        <div class="field"><label for="iname">Name tag</label><input id="iname" value="${esc(d.name)}" maxlength="40" placeholder="e.g. Linen shirt"></div>
        <div class="field"><label>Category</label><div class="chips">${CATS.map(([k, l]) => chip("cat", k, l, d.cat === k)).join("")}</div></div>
        ${sub ? `<div class="field"><label>Type</label><div class="chips">${sub.map(([k, l]) => chip("slot", k, l, d.slot === k)).join("")}</div></div>` : ""}
        <div class="field"><label>Colour</label><div class="chips">${COLORS.map(([k, h]) => chip("color", k, cap(k), d.color === k, h)).join("")}</div></div>
        <div class="field"><label>Season</label><div class="chips">${[["all", "All year"], ["warm", "Summer"], ["cold", "Winter"]].map(([k, l]) => chip("season", k, l, d.season === k)).join("")}</div></div>
        <div class="field"><label>Occasion</label><div class="chips">${[["casual", "Casual"], ["smart", "Formal"]].map(([k, l]) => chip("style", k, l, d.style === k)).join("")}</div></div>
      </div>
    </div>${tabbar("home")}`);
  };

  /* ----- closet ----- */
  R.closet = () => {
    const f = S.filter;
    const keep = (i) => (!f.season || i.season === "all" || i.season === f.season) && (!f.style || i.style === f.style) && (!f.color || i.color === f.color);
    const chip = (g, v, l, sw) => `<button class="chip" data-act="filter" data-g="${g}" data-v="${v}" aria-pressed="${f[g] === v}">${sw ? `<span class="sw" style="background:${sw}"></span>` : ""}${l}</button>`;
    const usedColors = COLORS.filter(([k]) => DB.items.some((i) => i.color === k));
    const any = !f.season && !f.style && !f.color;
    const secs = CATS.map(([k, l]) => {
      const its = DB.items.filter((i) => i.cat === k && keep(i));
      return its.length ? `<div class="cat-title">${l}</div><div class="row">${its.map((i) => tile(i, { on: S.sel.has(i.id) })).join("")}</div>` : "";
    }).join("");
    const n = S.sel.size;
    return screen("has-tabs", `${appbar()}
    <div class="body">
      ${head("Your Closet", "Double tap items to add to your outfit")}
      <div class="chips"><button class="chip" data-act="filter-clear" aria-pressed="${any}">All</button>${chip("season", "warm", "Summer")}${chip("season", "cold", "Winter")}${chip("style", "casual", "Casual")}${chip("style", "smart", "Formal")}${usedColors.map(([k, h]) => chip("color", k, cap(k), h)).join("")}</div>
      <div class="pad" style="padding-bottom:0">${secs || '<p class="empty">Nothing matches these filters.</p>'}</div>
      <div class="closet-actions">
        ${n ? `<p class="sel-note"><b>${n}</b> item${n > 1 ? "s" : ""} selected · <button class="link" data-act="clear-sel">Clear</button></p>` : ""}
        <button class="btn btn-outline" data-act="to-match">Match outfit</button>
        <button class="btn btn-primary" data-act="to-stylist">${mmLabel}</button>
      </div>
    </div>${tabbar("closet")}`);
  };

  /* ----- manual match: the design's four rows ----- */
  const MATCH_ROWS = [
    ["Accessories", (i) => ACC_SLOTS.has(i.slot)],
    ["Upper body", (i) => i.slot === "top" || i.slot === "outer"],
    ["Lower body", (i) => i.slot === "bottom" || i.slot === "full"],
    ["Shoes", (i) => i.slot === "shoes"],
  ];
  R.match = () => {
    if (!S.match) S.match = new Set(S.sel);
    const m = S.match;
    return screen("has-tabs", `${appbar("#/closet")}
    <div class="body">
      ${head("Match outfit", "Double tap items to add to your outfit")}
      <div class="pad" style="padding-bottom:0">
        ${MATCH_ROWS.map(([l, fn]) => { const its = DB.items.filter(fn); return its.length ? `<div class="cat-title">${l}</div><div class="row">${its.map((i) => tile(i, { on: m.has(i.id), act: "m-pick" })).join("")}</div>` : ""; }).join("")}
      </div>
      <div class="closet-actions">
        <p class="sel-note">${m.size ? `<b>${m.size}</b> item${m.size > 1 ? "s" : ""} in this outfit · <button class="link" data-act="m-clear">Clear</button>` : "Pick at least two items"}</p>
        <button class="btn btn-primary" data-act="m-preview" ${m.size < 2 ? "disabled" : ""}>Preview outfit</button>
      </div>
    </div>${tabbar("closet")}`);
  };
  function matchPick(id) {
    const m = S.match, it = item(id);
    if (m.has(id)) { m.delete(id); return; }
    [...m].map(item).forEach((o) => {
      const same = o.slot === it.slot;
      if (same || (it.slot === "full" && ["top", "bottom"].includes(o.slot)) || (["top", "bottom"].includes(it.slot) && o.slot === "full")) m.delete(o.id);
    });
    m.add(id);
  }

  /* ----- save outfit + saved confirmation ----- */
  R.preview = () => {
    const p = S.preview;
    if (!p) { setTimeout(() => go("#/closet"), 0); return screen("", ""); }
    return screen("has-tabs", `${appbar(p.back)}
    <div class="body pad">
      ${head("Save outfit", "Save picture to add to your outfit collection")}
      <div style="width:236px;margin:0 auto">${board(p.ids, { label: `Look No. ${DB.lookNo}`, cls: "big" })}</div>
      <div class="chips center" style="margin-top:12px">${[["casual", "Casual"], ["smart", "Formal"]].map(([k, l]) => `<button class="chip" data-act="p-occ" data-v="${k}" aria-pressed="${p.occasion === k}">${l}</button>`).join("")}</div>
      <div class="stack" style="margin-top:14px">
        <button class="btn btn-outline" data-act="p-more">Add more items to this outfit</button>
        <button class="btn btn-primary" data-act="p-save">Save outfit</button>
      </div>
    </div>${tabbar(p.back.includes("stylist") ? "stylist" : "closet")}`);
  };
  R.outfitsaved = () => {
    const o = outfit(S.saved);
    if (!o) { setTimeout(() => go("#/outfits"), 0); return screen("", ""); }
    setTimeout(() => { if (location.hash === "#/outfitsaved") go("#/outfits"); }, 1900);
    return screen("has-tabs grey", `${appbar()}
    <div class="body pad" data-act="go" data-h="#/outfits">
      ${head("Saved new outfit", "Outfit added to your collection")}
      <div style="width:236px;margin:0 auto;position:relative">${board(o.items, { label: o.name, cls: "big" })}${notice("A new outfit was added successfully", "to your MATCH | ME collection!")}</div>
    </div>${tabbar("outfits")}`);
  };
  function saveOutfit(ids, occasion) {
    const o = { id: uid("look"), name: `Look No. ${DB.lookNo}`, items: [...ids], occasion, created: Date.now() };
    DB.lookNo++; DB.outfits.unshift(o); save();
    return o;
  }

  /* ----- stylist: "How about this look?" ----- */
  R.stylist = (seedId) => {
    if (seedId && item(seedId)) S.stylist = { seed: seedId, style: "", season: "", spin: 0, idx: 0 };
    const st = S.stylist;
    if (!st || !owned(st.seed)) {
      return screen("has-tabs", `${appbar()}
      <div class="body">
        ${head('How about <span class="orange">this look?</span>', "Pick one item and Match | Me builds complete outfits around it from your closet")}
        <div class="pad">${CATS.map(([k, l]) => { const its = DB.items.filter((i) => i.cat === k); return its.length ? `<div class="cat-title">${l}</div><div class="row">${its.map((i) => tile(i, { act: "st-seed" })).join("")}</div>` : ""; }).join("")}</div>
      </div>${tabbar("stylist")}`);
    }
    const seed = item(st.seed);
    const looks = generate(seed, st);
    st.looks = looks; st.idx = Math.min(st.idx, Math.max(0, looks.length - 1));
    const chip = (g, v, l) => `<button class="chip" data-act="st-opt" data-g="${g}" data-v="${v}" aria-pressed="${st[g] === v}">${l}</button>`;
    const shop = Object.entries(window.MM_SHOP).filter(([id]) => !owned(id)).map(([id, price]) => ({ ...item(id), price }))
      .filter((i) => i.slot !== seed.slot && (NEUTRAL.has(i.color) || NEUTRAL.has(seed.color) || i.color === seed.color || i.slot === "shoes" || ACC_SLOTS.has(i.slot))).slice(0, 3);
    return screen("has-tabs", `${appbar()}
    <div class="body">
      ${head('<span class="orange">How about this look?</span>', "")}
      <div class="seed">${tile(seed, { act: "noop", zoom: false })}<p><b>${esc(seed.name)}</b>Styled with pieces from your closet</p><button class="link" data-act="st-change">Change</button></div>
      <div class="chips" style="margin-top:10px">${chip("style", "casual", "Casual")}${chip("style", "smart", "Formal")}${chip("season", "warm", "Summer")}${chip("season", "cold", "Winter")}</div>
      ${looks.length ? `
      <div class="car-wrap">
        <div class="carousel" id="car">${looks.map((l, k) => `<div class="slide" data-k="${k}">${board(l.ids, { cls: "big" })}<p class="why">${esc(l.why)}</p></div>`).join("")}</div>
        <button class="car-arrow next" data-act="car" data-d="1" aria-label="Next look">${I.next}</button>
        <button class="car-arrow prev" data-act="car" data-d="-1" aria-label="Previous look">${I.prev}</button>
      </div>
      <p class="car-n" id="car-n">${st.idx + 1} / ${looks.length}</p>
      <div class="pad stack" style="margin-top:6px;padding-bottom:6px">
        <button class="btn btn-primary" data-act="st-save">Save outfit</button>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn btn-outline" data-act="st-edit">Edit look</button><button class="btn btn-outline" data-act="st-spin">More ideas</button></div>
      </div>` : `<p class="empty">Not enough items to style this piece yet.<br>Add shoes and a few basics to your closet.</p>`}
      ${shop.length ? `<div class="shop-strip"><h2>Complete the look</h2><p>Pieces you don't own yet that work with your ${esc(seed.name.toLowerCase())}</p>${shop.map((i) => `<div class="shop-card">${tile(i, { act: "noop", cls: "shop", zoom: false })}<div><b>${esc(i.name)}</b>₪${i.price}</div><button class="btn ${DB.wish.includes(i.id) ? "btn-primary" : "btn-outline"}" data-act="wish" data-id="${i.id}">${DB.wish.includes(i.id) ? "On wish list" : "Wish list"}</button></div>`).join("")}</div>` : ""}
      <div style="height:16px"></div>
    </div>${tabbar("stylist")}`);
  };

  /* ----- browse outfits ----- */
  R.outfits = () => {
    const planned = new Set(Object.values(DB.plan));
    const f = S.outFilter;
    const list = DB.outfits.filter((o) => f === "all" || (f === "planned" ? planned.has(o.id) : o.occasion === f));
    const chip = (v, l) => `<button class="chip" data-act="out-filter" data-v="${v}" aria-pressed="${f === v}">${l}</button>`;
    return screen("has-tabs", `${appbar()}
    <div class="body">
      ${head("Browse outfits", "Browse your outfits collection")}
      <div class="chips">${chip("all", "All")}${chip("casual", "Casual")}${chip("smart", "Formal")}${chip("planned", "Planned")}</div>
      <div class="pad" style="padding-top:10px">${list.length ? `<div class="pins">${list.map((o) => `<div class="pin ${S.pick === o.id ? "on" : ""}" role="button" tabindex="0" data-act="pin" data-id="${o.id}" aria-pressed="${S.pick === o.id}">${board(o.items, { label: o.name })}<button class="zoom" data-act="outfit" data-id="${o.id}" aria-label="Open ${esc(o.name)}">${I.zoom}</button></div>`).join("")}</div>` : `<p class="empty">No outfits here yet.<br><a class="link" href="#/stylist">Ask the Match | Me stylist</a></p>`}</div>
      <div class="closet-actions"><button class="btn btn-primary" data-act="choose" ${S.pick ? "" : "disabled"}>Choose your outfit</button>${S.pick ? "" : '<p class="sel-note">Tap a look to choose it for today</p>'}</div>
    </div>${tabbar("outfits")}`);
  };
  function openOutfit(id) {
    const o = outfit(id); if (!o) return;
    const days = Object.entries(DB.plan).filter(([, v]) => v === id).map(([d]) => d).sort();
    const next = days.find((d) => d >= TODAY);
    sheet(`<h2>${esc(o.name)}</h2><p class="sub">${o.occasion === "smart" ? "Formal" : "Casual"} · ${o.items.length} items${next ? ` · planned for ${fmtShort(next)}` : ""}</p>
      <div style="width:200px;margin:0 auto 12px">${board(o.items, { cls: "big" })}</div>
      <div class="row" style="margin-bottom:14px">${o.items.map((i) => tile(item(i), { act: "zoom" })).join("")}</div>
      <div class="field"><label for="plan-d">Plan it for a day</label><input type="date" id="plan-d" value="${next || TODAY}"></div>
      <div class="stack" style="margin-top:12px">
        <button class="btn btn-primary" data-act="plan-outfit" data-id="${o.id}">Add to calendar</button>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn btn-outline" data-act="edit-outfit" data-id="${o.id}">Edit outfit</button><button class="btn btn-outline" data-act="del-outfit" data-id="${o.id}">Delete</button></div>
      </div>`);
  }

  /* ----- calendar, stats, packing ----- */
  R.calendar = () => {
    const base = S.calMonth || new Date();
    const y = base.getFullYear(), mo = base.getMonth();
    const first = new Date(y, mo, 1), start = addDays(first, -((first.getDay() + 6) % 7));
    const tripDays = new Set(); DB.trips.forEach((t) => { for (let d = parseISO(t.from); iso(d) <= t.to; d = addDays(d, 1)) tripDays.add(iso(d)); });
    const cells = [];
    for (let k = 0; k < 42; k++) {
      const d = addDays(start, k), s = iso(d), o = outfit(DB.plan[s]);
      const main = o && item(o.items.find((i) => ["full", "top"].includes(item(i)?.slot)) || o.items[0]);
      cells.push(`<button class="day ${d.getMonth() !== mo ? "out" : ""} ${s === TODAY ? "today" : ""} ${tripDays.has(s) ? "trip" : ""}" data-act="day" data-d="${s}" aria-label="${fmtDay(s)}${o ? `, ${esc(o.name)}` : ""}">${d.getDate()}${main ? `<img src="${esc(main.img)}" alt="">` : ""}</button>`);
      if (k >= 34 && d.getMonth() !== mo && addDays(d, 1).getDay() === 1) break;
    }
    const wc = wearCounts(30);
    const top = Object.entries(wc).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const max = top[0]?.[1] || 1;
    const wc60 = wearCounts(60);
    const forgotten = DB.items.filter((i) => !wc60[i.id]);
    const monthName = first.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    return screen("has-tabs", `${appbar()}
    <div class="body">
      ${head("Outfit calendar", "Plan your looks ahead and see what you really wear")}
      <div class="cal-head"><button class="icon-btn" data-act="month" data-d="-1" aria-label="Previous month">${I.prev}</button><h2>${monthName}</h2><button class="icon-btn" data-act="month" data-d="1" aria-label="Next month">${I.next}</button></div>
      <div class="cal">${["M", "T", "W", "T", "F", "S", "S"].map((d) => `<span class="dow">${d}</span>`).join("")}${cells.join("")}</div>
      <div class="legend"><span><i style="border:1px solid var(--pink)"></i>Today</span><span><i style="background:#fff4e6"></i>Trip</span><span>Tap a day to plan</span></div>
      <div class="section"><h2>Most worn <span class="muted-s">last 30 days</span></h2>
        ${top.length ? `<div class="bars">${top.map(([id, n]) => `<div class="bar">${tile(item(id), { act: "zoom", zoom: false })}<span class="meter"><i style="width:${(n / max) * 100}%"></i></span><b>${n}×</b></div>`).join("")}</div>` : '<p class="muted-s">Plan a few outfits to see your stats.</p>'}
      </div>
      <div class="section"><h2>Forgotten items <span class="muted-s">${forgotten.length} not worn in 2 months</span></h2>
        <p class="muted-s" style="margin:-4px 0 8px">Tap one and Match | Me will style it for you.</p>
        <div class="row">${forgotten.slice(0, 12).map((i) => tile(i, { act: "st-seed", zoom: false })).join("")}</div>
      </div>
      <div class="section" id="trips"><h2>Packing lists <button class="link" data-act="new-trip">+ New trip</button></h2>
        ${DB.trips.length ? DB.trips.map(tripCard).join("") : '<p class="muted-s">Add a trip and plan an outfit for each day. Match | Me builds the packing list.</p>'}
      </div>
      <div style="height:18px"></div>
    </div>${tabbar("calendar")}`);
  };
  function tripCard(t) {
    const ids = new Set();
    for (let d = parseISO(t.from); iso(d) <= t.to; d = addDays(d, 1)) (outfit(DB.plan[iso(d)])?.items || []).forEach((i) => ids.add(i));
    const list = [...ids].map(item).filter(Boolean);
    const done = list.filter((i) => t.packed[i.id]).length;
    return `<div class="trip-card"><h3>${esc(t.name)} <button class="link" data-act="del-trip" data-id="${t.id}" style="font-weight:400;font-size:11px">Remove</button></h3>
      <p>${fmtShort(t.from)} – ${fmtShort(t.to)} · ${list.length ? `${done}/${list.length} packed` : "plan outfits for these days to fill the list"}</p>
      <div class="pack">${list.map((i) => `<label class="${t.packed[i.id] ? "done" : ""}"><input type="checkbox" data-act="pack" data-trip="${t.id}" data-id="${i.id}" ${t.packed[i.id] ? "checked" : ""}>${tile(i, { act: "noop", zoom: false })}<span>${esc(i.name)}</span></label>`).join("")}</div></div>`;
  }
  function openDay(s) {
    const o = outfit(DB.plan[s]);
    sheet(`<h2>${fmtDay(s)}</h2><p class="sub">${o ? `Planned: ${esc(o.name)}` : "Choose an outfit for this day"}</p>
      ${o ? `<div style="width:170px;margin:0 auto 12px">${board(o.items, { cls: "big" })}</div>` : ""}
      <div class="pick-list">${DB.outfits.map((x) => `<button class="${o && x.id === o.id ? "on" : ""}" data-act="pick-day" data-d="${s}" data-id="${x.id}">${board(x.items)}<div class="cap">${esc(x.name)}</div></button>`).join("")}</div>
      ${o ? `<button class="btn btn-outline" data-act="unplan" data-d="${s}">Clear this day</button>` : `<a class="btn btn-outline" href="#/stylist" data-act="close">Create a new look</a>`}`);
  }

  /* ----- wish list & about ----- */
  R.wishlist = () => {
    const list = DB.wish.map((id) => ({ ...item(id), price: window.MM_SHOP[id] })).filter((i) => i.id);
    return screen("has-tabs", `${appbar("#/home")}
    <div class="body pad">
      ${head("Wish list", "Pieces saved from Match | Me suggestions")}
      ${list.length ? list.map((i) => `<div class="shop-card">${tile(i, { act: "noop", cls: "shop", zoom: false })}<div><b>${esc(i.name)}</b>₪${i.price}</div><button class="btn btn-primary" data-act="bought" data-id="${i.id}" style="width:auto;height:30px;padding:0 12px;font-size:10.5px">I bought it</button></div>`).join("") : '<p class="empty">Nothing saved yet.<br>The stylist suggests pieces under each look.</p>'}
      <p class="muted-s" style="margin-top:18px">In the full product these link to partner stores. In this demo, “I bought it” moves the piece into your closet.</p>
    </div>${tabbar("")}`);
  };
  R.about = () => screen("has-tabs", `${appbar("#/home")}
    <div class="body pad about">
      ${head("About Match | Me", "")}
      <p><b>Match | Me</b> is a closet organizer, outfit planner and personal stylist: Pinterest meets Tinder for your own wardrobe.</p>
      <p>Photograph a piece, tag it and it lands in your virtual closet. Mix and match outfits by hand, or ask the Match | Me stylist to build looks around one item. Plan outfits on a calendar, get a packing list for trips and see which pieces you never wear.</p>
      <p class="muted-s">This is a working demo. The stylist is a rule-based stand-in for the AI model (it matches colour, season and occasion), and everything is stored only in this browser.</p>
      <p class="muted-s">Designed and built by Liat Inbar.</p>
    </div>${tabbar("")}`);

  /* =================== router =================== */
  function route() {
    closeOverlay();
    const [name, a] = location.hash.replace(/^#\/?/, "").split("/");
    const open = ["", "splash", "signin"];
    if (!open.includes(name || "") && !DB.signedIn) { go("#/signin"); return; }
    const fn = R[name || "splash"] || R.home;
    app.innerHTML = fn(a ? decodeURIComponent(a) : undefined);
    device.classList.toggle("light-status", !!app.querySelector(".light-status"));
    if (name === "photo") mountPhoto();
    if (name === "stylist") mountCarousel();
  }

  /* ----- carousel ----- */
  function mountCarousel() {
    const car = $("#car"); if (!car) return;
    const st = S.stylist;
    const sync = () => { const n = $("#car-n"); if (n) n.textContent = `${st.idx + 1} / ${car.children.length}`; app.querySelector(".car-arrow.prev")?.toggleAttribute("hidden", st.idx === 0); app.querySelector(".car-arrow.next")?.toggleAttribute("hidden", st.idx === car.children.length - 1); };
    const toIdx = (k, smooth = true) => { const s = car.children[k]; if (s) car.scrollTo({ left: s.offsetLeft - 22, behavior: smooth ? "smooth" : "auto" }); sync(); };
    toIdx(st.idx, false);
    let t; car.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => {
      let best = 0, bd = 1e9;
      [...car.children].forEach((c, k) => { const d = Math.abs(c.offsetLeft - 22 - car.scrollLeft); if (d < bd) { bd = d; best = k; } });
      st.idx = best; sync();
    }, 80); });
    car._to = toIdx;
  }


  /* ----- photo editor ----- */
  /* demo = the sample mirror photo: its cut-out is the ready skirt from the design */
  const DEMO_CUT = new Image(); DEMO_CUT.src = "assets/items/dress-3.png";
  function startPhoto(srcCanvas, demo = false) {
    S.photo = { src: srcCanvas, rot: 0, crop: demo ? { x: 0.28, y: 0.27, w: 0.42, h: 0.55 } : { x: 0.04, y: 0.04, w: 0.92, h: 0.92 }, cut: false, step: "edit", demo };
    go("#/photo/edit");
  }
  /* what the Customize / Save steps show: the cropped photo, or for the demo photo the clean cut-out */
  function stepSource(p) {
    if (p.demo && p.cut && DEMO_CUT.complete) {
      const c = document.createElement("canvas"); c.width = DEMO_CUT.naturalWidth; c.height = DEMO_CUT.naturalHeight;
      const x = c.getContext("2d"); x.drawImage(DEMO_CUT, 0, 0);
      const im = x.getImageData(0, 0, c.width, c.height); // white tile background → transparent
      for (let k = 0; k < im.data.length; k += 4) if (im.data[k] > 242 && im.data[k + 1] > 242 && im.data[k + 2] > 242) im.data[k + 3] = 0;
      x.putImageData(im, 0, 0); return { src: c, ready: true };
    }
    return { src: cropped(p), ready: false };
  }
  function fileToPhoto(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1100 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); startPhoto(c);
    };
    img.onerror = () => toast("That photo couldn't be opened", "Try a JPG or PNG.");
    img.src = url;
  }
  function rotated(p) {
    const r = ((p.rot % 360) + 360) % 360, s = p.src;
    const c = document.createElement("canvas"); c.width = r % 180 ? s.height : s.width; c.height = r % 180 ? s.width : s.height;
    const x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate((r * Math.PI) / 180); x.drawImage(s, -s.width / 2, -s.height / 2);
    return c;
  }
  function cropped(p) {
    const r = rotated(p), cr = p.crop;
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(r.width * cr.w)); c.height = Math.max(1, Math.round(r.height * cr.h));
    c.getContext("2d").drawImage(r, r.width * cr.x, r.height * cr.y, c.width, c.height, 0, 0, c.width, c.height);
    return c;
  }
  /* draws src contain-fitted on canvas; returns the image box in canvas px */
  function fit(canvas, src, { cut = false } = {}) {
    const W = canvas.width, H = canvas.height, ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    const s = Math.min(W / src.width, H / src.height) * 0.94, w = src.width * s, h = src.height * s, x = (W - w) / 2, y = (H - h) / 2;
    if (!cut) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); ctx.drawImage(src, x, y, w, h); return { x, y, w, h }; }
    const tmp = document.createElement("canvas"); tmp.width = W; tmp.height = H; const t = tmp.getContext("2d");
    t.fillStyle = "#fff"; t.fillRect(0, 0, W, H); t.drawImage(src, x, y, w, h);
    const left = removeBackdrop(t, W, H);
    if (left < 0.03) return null;
    ctx.drawImage(tmp, 0, 0);
    return { x, y, w, h };
  }
  /* Flood-fills from the frame edges, removing pixels close to the backdrop colours
     sampled along the border. Returns the share of the frame still opaque. */
  function removeBackdrop(ctx, W, H) {
    const im = ctx.getImageData(0, 0, W, H), d = im.data, seen = new Uint8Array(W * H), stack = [];
    const border = []; for (let x = 0; x < W; x += 6) border.push(x, (H - 1) * W + x); for (let y = 0; y < H; y += 6) border.push(y * W, y * W + W - 1);
    const refs = [], counts = new Map(), keyOf = (k) => `${d[k * 4] >> 4},${d[k * 4 + 1] >> 4},${d[k * 4 + 2] >> 4}`;
    border.forEach((k) => { const key = keyOf(k); counts.set(key, (counts.get(key) || 0) + 1); if (counts.get(key) === 3) refs.push([d[k * 4], d[k * 4 + 1], d[k * 4 + 2]]); });
    const tol = 34 * 34;
    const isBg = (k) => { const a = k * 4; for (const r of refs) { const dr = d[a] - r[0], dg = d[a + 1] - r[1], db = d[a + 2] - r[2]; if (dr * dr + dg * dg + db * db < tol) return true; } return false; };
    border.forEach((k) => stack.push(k));
    while (stack.length) {
      const k = stack.pop();
      if (seen[k] || !isBg(k)) continue;
      seen[k] = 1; d[k * 4 + 3] = 0;
      const x = k % W;
      if (x > 0) stack.push(k - 1); if (x < W - 1) stack.push(k + 1);
      if (k >= W) stack.push(k - W); if (k < W * (H - 1)) stack.push(k + W);
    }
    let left = 0;
    for (let k = 0; k < W * H; k++) if (!seen[k]) { left++; const x = k % W; if ((x > 0 && seen[k - 1]) || (x < W - 1 && seen[k + 1]) || seen[k - W] || seen[k + W]) d[k * 4 + 3] = 150; }
    ctx.putImageData(im, 0, 0);
    return left / (W * H);
  }
  function mountPhoto() {
    const p = S.photo, stage = $("#stage"); if (!p || !stage) return;
    const canvas = stage.querySelector("canvas");
    if (p.step === "edit") {
      const box = fit(canvas, rotated(p)), k = stage.clientWidth / canvas.width;
      const ib = { x: box.x * k, y: box.y * k, w: box.w * k, h: box.h * k };
      const crop = $("#crop");
      const place = () => { const c = p.crop; Object.assign(crop.style, { left: `${ib.x + c.x * ib.w}px`, top: `${ib.y + c.y * ib.h}px`, width: `${c.w * ib.w}px`, height: `${c.h * ib.h}px` }); };
      place();
      let drag = null;
      crop.addEventListener("pointerdown", (e) => { drag = { h: e.target.dataset.h || "move", x: e.clientX, y: e.clientY, c: { ...p.crop } }; crop.setPointerCapture(e.pointerId); e.preventDefault(); });
      crop.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const dx = (e.clientX - drag.x) / ib.w, dy = (e.clientY - drag.y) / ib.h, c = { ...drag.c }, min = 0.12;
        if (drag.h === "move") { c.x = Math.min(1 - c.w, Math.max(0, c.x + dx)); c.y = Math.min(1 - c.h, Math.max(0, c.y + dy)); }
        else {
          if (drag.h.includes("w")) { const nx = Math.min(c.x + c.w - min, Math.max(0, c.x + dx)); c.w += c.x - nx; c.x = nx; }
          if (drag.h.includes("e")) c.w = Math.min(1 - c.x, Math.max(min, c.w + dx));
          if (drag.h.includes("n")) { const ny = Math.min(c.y + c.h - min, Math.max(0, c.y + dy)); c.h += c.y - ny; c.y = ny; }
          if (drag.h.includes("s")) c.h = Math.min(1 - c.y, Math.max(min, c.h + dy));
        }
        p.crop = c; place();
      });
      const end = () => { drag = null; };
      crop.addEventListener("pointerup", end); crop.addEventListener("pointercancel", end);
    } else {
      const s = stepSource(p);
      if (s.ready) { const ctx = canvas.getContext("2d"); ctx.clearRect(0, 0, canvas.width, canvas.height); const k = Math.min(canvas.width / s.src.width, canvas.height / s.src.height) * 0.94; ctx.drawImage(s.src, (canvas.width - s.src.width * k) / 2, (canvas.height - s.src.height * k) / 2, s.src.width * k, s.src.height * k); return; }
      const ok = fit(canvas, s.src, { cut: p.cut });
      if (!ok) { p.cut = false; fit(canvas, cropped(p)); stage.classList.remove("checker"); setTimeout(() => { route(); toast("Couldn't separate the item", "Try a plainer backdrop that contrasts with it."); }, 0); }
    }
  }
  function photoToItem() {
    const p = S.photo, c = document.createElement("canvas"); c.width = 300; c.height = 392;
    const s = stepSource(p);
    if (s.ready) { const x = c.getContext("2d"), k = Math.min(c.width / s.src.width, c.height / s.src.height) * 0.94; x.drawImage(s.src, (c.width - s.src.width * k) / 2, (c.height - s.src.height * k) / 2, s.src.width * k, s.src.height * k); }
    else if (!fit(c, s.src, { cut: p.cut })) fit(c, s.src);
    const ctx = c.getContext("2d"), im = ctx.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const k = (y * c.width + x) * 4; const bg = im[k + 3] < 20 || (im[k] > 245 && im[k + 1] > 245 && im[k + 2] > 245); if (!bg) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    let out = c;
    if (x1 > x0 && y1 > y0) {
      const w = x1 - x0 + 1, h = y1 - y0 + 1, fw = Math.max(w, h * 0.73) + 20, fh = fw / 0.73;
      out = document.createElement("canvas"); out.width = 216; out.height = 296;
      const o = out.getContext("2d");
      if (!p.cut) { o.fillStyle = "#fff"; o.fillRect(0, 0, out.width, out.height); }
      o.drawImage(c, x0 - (fw - w) / 2, y0 - (fh - h) / 2, fw, fh, 0, 0, out.width, out.height);
    }
    return { img: out.toDataURL("image/png"), color: dominantColor(out) };
  }
  function dominantColor(c) {
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0, n = 0;
    for (let k = 0; k < d.length; k += 16) { if (d[k + 3] < 120) continue; if (d[k] > 240 && d[k + 1] > 240 && d[k + 2] > 240) continue; r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; }
    if (!n) return "white";
    r /= n; g /= n; b /= n;
    let best = "grey", bd = 1e9;
    COLORS.forEach(([name, hex]) => { const full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex; const v = parseInt(full.slice(1), 16); const dr = r - (v >> 16), dg = g - ((v >> 8) & 255), db = b - (v & 255); const dd = dr * dr * 2 + dg * dg * 4 + db * db * 3; if (dd < bd) { bd = dd; best = name; } });
    return best;
  }

  /* ----- item zoom card (design: enlarged item with ×) ----- */
  function openZoom(id) {
    const it = item(id); if (!it) return;
    const inOut = DB.outfits.filter((o) => o.items.includes(id)).length;
    const worn = wearCounts(60)[id] || 0, mine = owned(id);
    const inMatch = location.hash.startsWith("#/match");
    const selected = inMatch ? S.match?.has(id) : S.sel.has(id);
    overlay.innerHTML = `<div class="scrim soft" data-act="close"></div><div class="zoom-card" role="dialog" aria-modal="true" aria-label="${esc(it.name)}">
      <button class="zc-x" data-act="close" aria-label="Close">${I.close}</button>
      <div class="zc-img"><img src="${esc(it.img)}" alt="${esc(it.name)}"></div>
      <h2>${esc(it.name)}</h2>
      <div class="meta"><span>${CATS.find(([k]) => k === it.cat)?.[1] || ""}</span><span>${cap(it.color)}</span><span>${it.season === "all" ? "All year" : it.season === "warm" ? "Summer" : "Winter"}</span><span>${it.style === "smart" ? "Formal" : "Casual"}</span></div>
      <p class="sub">In ${inOut} outfit${inOut === 1 ? "" : "s"} · worn ${worn}× in 2 months</p>
      ${mine ? `<div class="stack">
        <button class="btn btn-primary" data-act="style-item" data-id="${id}">Style it with ${mmLabel}</button>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn btn-outline" data-act="${inMatch ? "zc-match" : "toggle-sel"}" data-id="${id}">${selected ? "Remove" : "Add to outfit"}</button><button class="btn btn-outline" data-act="del-item" data-id="${id}">Delete</button></div></div>` : ""}
    </div>`;
  }

  /* =================== events =================== */
  let tapTimer = null;
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) { if (overlay.querySelector(".menu") && !e.target.closest(".menu")) closeOverlay(); return; }
    const act = el.dataset.act, id = el.dataset.id;
    switch (act) {
      case "close": closeOverlay(); break;
      case "go": go(el.dataset.h); break;
      case "sso": alertBox(`“Match | Me” Wants to Use “${el.dataset.p}” to Sign In`, "This allows the app and website to share information about you.", "Cancel", "Continue", "signin"); break;
      case "signin": DB.signedIn = true; save(); closeOverlay(); go("#/welcome"); break;
      case "menu":
        if (overlay.querySelector(".menu")) { closeOverlay(); break; }
        overlay.innerHTML = `<div class="menu" role="menu"><a href="#/tour/1">Quick tour</a><a href="#/wishlist">Wish list${DB.wish.length ? ` (${DB.wish.length})` : ""}</a><a href="#/calendar" data-act="to-trips">Packing lists</a><a href="#/about">About Match | Me</a><hr><button data-act="reset">Reset demo closet</button><button data-act="signout">Sign out</button></div>`;
        break;
      case "to-trips": setTimeout(() => $("#trips")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120); break;
      case "reset": DB = fresh(); DB.signedIn = true; save(); S.sel.clear(); S.match = null; S.stylist = null; S.pick = null; closeOverlay(); route(); toast("Demo closet restored"); break;
      case "signout": DB.signedIn = false; save(); closeOverlay(); go("#/signin"); break;

      /* upload */
      case "camera": alertBox("“Match | Me” Would Like to Access the Camera", "To add items from your closet, we need access to your camera.", "Don’t Allow", "OK", "camera-ok"); break;
      case "camera-ok": closeOverlay(); go("#/camera"); break;
      case "gallery": $("#pick-gallery").click(); break;
      case "flip": toast("Demo camera", "It always shows the sample photo."); break;
      case "shoot": {
        const v = $("#cam-view"); if (!v || !v.naturalWidth) break;
        const c = document.createElement("canvas"); c.width = v.naturalWidth; c.height = v.naturalHeight;
        c.getContext("2d").drawImage(v, 0, 0);
        device.classList.add("flash"); setTimeout(() => device.classList.remove("flash"), 250);
        startPhoto(c, true);
        break;
      }
      case "rotate": S.photo.rot += 90; S.photo.crop = { x: 0.04, y: 0.04, w: 0.92, h: 0.92 }; route(); break;
      case "to-step": { const s = el.dataset.s; if (s === "customize" && S.photo.step === "edit") S.photo.cut = true; go(`#/photo/${s}`); break; }
      case "cut": { if (S.photo.step === "edit") { S.photo.cut = true; go("#/photo/customize"); } else { S.photo.cut = !S.photo.cut; route(); } break; }
      case "reset-photo": Object.assign(S.photo, { rot: 0, crop: { x: 0.04, y: 0.04, w: 0.92, h: 0.92 }, cut: false }); go("#/photo/edit"); if (location.hash === "#/photo/edit") route(); break;
      case "save-photo": {
        const r = photoToItem();
        S.draft = S.photo.demo && S.photo.cut ? { img: r.img, name: "Printed midi skirt", cat: "dresses", slot: "bottom", color: "olive", season: "all", style: "casual", print: true } : { img: r.img, name: "", cat: "tops", slot: "top", color: r.color, season: "all", style: "casual" };
        go("#/saved");
        break;
      }
      case "draft": {
        const d = S.draft, g = el.dataset.g, v = el.dataset.v;
        d[g] = v; if (g === "cat") d.slot = SLOT_OF[v];
        d.name = $("#iname")?.value || d.name;
        keepScroll(route);
        break;
      }
      case "add-item": {
        const d = S.draft; d.name = ($("#iname")?.value || "").trim() || `My ${CATS.find(([k]) => k === d.cat)[1].toLowerCase().split(" ")[0].replace(/s$/, "")}`;
        const it = { id: uid("mine"), name: d.name, cat: d.cat, slot: d.slot, color: d.color, season: d.season, style: d.style, img: d.img, custom: true, ...(d.print ? { print: true } : {}) };
        DB.items.unshift(it);
        if (!save()) { DB.items.shift(); break; }
        S.draft = null; S.photo = null;
        const then = el.dataset.then;
        if (then === "match") { S.match = new Set([it.id]); go("#/match"); }
        else if (then === "stylist") { S.sel = new Set([it.id]); S.filter = { season: "", style: "", color: "" }; go("#/closet"); setTimeout(() => { const t = $(`.tile[data-id="${it.id}"]`); t?.scrollIntoView({ block: "nearest", inline: "nearest" }); openZoom(it.id); }, 350); }
        else { go("#/closet"); setTimeout(() => toast("Added to your wardrobe", it.name), 250); }
        break;
      }

      /* closet */
      case "zoom": e.stopPropagation(); openZoom(id); break;
      case "item": clearTimeout(tapTimer); tapTimer = setTimeout(() => openZoom(id), 280); break;
      case "filter": { const g = el.dataset.g, v = el.dataset.v; S.filter[g] = S.filter[g] === v ? "" : v; keepScroll(route); break; }
      case "filter-clear": S.filter = { season: "", style: "", color: "" }; route(); break;
      case "clear-sel": S.sel.clear(); keepScroll(route); break;
      case "to-match": S.match = new Set(S.sel); go("#/match"); break;
      case "to-stylist": { const first = [...S.sel][0]; go(first ? `#/stylist/${first}` : "#/stylist"); break; }
      case "toggle-sel": S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); closeOverlay(); keepScroll(route, true); break;
      case "zc-match": matchPick(id); closeOverlay(); keepScroll(route, true); break;
      case "style-item": closeOverlay(); go(`#/stylist/${id}`); break;
      case "del-item": {
        if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.textContent = "Tap to confirm"; break; }
        DB.items = DB.items.filter((i) => i.id !== id); DB.outfits.forEach((o) => { o.items = o.items.filter((x) => x !== id); });
        DB.outfits = DB.outfits.filter((o) => o.items.length >= 2); S.sel.delete(id); S.match?.delete(id); save(); closeOverlay(); keepScroll(route, true); toast("Item removed from your closet");
        break;
      }

      /* match & save outfit */
      case "m-pick": matchPick(id); keepScroll(route, true); break;
      case "m-clear": S.match.clear(); keepScroll(route); break;
      case "m-preview": S.preview = { ids: [...S.match], back: "#/match", occasion: guessOcc([...S.match]) }; go("#/preview"); break;
      case "p-occ": S.preview.occasion = el.dataset.v; route(); break;
      case "p-more": S.match = new Set(S.preview.ids); go("#/match"); break;
      case "p-save": { const o = saveOutfit(S.preview.ids, S.preview.occasion); S.saved = o.id; S.sel.clear(); S.match = null; S.preview = null; go("#/outfitsaved"); break; }

      /* stylist */
      case "st-seed": closeOverlay(); go(`#/stylist/${id}`); break;
      case "st-change": sheet(`<h2>Style another item</h2><p class="sub">Pick the piece you want to build a look around</p>${CATS.map(([k, l]) => { const its = DB.items.filter((i) => i.cat === k); return its.length ? `<div class="cat-title">${l}</div><div class="row">${its.map((i) => tile(i, { act: "st-seed", zoom: false })).join("")}</div>` : ""; }).join("")}`); break;
      case "st-opt": { const st = S.stylist, g = el.dataset.g, v = el.dataset.v; st[g] = st[g] === v ? "" : v; st.idx = 0; keepScroll(route); break; }
      case "st-spin": S.stylist.spin++; S.stylist.idx = 0; keepScroll(route); toast("Fresh ideas", "Swipe through the new looks"); break;
      case "car": { const car = $("#car"), st = S.stylist; const n = car.children.length; st.idx = Math.min(n - 1, Math.max(0, st.idx + Number(el.dataset.d))); car._to(st.idx); break; }
      case "st-save": { const l = S.stylist.looks[S.stylist.idx]; if (!l) break; S.preview = { ids: l.ids, back: "#/stylist", occasion: S.stylist.style || guessOcc(l.ids) }; go("#/preview"); break; }
      case "st-edit": { const l = S.stylist.looks[S.stylist.idx]; if (!l) break; S.match = new Set(l.ids); go("#/match"); break; }
      case "wish": { const i = DB.wish.indexOf(id); i >= 0 ? DB.wish.splice(i, 1) : DB.wish.push(id); save(); keepScroll(route); toast(i >= 0 ? "Removed from wish list" : "Saved to your wish list"); break; }
      case "bought": { DB.wish = DB.wish.filter((x) => x !== id); DB.items.unshift({ ...CAT.get(id), img: `assets/items/${id}.png` }); save(); route(); toast("Moved into your closet", "Match | Me can style it now."); break; }

      /* outfits */
      case "out-filter": S.outFilter = el.dataset.v; route(); break;
      case "pin": S.pick = S.pick === id ? null : id; keepScroll(route); break;
      case "choose": { if (!S.pick) break; DB.plan[TODAY] = S.pick; save(); const o = outfit(S.pick); S.pick = null; go("#/calendar"); setTimeout(() => toast("Today's outfit is set", o?.name), 250); break; }
      case "outfit": e.stopPropagation(); openOutfit(id); break;
      case "plan-outfit": { const d = $("#plan-d").value; if (!d) break; DB.plan[d] = id; save(); closeOverlay(); route(); toast("Added to your calendar", fmtDay(d)); break; }
      case "edit-outfit": { const o = outfit(id); S.match = new Set(o.items); closeOverlay(); go("#/match"); break; }
      case "del-outfit": {
        if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.textContent = "Tap to confirm"; break; }
        DB.outfits = DB.outfits.filter((o) => o.id !== id); Object.keys(DB.plan).forEach((d) => { if (DB.plan[d] === id) delete DB.plan[d]; }); save(); closeOverlay(); route(); toast("Outfit deleted");
        break;
      }

      /* calendar */
      case "month": { const b = S.calMonth || new Date(); S.calMonth = new Date(b.getFullYear(), b.getMonth() + Number(el.dataset.d), 1); route(); break; }
      case "day": openDay(el.dataset.d); break;
      case "pick-day": DB.plan[el.dataset.d] = id; save(); closeOverlay(); keepScroll(route); toast("Outfit planned", fmtDay(el.dataset.d)); break;
      case "unplan": delete DB.plan[el.dataset.d]; save(); closeOverlay(); keepScroll(route); break;
      case "new-trip": {
        const a = iso(addDays(new Date(), 14)), b = iso(addDays(new Date(), 16));
        sheet(`<h2>New trip</h2><p class="sub">Plan an outfit for each day and your packing list fills itself</p>
          <div class="field"><label for="t-name">Where to?</label><input id="t-name" placeholder="e.g. Paris" maxlength="30"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="t-from">From</label><input type="date" id="t-from" value="${a}"></div><div class="field"><label for="t-to">To</label><input type="date" id="t-to" value="${b}"></div></div>
          <div class="stack" style="margin-top:16px"><button class="btn btn-primary" data-act="add-trip">Create packing list</button></div>`);
        break;
      }
      case "add-trip": {
        const name = $("#t-name").value.trim() || "My trip", from = $("#t-from").value, to = $("#t-to").value;
        if (!from || !to || to < from) { toast("Check the dates", "The trip should end after it starts."); break; }
        DB.trips.push({ id: uid("trip"), name, from, to, packed: {} }); save(); closeOverlay(); S.calMonth = parseISO(from); route();
        setTimeout(() => { $("#trips")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); toast("Trip added", "Tap its days in the calendar to plan outfits."); }, 150);
        break;
      }
      case "del-trip": DB.trips = DB.trips.filter((t) => t.id !== id); save(); keepScroll(route); break;
      case "pack": { const t = DB.trips.find((x) => x.id === el.dataset.trip); t.packed[id] = el.checked; save(); keepScroll(route); break; }
      case "noop": break;
    }
  });
  /* double tap a closet tile = add it to the outfit (design: "Double tap items to add to your outfit") */
  document.addEventListener("dblclick", (e) => {
    const el = e.target.closest('[data-act="item"]');
    if (!el || e.target.closest(".zoom")) return;
    clearTimeout(tapTimer);
    const id = el.dataset.id;
    S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id);
    keepScroll(route, true);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOverlay();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches('.tile[role="button"], .pin[role="button"]')) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "pick-camera" || e.target.id === "pick-gallery") { fileToPhoto(e.target.files[0]); e.target.value = ""; }
  });

  function guessOcc(ids) { const its = ids.map(item).filter(Boolean); return its.filter((i) => i.style === "smart").length > its.length / 2 ? "smart" : "casual"; }
  function keepScroll(fn, rows = false) {
    const b = $(".body"), y = b ? b.scrollTop : 0;
    const rs = rows ? [...document.querySelectorAll(".row")].map((r) => r.scrollLeft) : [];
    fn();
    const nb = $(".body"); if (nb) { nb.scrollTop = y; nb.closest(".screen").style.animation = "none"; }
    if (rows) document.querySelectorAll(".row").forEach((r, k) => { r.scrollLeft = rs[k] || 0; });
  }

  // every visit starts from the splash, like opening the app
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  window.addEventListener("hashchange", route);
  // the page itself never scrolls (keeps the phone frame in place when embedded)
  window.addEventListener("scroll", () => { if (window.scrollY || window.scrollX) window.scrollTo(0, 0); });
  route();
})();

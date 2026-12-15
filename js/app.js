/* STYLR. – Frontend v1. Alles läuft lokal; localStorage ersetzt vorerst die Datenbank. */
const $ = s => document.querySelector(s);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
const S = {
  closet: load("stylr.closet", ITEMS),
  saved: load("stylr.saved", {outfits: [], insp: [], wish: []}),
  oc: {occasion: "Everyday", style: "Minimal", weather: "Sunny", note: ""},
  n: 0, outfit: null, outs: null, pref: load("stylr.pref", {items: {}, outs: {}}), f: {q: "", cat: "All", color: "All", style: "All"}, tab: "outfits", img: null
};
const persist = () => { try { localStorage.setItem("stylr.closet", JSON.stringify(S.closet)); localStorage.setItem("stylr.saved", JSON.stringify(S.saved)); localStorage.setItem("stylr.pref", JSON.stringify(S.pref)) } catch (e) { toast("Speicher voll – Bild zu groß") } };
const toast = t => { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2000) };
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));

/* ---------- Illustrationen (Platzhalter für echte Fotos: item.img setzen) ---------- */
const SH = {
  top: '<path d="M32 18l16-8c4 9 14 9 18 0l16 8 12 24-15 6v44H35V48l-15-6z"/>',
  pants: '<path d="M34 12h42l6 88H60L55 44l-5 56H28z"/>',
  jacket: '<path d="M30 16l15-6 10 10 10-10 15 6 14 28-12 6v46H28V50L16 44z"/><path d="M55 20v76" fill="none" stroke="rgba(0,0,0,.2)"/>',
  shoes: '<path d="M10 66c22 0 28-20 32-28l14 8c6 6 22 8 44 12v16H10z"/>',
  acc: '<rect x="28" y="42" width="54" height="44" rx="6"/><path d="M42 42c0-22 26-22 26 0" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/>'
};
const key = c => ({"Tops": "top", "T-Shirts": "top", "Shirts": "top", "Pants": "pants", "Jeans": "pants", "Jackets": "jacket", "Shoes": "shoes", "Accessories": "acc"}[c]);
const shape = (cat, hex) => `<g fill="${hex}" stroke="rgba(0,0,0,.15)">${SH[key(cat)]}</g>`;
const uri = svg => "data:image/svg+xml," + encodeURIComponent(svg);
const art = (cat, hex) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 110"><rect width="110" height="110" fill="#DED5C8"/>${shape(cat, hex)}</svg>`);
const imgOf = i => i.img || art(i.cat, COLORS[i.color] || "#A99C8A");
/* Foto-Plätze: assets/hero.jpg, assets/looks/<id>.jpg, assets/items/<id>.jpg. Fehlt ein Foto, erscheint die Illustration. */
const withFb = (src, fb, alt) => `<img src="${src}" data-f="${fb}" alt="${esc(alt)}" onerror="this.onerror=null;this.src=this.dataset.f">`;
const itemImg = i => i.img ? `<img src="${i.img}" alt="${esc(i.name)}">` : withFb(`assets/items/${i.id}.jpg`, art(i.cat, COLORS[i.color] || "#A99C8A"), i.name);
const lookImg = l => withFb(`assets/looks/${l.id}.jpg`, uri(lookArt(l)), l.title);
function lookArt(l) {
  const rows = Math.ceil(l.pieces.length / 2), H = Math.max(300 * l.h, 130 + rows * 140);
  const g = l.pieces.map((p, i) => `<g transform="translate(${20 + (i % 2) * 140} ${40 + Math.floor(i / 2) * 140}) scale(1.2)">${shape(p.cat, COLORS[p.color])}</g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 ${H}"><rect width="300" height="${H}" fill="${l.tone}"/>${g}<text x="20" y="${H - 28}" font-family="Georgia,serif" font-size="26" fill="#292722">${esc(l.title)}</text></svg>`;
}

/* ---------- Outfit-Logik (später durch KI-API ersetzen: async generate(oc)) ---------- */
function gen(oc, n) {
  const o = {}, t = oc.temp === "" || oc.temp == null ? null : +oc.temp, cold = ["Cold", "Rainy"].includes(oc.weather) || (t != null && t <= 12), nt = String(oc.note || "").toLowerCase(), ex = [...nt.matchAll(/(?:no|keine?n?|without|ohne)\s+([a-zäöü-]+)/g)].map(m => m[1]), formal = ["Business", "Special Event", "Date"].includes(oc.occasion);
  for (const [slot, cats] of Object.entries(SLOTS)) {
    if (slot === "layer" && t != null && t >= 24) continue;
    if (slot === "layer" && !cold && !formal && oc.style !== "Old Money") continue;
    if (slot === "acc" && !["Date", "Special Event", "Business", "Party"].includes(oc.occasion)) continue;
    const c = S.closet.filter(i => cats.includes(i.cat) && !ex.some(w => (i.cat + " " + i.name).toLowerCase().includes(w.replace(/s$/, "")))).map(i => ({i, s: (S.pref.items[i.id] || 0) + (/simple|schlicht|minimal|clean/.test(nt) && i.style === "Minimal") + (i.style === oc.style) * 2 + (formal && ["Shirts", "Pants"].includes(i.cat)) + (cold && i.cat === "Tops") + (!cold && i.cat === "T-Shirts" && ["Everyday", "School"].includes(oc.occasion))})).sort((a, b) => b.s - a.s);
    if (c.length) o[slot] = c[n % c.length].i.id;
  }
  return o;
}
const NEUTRAL = ["Cream", "White", "Black", "Taupe", "Grey", "Camel", "Navy"];
function why(o, oc) {
  const it = Object.values(o).map(id => S.closet.find(i => i.id === id)).filter(Boolean), m = it.filter(i => i.style === oc.style).length, cols = [...new Set(it.map(i => i.color))], p = [];
  p.push(m ? `${m} of ${it.length} pieces match ${oc.style}.` : `Mixes pieces beyond ${oc.style} for contrast.`);
  p.push(cols.every(c => NEUTRAL.includes(c)) ? `Neutral palette: ${cols.join(", ")}.` : `Colour accent: ${cols.filter(c => !NEUTRAL.includes(c)).join(", ")}.`);
  if (o.layer) p.push("Outer layer for the weather.");
  return p.join(" ");
}
function makeOuts() { S.outs = [0, 1, 2].map(k => gen(S.oc, S.n + k)); renderResult(); }
const byId = id => S.closet.find(i => i.id === id);
function outfitHTML(o, edit) {
  return `<div class="outfit">${Object.entries(o).map(([slot, id]) => { const i = byId(id); if (!i) return ""; return `<div class="piece"><div class="art" style="aspect-ratio:1">${itemImg(i)}</div><p>${esc(i.name)}</p><small>${i.cat} · ${i.color}</small>${edit != null ? `<button class="btn ghost sm" data-a="swap" data-o="${edit}" data-slot="${slot}">Swap</button>` : ""}</div>` }).join("")}</div>`;
}
const itemCard = (i, edit) => `<div class="item"${edit ? ` data-a="editItem" data-id="${i.id}" style="cursor:pointer"` : ""}><div class="art">${itemImg(i)}</div><p>${esc(i.name)}</p><small>${i.cat} · ${i.color} · ${esc(i.brand || "")}</small></div>`;
const lookCard = l => `<div class="look" data-a="openLook" data-id="${l.id}"><div class="art" style="aspect-ratio:1/${l.h}">${lookImg(l)}</div><div class="row"><span>${l.style}</span><button class="heart" data-a="saveInsp" data-id="${l.id}">${S.saved.insp.includes(l.id) ? "Saved" : "Save"}</button></div></div>`;

/* ---------- Views ---------- */
const V = {
  home() {
    const h = new Date().getHours(), hi = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    const o = gen({occasion: "Everyday", style: "Minimal", weather: "Sunny"}, S.n); S.today = o;
    return `<div class="wrap">
    <div class="hero"><div><p class="muted">${hi}.</p><h1>Your Style. Your Rules.</h1><p>Your wardrobe, planned for you. Tell STYLR. where you're going and what the weather is like – it dresses you from what you already own.</p><a class="btn" href="#stylist">Open AI Stylist</a></div><div class="art">${withFb("assets/hero.jpg", uri(lookArt(LOOKS[0])), "STYLR.")}</div></div>
    <section><div class="head"><h2>Today's Outfit</h2><div><button class="btn ghost sm" data-a="another">Show another</button> <button class="btn sm" data-a="saveToday">Save outfit</button></div></div>${outfitHTML(o)}</section>
    <section><div class="head"><h2>Your Wardrobe</h2><a class="btn ghost sm" href="#closet">View all</a></div><div class="grid">${S.closet.slice(0, 4).map(i => itemCard(i)).join("")}</div></section>
    <section><div class="head"><h2>Get Inspired</h2><a class="btn ghost sm" href="#explore">Explore more</a></div><div class="masonry">${LOOKS.slice(0, 3).map(lookCard).join("")}</div></section></div>`;
  },
  closet() {
    const opt = (a, all) => ["All", ...a].map(x => `<option>${x}</option>`).join("");
    return `<div class="wrap"><section style="margin-top:32px"><div class="head"><h1 style="font-size:clamp(2.5rem,6vw,4.5rem)">My Closet</h1><button class="btn" data-a="addItem">Add Item</button></div>
    <div class="bar"><input id="q" type="search" placeholder="Search your closet" aria-label="Search"><select id="fc" aria-label="Category">${opt(CATS)}</select><select id="fcol" aria-label="Color">${opt(Object.keys(COLORS))}</select><select id="fs" aria-label="Style">${opt(STYLES)}</select></div>
    <div id="grid" class="grid"></div></section></div>`;
  },
  stylist() {
    const grp = (k, arr) => `<label>${k[0].toUpperCase() + k.slice(1)}</label><div class="chips">${arr.map(v => `<button class="chip ${S.oc[k] === v ? "on" : ""}" data-a="set" data-k="${k}" data-v="${v}">${v}</button>`).join("")}</div>`;
    return `<div class="wrap"><section style="margin-top:32px"><h1 style="font-size:clamp(2.5rem,6vw,4.5rem);margin-bottom:32px">AI Stylist</h1><div class="split"><div>${grp("occasion", OCCASIONS)}${grp("style", STYLES)}${grp("weather", WEATHER)}<label for="temp">Temperature in °C (optional)</label><input id="temp" type="number" style="width:140px" value="${esc(S.oc.temp ?? "")}"><label for="note">Anything else? (optional)</label><textarea id="note" rows="3" style="width:100%" placeholder="e.g. no jeans, something warm">${esc(S.oc.note)}</textarea><p style="margin-top:24px"><button class="btn" data-a="generate">Generate Outfit</button></p></div><div id="result"></div></div></section></div>`;
  },
  explore() {
    return `<div class="wrap"><section style="margin-top:32px"><div class="head"><h1 style="font-size:clamp(2.5rem,6vw,4.5rem)">Explore</h1><div class="chips">${["All", ...STYLES].map(s => `<button class="chip ${(S.ex || "All") === s ? "on" : ""}" data-a="exStyle" data-v="${s}">${s}</button>`).join("")}</div></div><div class="masonry">${LOOKS.filter(l => !S.ex || S.ex === "All" || l.style === S.ex).map(lookCard).join("") || '<p class="empty">No looks in this style yet.</p>'}</div></section></div>`;
  },
  saved() {
    const t = (k, l) => `<button class="${S.tab === k ? "on" : ""}" data-a="tab" data-v="${k}">${l} (${S.saved[k].length})</button>`;
    let b;
    if (S.tab === "outfits") b = S.saved.outfits.map(x => `<div class="saved-outfit"><div class="head" style="margin-bottom:12px"><h3>${esc(x.meta)}</h3><button class="btn ghost sm" data-a="rm" data-k="outfits" data-id="${x.id}">Remove</button></div>${outfitHTML(x.o)}</div>`).join("");
    else if (S.tab === "insp") b = `<div class="masonry">${S.saved.insp.map(id => LOOKS.find(l => l.id === id)).filter(Boolean).map(lookCard).join("")}</div>`;
    else b = `<ul class="list">${S.saved.wish.map(w => `<li><span>${esc(w.name)}</span><button class="btn ghost sm" data-a="rm" data-k="wish" data-id="${w.id}">Remove</button></li>`).join("")}</ul>`;
    const empty = !S.saved[S.tab].length ? `<p class="empty">Nothing here yet. ${S.tab === "outfits" ? '<a href="#stylist"><u>Generate an outfit</u></a>' : '<a href="#explore"><u>Browse Explore</u></a>'}.</p>` : "";
    return `<div class="wrap"><section style="margin-top:32px"><h1 style="font-size:clamp(2.5rem,6vw,4.5rem);margin-bottom:32px">Saved</h1><div class="tabs">${t("outfits", "Saved Outfits")}${t("insp", "Saved Inspiration")}${t("wish", "Shopping Wishlist")}</div>${b}${empty}</section></div>`;
  }
};

function renderGrid() {
  const f = S.f, q = f.q.toLowerCase();
  const r = S.closet.filter(i => (f.cat === "All" || i.cat === f.cat) && (f.color === "All" || i.color === f.color) && (f.style === "All" || i.style === f.style) && (!q || [i.name, i.brand, i.cat, i.color, i.style].join(" ").toLowerCase().includes(q)));
  $("#grid").innerHTML = r.map(i => itemCard(i, true)).join("") || '<p class="empty">No items match. Try different filters or add a new piece.</p>';
}
function renderResult() {
  const el = $("#result"); if (!el) return;
  if (!S.outs) { el.innerHTML = '<div class="art" style="aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;padding:32px;text-align:center"><h3>Choose occasion, style and weather – then generate your outfits.</h3></div>'; return; }
  el.innerHTML = `<div class="head"><h2>${S.oc.style} for ${S.oc.occasion}</h2></div>` + S.outs.map((o, i) => {
    const r = S.pref.outs[Object.values(o).join("-")] || 0;
    return `<div class="saved-outfit"><h3>Option ${i + 1}</h3><p class="muted" style="margin:6px 0 16px">${why(o, S.oc)}</p>${outfitHTML(o, i)}<p style="margin-top:16px"><button class="chip ${r > 0 ? "on" : ""}" data-a="rate" data-i="${i}" data-v="1">Like</button> <button class="chip ${r < 0 ? "on" : ""}" data-a="rate" data-i="${i}" data-v="-1">Not for me</button> <button class="btn ghost sm" data-a="saveOutfit" data-i="${i}">Save outfit</button></p></div>`;
  }).join("") + '<p style="margin-top:28px"><button class="btn ghost" data-a="more">More suggestions</button></p>';
}

/* ---------- Modal ---------- */
function modal(html) { const m = $("#modal"); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><button class="x" data-a="close" aria-label="Close">×</button>${html}</div>`; m.hidden = false; }
const closeModal = () => { $("#modal").hidden = true; };
function lookModal(l, analysis) {
  const a = analysis ? analyse(l) : "";
  modal(`<div class="two"><div class="art" style="aspect-ratio:1/${l.h}">${lookImg(l)}</div><div><h2>${l.title}</h2><p class="muted" style="margin:8px 0 24px">${l.style}</p>${a || `<p>See which pieces from your closet recreate this look and what is missing.</p>`}<p style="margin-top:24px"><button class="btn" data-a="recreate" data-id="${l.id}">Recreate this Look</button> <button class="btn ghost" data-a="saveInsp" data-id="${l.id}">${S.saved.insp.includes(l.id) ? "Saved" : "Save look"}</button></p></div></div>`);
}
function analyse(l) {
  const rows = l.pieces.map(p => {
    const m = S.closet.find(i => i.cat === p.cat && i.color === p.color), s = S.closet.find(i => i.cat === p.cat);
    if (m) return `<li><span>${p.color} ${p.cat}: ${esc(m.name)}</span><span>Match</span></li>`;
    if (s) return `<li><span>${p.color} ${p.cat}: try ${esc(s.name)}</span><span>Similar</span></li>`;
    return `<li><span>${p.color} ${p.cat}</span><button class="btn ghost sm" data-a="wish" data-cat="${p.cat}" data-color="${p.color}">Add to wishlist</button></li>`;
  }).join("");
  const alts = [0, 1].map(n => { const o = gen({occasion: "Everyday", style: l.style, weather: "Cold"}, n); return Object.values(o).map(id => byId(id).name).join(" + ") }).map(x => `<li><span>${esc(x)}</span></li>`).join("");
  return `<h3>From your closet</h3><ul class="list">${rows}</ul><h3 style="margin-top:20px">Similar combinations</h3><ul class="list">${alts}</ul>`;
}
function addItemModal(it) {
  S.img = it ? it.img || null : null; S.editId = it ? it.id : null;
  const sel = (id, a) => `<select id="${id}" style="width:100%">${a.map(x => `<option>${x}</option>`).join("")}</select>`;
  modal(`<h2 style="margin-bottom:8px">${it ? "Edit Item" : "Add Item"}</h2><form id="add" class="two"><div><label>Photo</label><input type="file" id="file" accept="image/*"><div class="preview" id="pv"></div><p style="margin-top:12px"><button type="button" class="btn ghost sm" data-a="analyze">Analyze photo</button></p></div><div><label for="nm">Name</label><input id="nm" required style="width:100%"><label>Category</label>${sel("ct", CATS)}<label>Color</label>${sel("cl", Object.keys(COLORS))}<label for="br">Brand</label><input id="br" style="width:100%"><label>Style</label>${sel("st", STYLES)}<label>Pattern</label>${sel("pt", ["Solid","Striped","Checked","Printed"])}<label>Fit</label>${sel("ft", ["Regular","Slim","Oversized","Straight"])}<label>Season</label>${sel("se", ["All-year","Spring/Summer","Autumn/Winter"])}<p style="margin-top:24px"><button class="btn" type="submit">Save item</button>${it ? ` <button type="button" class="btn ghost" data-a="delItem">Delete</button>` : ""}</p></div></form>`);
  if (it) { const v = {nm: it.name, ct: it.cat, cl: it.color, br: it.brand || "", st: it.style, pt: it.pattern, ft: it.fit, se: it.season}; for (const k in v) if (v[k]) $("#" + k).value = v[k]; if (it.img) $("#pv").innerHTML = `<img src="${it.img}" alt="Preview">`; }
}

/* Platzhalter für die KI-Analyse: erkennt nur die Farbe. Später: fetch("/api/analyze", {method: "POST", body: JSON.stringify({image: src})}) und dasselbe Objekt zurückgeben, z.B. {cat, color, pattern, fit, style, season}. */
async function analyzeImage(src) {
  const im = new Image(); im.src = src; await im.decode();
  const c = document.createElement("canvas"); c.width = c.height = 16;
  const x = c.getContext("2d"); x.drawImage(im, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4; r /= n; g /= n; b /= n;
  let best = "Black", bd = 1e9;
  for (const [k, h] of Object.entries(COLORS)) { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), e = (v[0] - r) ** 2 + (v[1] - g) ** 2 + (v[2] - b) ** 2; if (e < bd) { bd = e; best = k; } }
  return {color: best};
}

/* ---------- Actions ---------- */
const A = {
  close: closeModal,
  set(d) { const n = $("#note"), t = $("#temp"); if (n) S.oc.note = n.value; if (t) S.oc.temp = t.value; S.oc[d.k] = d.v; route(); },
  generate() { S.oc.note = $("#note").value; S.oc.temp = $("#temp").value; S.n = 0; makeOuts(); },
  more() { S.n += 3; makeOuts(); },
  swap(d) { const o = S.outs[+d.o], c = S.closet.filter(i => SLOTS[d.slot].includes(i.cat)), k = c.findIndex(i => i.id === o[d.slot]); o[d.slot] = c[(k + 1) % c.length].id; renderResult(); },
  rate(d) { const o = S.outs[+d.i], sig = Object.values(o).join("-"), v = +d.v, prev = S.pref.outs[sig] || 0, nv = prev === v ? 0 : v; Object.values(o).forEach(id => S.pref.items[id] = (S.pref.items[id] || 0) + nv - prev); S.pref.outs[sig] = nv; persist(); renderResult(); toast(nv > 0 ? "Noted – more like this" : nv < 0 ? "Noted – less like this" : "Rating removed"); },
  saveOutfit(d) { saveO(S.outs[+d.i], `${S.oc.style} · ${S.oc.occasion}`); },
  saveToday() { saveO(S.today, "Today's Outfit"); },
  another() { S.n++; route(); },
  addItem() { addItemModal(); },
  editItem(d) { addItemModal(byId(+d.id)); },
  delItem(d, b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete"; return; }
    S.closet = S.closet.filter(i => i.id !== S.editId); persist(); closeModal(); toast("Item deleted"); renderGrid();
  },
  async analyze() {
    if (!S.img) return toast("Upload a photo first");
    toast("Analyzing…");
    try { const r = await analyzeImage(S.img), m = {cat: "ct", color: "cl", style: "st", pattern: "pt", fit: "ft", season: "se"}; for (const k in r) { const el = $("#" + m[k]); if (el) el.value = r[k]; } toast("Fields filled – check and save"); }
    catch (e) { toast("Analysis failed"); }
  },
  openLook(d) { lookModal(LOOKS.find(l => l.id == d.id)); },
  recreate(d) { lookModal(LOOKS.find(l => l.id == d.id), true); },
  saveInsp(d) { const id = +d.id, a = S.saved.insp, k = a.indexOf(id); k < 0 ? a.push(id) : a.splice(k, 1); persist(); toast(k < 0 ? "Look saved" : "Look removed"); if (!$("#modal").hidden) lookModal(LOOKS.find(l => l.id === id)); route(); },
  wish(d) { S.saved.wish.push({id: Date.now(), name: `${d.color} ${d.cat}`}); persist(); toast("Added to wishlist"); },
  exStyle(d) { S.ex = d.v; route(); },
  tab(d) { S.tab = d.v; route(); },
  rm(d) { S.saved[d.k] = S.saved[d.k].filter(x => x.id != d.id); persist(); route(); }
};
function saveO(o, meta) { S.saved.outfits.unshift({id: Date.now(), o: {...o}, meta}); persist(); toast("Outfit saved"); }
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) { e.stopPropagation(); A[b.dataset.a](b.dataset, b); } else if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
document.addEventListener("input", e => {
  const id = e.target.id, f = S.f;
  if (id === "q") f.q = e.target.value; else if (id === "fc") f.cat = e.target.value; else if (id === "fcol") f.color = e.target.value; else if (id === "fs") f.style = e.target.value; else return;
  renderGrid();
});
document.addEventListener("change", e => {
  if (e.target.id !== "file" || !e.target.files[0]) return;
  const r = new FileReader(); r.onload = () => { S.img = r.result; $("#pv").innerHTML = `<img src="${r.result}" alt="Preview">`; }; r.readAsDataURL(e.target.files[0]);
});
document.addEventListener("submit", e => {
  if (e.target.id !== "add") return; e.preventDefault();
  const o = {name: $("#nm").value.trim(), cat: $("#ct").value, color: $("#cl").value, brand: $("#br").value.trim(), style: $("#st").value, pattern: $("#pt").value, fit: $("#ft").value, season: $("#se").value, img: S.img};
  const k = S.closet.findIndex(i => i.id === S.editId);
  if (k >= 0) S.closet[k] = {...S.closet[k], ...o}; else S.closet.unshift({id: Date.now(), ...o});
  persist(); closeModal(); toast(k >= 0 ? "Item updated" : "Item added"); renderGrid();
});

/* ---------- Router ---------- */
function route() {
  const r = (location.hash.slice(1) || "home"); const v = V[r] ? r : "home";
  $("#view").innerHTML = V[v]();
  document.querySelectorAll("#nav a,#tabbar a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + v));
  if (v === "closet") { renderGrid(); ["q:q", "fc:cat", "fcol:color", "fs:style"].forEach(p => { const [id, k] = p.split(":"); $("#" + id).value = S.f[k]; }); }
  if (v === "stylist") renderResult();
}
addEventListener("hashchange", () => { window.scrollTo(0, 0); route(); });
route();

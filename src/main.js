import "./style.css";

const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
const seed = [
  {
    id: "patel",
    customer: "Patel Family Celebration",
    phone: "+1 312 555 0101",
    date: today(),
    time: "8:00 AM",
    meal: "Breakfast",
    service: "delivery",
    address: "Lakeside Banquet Hall",
    payment: "paid",
    status: "Ready",
    note: "Coconut chutney separately; setup by 7:30 AM.",
    items: [
      [120, "pieces", "Idly", "Meena · Steam"],
      [80, "pieces", "Vada", "Ravi · Fry"],
      [45, "pieces", "Masala dosa", "Arjun · Dosa"],
    ],
  },
  {
    id: "horizon",
    customer: "Horizon Technologies",
    phone: "+1 312 555 0102",
    date: today(),
    time: "12:15 PM",
    meal: "Lunch",
    service: "delivery",
    address: "200 West Adams Street",
    payment: "unpaid",
    status: "Preparing",
    note: "Label vegetarian dishes and include serving spoons.",
    items: [
      [90, "pieces", "Poori", "Suresh · Breads"],
      [3, "full tray", "Paneer curry", "Anita · Main"],
      [2, "full tray", "Vegetable biryani", "Farah · Rice"],
      [75, "pieces", "Gulab jamun", "Meena · Sweets"],
    ],
  },
  {
    id: "maya",
    customer: "Maya Graduation Tea",
    phone: "+1 312 555 0103",
    date: today(),
    time: "4:30 PM",
    meal: "Snacks",
    service: "pickup",
    address: "",
    payment: "paid",
    status: "Confirmed",
    note: "Customer will collect at 4:00 PM.",
    items: [
      [140, "pieces", "Samosa", "Ravi · Snacks"],
      [120, "8 oz", "Masala chai", "Kiran · Beverages"],
    ],
  },
];
let state = JSON.parse(
  localStorage.getItem("caterings-log-state") || "null",
) || {
  restaurant: "My Restaurant",
  role: "staff",
  date: today(),
  orders: seed,
};
const save = () =>
  localStorage.setItem("caterings-log-state", JSON.stringify(state));
const money = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );
state.settings ||= { timezone: "America/Chicago", telegram: "", intakeEmail: "", smsNumber: "", bridgeUrl: "", bridgeKey: "", autoIntake: true };
state.settings.autoIntake ??= true;
let bridgeStatus = "Not connected";
let settingsOpen = false;
let importOpen = new URLSearchParams(location.search).get("shared") === "1";
let importText = new URLSearchParams(location.search).get("text") || "";
function prep(orders) {
  const map = new Map();
  orders
    .flatMap((o) => o.items)
    .forEach(([qty, size, name, chef]) => {
      const key = `${name}|${size}|${chef}`;
      map.set(key, (map.get(key) || 0) + qty);
    });
  return [...map].map(([key, qty]) => ({ qty, parts: key.split("|") }));
}
function render() {
  const staff = state.role === "staff",
    orders = state.orders.filter((o) => !state.date || o.date === state.date),
    totals = prep(orders);
  document.querySelector("#app").innerHTML = `<main>
  <header class="hero"><div><span>LIVE CATERING OPERATIONS</span><h1>${state.restaurant}</h1><p>Today’s orders appear automatically on every signed-in kitchen screen.</p></div><div class="hero-actions"><button id="install">Install app</button><button id="share">Share client view</button><button id="import">Import message</button><button id="settings">Settings & connections</button><button id="role">${staff ? "Staff view" : "Admin view"}</button></div></header>
  <nav><button data-date="" class="${!state.date ? "active" : ""}">Upcoming</button><button data-date="${today()}" class="${state.date === today() ? "active" : ""}">Today</button><input id="date" type="date" value="${state.date}"><button id="refresh">Refresh</button></nav>
  <section class="summary"><article><b>${orders.length}</b><span>orders shown</span></article><article><b>${totals.length}</b><span>prep lines</span></article><article><b>${orders.filter((o) => o.payment === "paid").length}</b><span>paid</span></article><article><b>${orders.filter((o) => o.service === "delivery").length}</b><span>deliveries</span></article></section>
  <div class="layout"><section class="board"><div class="section-head"><div><span>SERVICE BOARD</span><h2>${state.date ? new Date(state.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "Upcoming orders"}</h2></div>${staff ? "" : `<button id="restaurant">Edit restaurant</button>`}</div><div class="orders">${orders.map((o) => ticket(o, staff)).join("") || "<p>No orders for this date.</p>"}</div></section>
  <aside><span>TOTAL PREP</span><h2>Kitchen quantities</h2><p>Combined automatically across the visible tickets.</p>${totals.map((x) => `<article><b>${x.qty}</b><span>${x.parts[0]}<small>${x.parts[1]} · ${x.parts[2]}</small></span></article>`).join("")}</aside></div>
 </main>${settingsOpen ? settingsPanel() : ""}${importOpen ? importPanel() : ""}`;
  bind();
}
function settingsPanel() {
  return `<div class="overlay"><section class="settings-panel"><header><div><span>RESTAURANT CONTROL CENTER</span><h2>Settings & automatic intake</h2><p>Connect once. New messages are extracted, deduplicated and synchronized automatically.</p></div><button id="close-settings" aria-label="Close settings">×</button></header><div class="settings-grid"><article><b>Restaurant profile</b><label>Display name<input id="restaurant-name" value="${state.restaurant}"></label><label>Kitchen timezone<input id="timezone" value="${state.settings.timezone}"></label><button id="save-profile">Save profile</button></article><article><b>Automatic Order Bridge</b><p>Runs continuously on your restaurant server or MURUDEV SSD. Secrets remain there, never on kitchen screens.</p><label>Bridge address<input id="bridge-url" placeholder="https://orders.restaurant.com" value="${state.settings.bridgeUrl}"></label><label>Device access key<input id="bridge-key" type="password" value="${state.settings.bridgeKey}"></label><label class="toggle"><input id="auto-intake" type="checkbox" ${state.settings.autoIntake ? "checked" : ""}>Automatically sync new orders</label><div><button id="save-bridge">Save & test</button><span class="status ${bridgeStatus.startsWith("Connected") ? "ready" : ""}">${bridgeStatus}</span></div></article><article><b>WhatsApp Business</b><p>Official webhook intake receives customer messages automatically. Personal WhatsApp QR scraping is not used.</p><span class="status">Configure token on Order Bridge</span></article><article><b>Telegram</b><p>Telegram Bot API messages are collected automatically by the Order Bridge.</p><label>Bot username<input id="telegram" placeholder="@restaurant_orders_bot" value="${state.settings.telegram}"></label><button id="save-telegram">Save bot identity</button></article><article><b>Email intake</b><p>Unread messages in the dedicated order mailbox are extracted automatically.</p><label>Order mailbox<input id="intake-email" type="email" placeholder="orders@restaurant.com" value="${state.settings.intakeEmail}"></label><button id="save-email">Save mailbox</button></article><article><b>Connection safety</b><p>Passwords, WhatsApp tokens, email credentials and Telegram bot tokens stay encrypted on the restaurant-owned bridge.</p><span class="status">No copy and paste required</span></article></div></section></div>`;
}

async function syncFromBridge(showError = false) {
  const base = state.settings.bridgeUrl?.replace(/\/$/, "");
  if (!base || !state.settings.autoIntake) return;
  try {
    const response = await fetch(`${base}/api/orders`, { headers: state.settings.bridgeKey ? { "x-caterings-key": state.settings.bridgeKey } : {} });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const incoming = (await response.json()).orders || [];
    const ids = new Set(state.orders.map((order) => order.id));
    const fresh = incoming.filter((order) => !ids.has(order.id));
    if (fresh.length) { state.orders.push(...fresh); save(); render(); }
    bridgeStatus = `Connected · ${incoming.length} orders`;
    return true;
  } catch (error) {
    bridgeStatus = `Unavailable · ${error.message}`;
    if (showError) alert(`Order Bridge connection failed: ${error.message}`);
    return false;
  }
}
function importPanel() {
  return `<div class="overlay"><section class="settings-panel import-panel"><header><div><span>FREE MESSAGE INTAKE</span><h2>Import an order message</h2><p>Paste or share a structured WhatsApp, Telegram, SMS or email order.</p></div><button id="close-import" aria-label="Close import">×</button></header><textarea id="import-text" rows="12" placeholder="Customer: Rao Family&#10;Phone: +1 312 555 0199&#10;Date: ${today()}&#10;Time: 6:30 PM&#10;Service: Delivery&#10;Address: Grand Hall&#10;Items: 100 Poori, 2 full tray Paneer curry">${importText}</textarea><footer><button id="cancel-import">Cancel</button><button id="create-order">Extract & add order</button></footer></section></div>`;
}
function addImportedOrder(text) {
  const field = (name) => text.match(new RegExp(`(?:^|\\n)${name}\\s*:\\s*(.+)`, "i"))?.[1]?.trim() || "";
  const itemsText = field("Items");
  const items = itemsText.split(",").map((part) => part.trim()).filter(Boolean).map((part) => { const match=part.match(/^(\d+(?:\.\d+)?)\s+(.*)$/); return [Number(match?.[1]||1),"servings",match?.[2]||part,"Unassigned"] });
  const customer=field("Customer")||field("Customer name"); if(!customer||!field("Date")||!items.length){alert("Include Customer, Date and Items fields.");return false}
  state.orders.push({id:crypto.randomUUID(),customer,phone:field("Phone")||field("Contact"),date:field("Date"),time:field("Time")||"Time pending",meal:field("Meal")||"Other",service:(field("Service")||"pickup").toLowerCase()==="delivery"?"delivery":"pickup",address:field("Address")||field("Location"),payment:"unpaid",status:"Confirmed",note:field("Notes")||field("Description"),items});state.date=field("Date");save();return true;
}
function ticket(o, staff) {
  const ticketNumber = String(state.orders.findIndex((order) => order.id === o.id) + 1).padStart(3, "0");
  const due = dueLabel(o);
  const tone = o.status === "Delivered" ? "done" : o.status === "Ready" ? "ready" : due.tone;
  return `<article class="ticket ${tone}">
    <header class="kds-head"><div><span class="order-number">#${ticketNumber}</span><span class="meal-tag">${o.meal}</span></div><div class="due"><small>${due.label}</small><b>${o.time}</b></div></header>
    <div class="customer-line"><div><h3>${o.customer}</h3><p>${o.service === "delivery" ? `DELIVERY · ${o.address}` : "CUSTOMER PICKUP"}</p></div><div class="badges"><i>${o.service}</i><i class="${o.payment}">${o.payment}</i></div></div>
    <div class="ticket-meta"><span>${o.phone || "No phone"}</span><strong>${o.status}</strong></div>
    ${staff ? "" : `<div class="admin"><select data-id="${o.id}" data-field="service"><option ${o.service === "pickup" ? "selected" : ""}>pickup</option><option ${o.service === "delivery" ? "selected" : ""}>delivery</option></select><select data-id="${o.id}" data-field="payment"><option ${o.payment === "unpaid" ? "selected" : ""}>unpaid</option><option ${o.payment === "paid" ? "selected" : ""}>paid</option></select></div>`}
    <ol class="kds-items">${o.items.map(([q, s, n, c], index) => `<li><span class="item-index">${index + 1}</span><b>${q}</b><div><strong>${n}</strong><small>${s}${c ? ` · ${c}` : ""}</small></div>${staff ? "" : `<em>${money(q * 1.25)}</em>`}</li>`).join("")}</ol>
    ${o.note ? `<p class="note"><b>NOTE</b>${o.note}</p>` : ""}
    <div class="kds-actions">${o.status === "Confirmed" ? `<button data-order-action="Preparing" data-id="${o.id}">Start order</button>` : ""}${o.status === "Preparing" ? `<button class="primary" data-order-action="Ready" data-id="${o.id}">Mark ready</button>` : ""}${o.status === "Ready" ? `<button class="primary" data-order-action="Delivered" data-id="${o.id}">Complete</button>` : ""}${o.status === "Delivered" ? `<span class="complete-mark">✓ Completed</span>` : ""}<a href="sms:${o.phone}" aria-label="Text customer">SMS</a><a href="https://wa.me/${o.phone.replace(/\D/g, "")}" target="_blank" aria-label="Message customer on WhatsApp">WhatsApp</a></div>
  </article>`;
}
function dueLabel(order) {
  const parsed = new Date(`${order.date} ${order.time}`);
  if (Number.isNaN(parsed.getTime())) return { label: "PROMISED", tone: "normal" };
  const minutes = Math.round((parsed.getTime() - Date.now()) / 60000);
  if (minutes < -180) return { label: "OVERDUE", tone: "late" };
  if (minutes < -15) return { label: `${Math.abs(minutes)} MIN LATE`, tone: "late" };
  if (minutes < 0) return { label: "DUE NOW", tone: "warning" };
  if (minutes <= 30) return { label: `DUE IN ${minutes} MIN`, tone: "warning" };
  if (minutes < 180) return { label: `DUE IN ${Math.round(minutes / 5) * 5} MIN`, tone: "normal" };
  return { label: new Date(`${order.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase(), tone: "normal" };
}
let installPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
});
function bind() {
  document.querySelectorAll("[data-date]").forEach(
    (b) =>
      (b.onclick = () => {
        state.date = b.dataset.date;
        save();
        render();
      }),
  );
  document.querySelector("#date").onchange = (e) => {
    state.date = e.target.value;
    save();
    render();
  };
  document.querySelector("#role").onclick = () => {
    state.role = state.role === "staff" ? "admin" : "staff";
    save();
    render();
  };
  document.querySelector("#refresh").onclick = render;
  document.querySelector("#settings").onclick = () => { settingsOpen = true; render(); };
  document.querySelector("#import").onclick = () => { importOpen = true; render(); };
  document.querySelector("#close-settings")?.addEventListener("click",()=>{settingsOpen=false;render()});
  document.querySelector("#close-import")?.addEventListener("click",()=>{importOpen=false;render()});
  document.querySelector("#cancel-import")?.addEventListener("click",()=>{importOpen=false;render()});
  document.querySelector("#save-profile")?.addEventListener("click",()=>{state.restaurant=document.querySelector("#restaurant-name").value.trim()||state.restaurant;state.settings.timezone=document.querySelector("#timezone").value.trim()||state.settings.timezone;save();settingsOpen=false;render()});
  document.querySelector("#save-telegram")?.addEventListener("click",()=>{state.settings.telegram=document.querySelector("#telegram").value.trim();save();render()});
  document.querySelector("#save-email")?.addEventListener("click",()=>{state.settings.intakeEmail=document.querySelector("#intake-email").value.trim();save();render()});
  document.querySelector("#save-sms")?.addEventListener("click",()=>{state.settings.smsNumber=document.querySelector("#sms-number").value.trim();save();render()});
  document.querySelector("#save-bridge")?.addEventListener("click",async()=>{state.settings.bridgeUrl=document.querySelector("#bridge-url").value.trim();state.settings.bridgeKey=document.querySelector("#bridge-key").value;state.settings.autoIntake=document.querySelector("#auto-intake").checked;save();await syncFromBridge(true);render()});
  document.querySelector("#copy-template")?.addEventListener("click",async()=>{await navigator.clipboard.writeText(`Customer:\nPhone:\nDate: ${today()}\nTime:\nMeal:\nService: Pickup or Delivery\nAddress:\nItems:\nNotes:`);alert("Order template copied.")});
  document.querySelector("#create-order")?.addEventListener("click",()=>{importText=document.querySelector("#import-text").value;if(addImportedOrder(importText)){importOpen=false;importText="";history.replaceState({},"",location.pathname);render()}});
  document.querySelector("#install").onclick = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
    } else
      alert(
        "Use your browser’s Install App option, or download the native installer from GitHub Releases.",
      );
  };
  document.querySelector("#share").onclick = async () => {
    const data = {
      title: "Caterings Log",
      text: "Live catering kitchen board",
      url: location.href,
    };
    if (navigator.share) await navigator.share(data).catch(() => {});
    else {
      await navigator.clipboard.writeText(location.href);
      alert("Client link copied.");
    }
  };
  document.querySelector("#restaurant")?.addEventListener("click", () => {
    const name = prompt("Restaurant name", state.restaurant)?.trim();
    if (name) {
      state.restaurant = name;
      save();
      render();
    }
  });
  document.querySelectorAll("select[data-id]").forEach(
    (s) =>
      (s.onchange = () => {
        const order = state.orders.find((o) => o.id === s.dataset.id);
        order[s.dataset.field] = s.value;
        save();
        render();
      }),
  );
  document.querySelectorAll("[data-order-action]").forEach((button) => button.addEventListener("click", () => {
    const order = state.orders.find((item) => item.id === button.dataset.id);
    if (order) { order.status = button.dataset.orderAction; save(); render(); }
  }));
}
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register(new URL("./sw.js", location.href));
window.addEventListener("keydown", (event) => {
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const direction = directions[event.key];
  if (!direction) return;
  const controls = [...document.querySelectorAll("button:not(:disabled),a[href],input,select")].filter((item) => item.offsetParent);
  const current = document.activeElement;
  if (!controls.includes(current)) { controls[0]?.focus(); return; }
  const box = current.getBoundingClientRect(), center = [box.left + box.width / 2, box.top + box.height / 2];
  const candidates = controls.filter((item) => item !== current).map((item) => { const next = item.getBoundingClientRect(), delta = [next.left + next.width / 2 - center[0], next.top + next.height / 2 - center[1]]; return { item, delta, score: Math.hypot(...delta) }; }).filter(({ delta }) => direction[0] ? Math.sign(delta[0]) === direction[0] : Math.sign(delta[1]) === direction[1]).sort((a, b) => a.score - b.score);
  if (candidates[0]) { event.preventDefault(); candidates[0].item.focus(); }
});
render();
setInterval(() => {
  if (document.visibilityState === "visible") syncFromBridge();
}, 30000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncFromBridge(); });
syncFromBridge();

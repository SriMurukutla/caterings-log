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
  <header class="hero"><div><span>LIVE CATERING OPERATIONS</span><h1>${state.restaurant}</h1><p>Today’s orders appear automatically on every signed-in kitchen screen.</p></div><div class="hero-actions"><button id="install">Install app</button><button id="share">Share client view</button><button id="role">${staff ? "Staff view" : "Admin view"}</button></div></header>
  <nav><button data-date="" class="${!state.date ? "active" : ""}">Upcoming</button><button data-date="${today()}" class="${state.date === today() ? "active" : ""}">Today</button><input id="date" type="date" value="${state.date}"><button id="refresh">Refresh</button></nav>
  <section class="summary"><article><b>${orders.length}</b><span>orders shown</span></article><article><b>${totals.length}</b><span>prep lines</span></article><article><b>${orders.filter((o) => o.payment === "paid").length}</b><span>paid</span></article><article><b>${orders.filter((o) => o.service === "delivery").length}</b><span>deliveries</span></article></section>
  <div class="layout"><section class="board"><div class="section-head"><div><span>SERVICE BOARD</span><h2>${state.date ? new Date(state.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "Upcoming orders"}</h2></div>${staff ? "" : `<button id="restaurant">Edit restaurant</button>`}</div><div class="orders">${orders.map((o) => ticket(o, staff)).join("") || "<p>No orders for this date.</p>"}</div></section>
  <aside><span>TOTAL PREP</span><h2>Kitchen quantities</h2><p>Combined automatically across the visible tickets.</p>${totals.map((x) => `<article><b>${x.qty}</b><span>${x.parts[0]}<small>${x.parts[1]} · ${x.parts[2]}</small></span></article>`).join("")}</aside></div>
 </main>`;
  bind();
}
function ticket(o, staff) {
  return `<article class="ticket"><div class="ticket-head"><div><span>${o.meal}</span><h3>${o.customer}</h3></div><b>${o.time}</b></div><div class="badges"><i>${o.service}</i><i class="${o.payment}">${o.payment}</i></div><p>⌖ ${o.service === "delivery" ? o.address : "Customer pickup"} · ${o.phone}</p>${staff ? "" : `<div class="admin"><select data-id="${o.id}" data-field="service"><option ${o.service === "pickup" ? "selected" : ""}>pickup</option><option ${o.service === "delivery" ? "selected" : ""}>delivery</option></select><select data-id="${o.id}" data-field="payment"><option ${o.payment === "unpaid" ? "selected" : ""}>unpaid</option><option ${o.payment === "paid" ? "selected" : ""}>paid</option></select></div>`}<ul>${o.items.map(([q, s, n, c]) => `<li><b>${q} × ${s}</b><span>${n}<small>${c}</small></span>${staff ? "" : `<em>${money(q * 1.25)}</em>`}</li>`).join("")}</ul><p class="note">${o.note}</p><footer><strong>${o.payment}</strong><a href="sms:${o.phone}">SMS</a><a href="https://wa.me/${o.phone.replace(/\D/g, "")}" target="_blank">WhatsApp</a><select data-id="${o.id}" data-field="status">${["Confirmed", "Preparing", "Ready", "Delivered"].map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></footer></article>`;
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
  if (document.visibilityState === "visible") render();
}, 30000);

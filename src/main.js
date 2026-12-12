import "./style.css";
import readXlsxFile from "read-excel-file";

const OWNER_LICENSE_HASH = "60af32e6411a3dcb69b10c631d45cda1e8d3c1802c17b510f035fca56add6614";
const TRIAL_DAYS = 90;
const LICENSE_CONTACT = "ganeshmurukutla@murukutlagroup.com";
const OWNER_SPACE_HOSTS = new Set(["caterings-log-live.vigilantsnipe4.chatgpt.site"]);
const LEGACY_DEFAULT_ADMIN_PIN_HASH = "91b4d142823f7d20c5f08df69122de43f35f057a988d9619f6d3138485c9a203";

const EQUIPMENT_CATALOG = ["Chafing dish", "Wired chafing dish", "Burner", "Fuel can", "Serving spoon", "Serving tong", "Ladle", "Extra plates", "Extra bowls", "Cups", "Napkins", "Disposable cutlery", "Table cover", "Water dispenser"];
const MENU_CATALOG = {
  "Idli & Vada": ["Idli", "Sambar Idli", "Rasam Idli", "Thatte Idli", "Ghee Karam Idli", "Medu Vada", "Sambar Vada", "Rasam Vada", "Dahi Vada"],
  "Dosa & Uthappam": ["Plain Dosa", "Masala Dosa", "Onion Dosa", "Onion Masala Dosa", "Karam Dosa", "Guntur Karam Dosa", "Nellore Ghee Karam Dosa", "SV Special Benne Dosa", "Set Dosa", "MLA Pesara Dosa", "Plain Uthappam", "Onion Uthappam", "Tomato Uthappam", "Podi Uthappam", "Mix Veg Uthappam"],
  "Breads & Tiffins": ["Poori", "Chapathi", "Bhatura", "Parotta", "Butter Naan", "Garlic Naan", "Upma", "Chole Bhatura"],
  "Chaats & Appetizers": ["Samosa Chaat", "Aloo Tikki Chaat", "Pav Bhaji", "Paneer 65", "Gobi 65", "Paneer 555", "Gobi 555", "Paneer Manchurian", "Gobi Manchurian", "Baby Corn Manchurian", "Chili Paneer", "Veg Manchurian"],
  Curries: ["Paneer Tikka Masala", "Paneer Butter Masala", "Kadai Paneer", "Methi Chaman", "Palak Paneer", "Malai Kofta", "Aloo Gobi", "Veg Korma", "Channa Masala", "Gutti Vankaya Curry", "Dal Makhani"],
  "Rice & Asian": ["White Rice", "Veg Dum Biryani", "Tamarind Rice", "Lemon Rice", "Curd Rice", "Veg Noodles", "Schezwan Veg Noodles", "Schezwan Fried Rice", "Paneer Fried Rice", "Paneer Noodles"],
  "Sides & Drinks": ["Coconut Chutney", "Tomato Chutney", "Peanut Chutney", "Sambar", "Rasam", "Mango Lassi", "Sweet Lassi", "Butter Milk", "Filter Coffee", "Masala Chai", "Hot Badam Milk"],
  "Desserts & Savory": ["Gulab Jamoon", "Rasmalai", "Badusha", "Jilebi", "Mysore Pak", "Ghee Mysore Pak", "Murukulu", "Mixture", "Karapusa", "Ribbon Pakoda", "Venna Muddalu"],
  "Curry Point": ["Sorakaya Dal", "Gongura Pappu", "Methi Tomato Dal", "Palakura Pappu", "Tomato Dal", "Mango Thotakura Dal", "Beerakaya Kura", "Beetroot Coconut Koora", "Vankaya Onion Curry", "Aloo Mudda Kura", "Dondakaya Pakoda Fry", "Aratikaya Mudda Koora", "Chamadumpa Pulusu", "Pineapple Pulusu", "Huli Karnataka Sambar"],
  "Pickles & Powders": ["Avakaya Pickle", "Velluli Avakaya Pickle", "Gongura Pickle", "Usirikaya Pachadi", "Nimmakaya Pickle", "Dabbakaya Pickle", "Tomato Pickle", "Cauliflower Pickle", "Kandi Podi", "Peanut Powder", "Pappula Podi"],
};

let internetClockOffsetMs = 0;
const kitchenNow = () => new Date(Date.now() + internetClockOffsetMs);
const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(kitchenNow());
function demoOrders(count=10){const customers=["Patel Family Celebration","Horizon Technologies","Maya Graduation Tea","Rao Anniversary","Lakshmi Wedding Party","Metro Medical Team","Sharma Housewarming","Lotus Cultural Society","Greenwood School","Iyer Birthday Dinner"],times=["7:30 AM","9:00 AM","10:45 AM","12:00 PM","1:30 PM","3:00 PM","4:30 PM","5:45 PM","7:00 PM","8:15 PM"],meals=["Breakfast","Breakfast","Brunch","Lunch","Lunch","Snacks","Snacks","Dinner","Dinner","Dinner"],addresses=["Lakeside Banquet Hall","200 West Adams Street","Restaurant pickup counter","Rosewood Ballroom","Grand Pavilion","North Medical Center","Oak Creek Clubhouse","Plano Community Hall","Greenwood Campus","Crystal Garden Venue"],menu=[["Idly","pieces","Meena · Steam"],["Vada","pieces","Ravi · Fry"],["Poori","pieces","Suresh · Breads"],["Paneer curry","full tray","Anita · Main"],["Vegetable biryani","full tray","Farah · Rice"],["Samosa","pieces","Ravi · Snacks"],["Masala chai","8 oz","Kiran · Beverages"],["Butter naan","pieces","Suresh · Tandoor"],["Dal makhani","full tray","Anita · Main"],["Gulab jamun","pieces","Meena · Sweets"]],notes=["Mild spice; label allergens.","Include serving spoons.","Pack chutney separately.","Call on arrival.","Use the side delivery entrance.","Customer pickup; keep hot.","No onion in one tray.","Setup requested before service.","Add disposable plates.","Confirm headcount by phone."];return Array.from({length:count},(_,i)=>{const service=i%3===2?"pickup":"delivery",totalCents=(28000+i*4750),paidMode=i%3,amountPaidCents=paidMode===0?totalCents:paidMode===1?Math.round(totalCents*.45):0,start=(i*2)%menu.length,items=Array.from({length:2+(i%3)},(__,j)=>{const [name,size,chef]=menu[(start+j)%menu.length],tray=size.includes("tray"),portion=/oz/i.test(size);return [tray?1+(i+j)%4:portion?8+((i*5+j*7)%25):40+((i*17+j*23)%121),size,name,chef];});return {id:`demo-today-${i+1}`,customer:customers[i%customers.length],phone:`+1 312 555 ${String(1101+i).padStart(4,"0")}`,date:today(),time:times[i],meal:meals[i],service,address:service==="delivery"?addresses[i]:"",payment:amountPaidCents>=totalCents?"paid":amountPaidCents>0?"partial":"unpaid",totalCents,amountPaidCents,status:["Confirmed","Preparing","Ready"][i%3],note:notes[i],items,equipment:i%4===0?[{name:"Chafing dish",qty:2+(i%3)},{name:"Serving spoon",qty:3}]:[]};});}
function demoDietOrders(count=10){const orders=demoOrders(count).map(normalizeDietOrder);if(orders[0])orders[0].diet={onion:false,garlic:false};if(orders[6]?.items[0])orders[6].items[0][4]={onion:false,garlic:false};return orders;}
function demoWeekOrders(){
  const demoDate=(offset)=>{const date=new Date(`${today()}T12:00:00`);date.setDate(date.getDate()+offset);return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);};
  const orders=demoDietOrders(14).map((order,index)=>({...order,id:`demo-week-${index+1}`,date:demoDate(Math.floor(index/2)),time:index%2===0?["8:00 AM","3:00 PM","1:00 PM","4:00 PM","6:30 PM","9:00 AM","12:00 PM"][Math.floor(index/2)]:["12:30 PM","6:00 PM","7:00 PM","7:30 PM","8:00 PM","5:30 PM","6:30 PM"][Math.floor(index/2)],meal:index%2===0?["Breakfast","Snacks","Lunch","Snacks","Dinner","Breakfast","Lunch"][Math.floor(index/2)]:["Lunch","Dinner","Dinner","Dinner","Dinner","Dinner","Dinner"][Math.floor(index/2)]}));
  ["Breakfast","Lunch","Snacks","Dinner"].forEach((meal,index)=>{orders[index].customer="Patel Family Multi-Service";orders[index].meal=meal;orders[index].time=["8:00 AM","12:30 PM","3:00 PM","6:00 PM"][index];});
  return orders;
}
const seed = demoWeekOrders();
let state = JSON.parse(
  localStorage.getItem("caterings-log-state") || "null",
) || {
  restaurant: "My Restaurant",
  role: "staff",
  date: today(),
  orders: seed,
};
const requestedView = new URLSearchParams(location.search).get("view");
const installedApp = window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true || navigator.userAgent.includes("Electron") || window.Capacitor?.isNativePlatform?.();
if (requestedView === "admin" && !installedApp) state.role = "admin";
else { state.role = "staff"; state.date = today(); }
const save = () =>
  localStorage.setItem("caterings-log-state", JSON.stringify(state));
const money = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n,
  );
state.settings ||= { timezone: "America/Chicago", telegram: "", intakeEmail: "", smsNumber: "", bridgeUrl: "", bridgeKey: "", autoIntake: true };
state.settings.autoIntake ??= true;
state.settings.deliveryBufferMinutes ??= 60;
state.settings.whatsappMode ??= "cloud";
state.settings.whatsappBusinessId ??= "";
state.settings.whatsappPhoneId ??= "";
state.settings.tvSchedule ||= { nextDayVisibleAfter: "13:00", hideMealsEnabled: true, breakfast: "10:00", brunch: "12:00", lunch: "14:00", snacks: "17:00", dinner: "23:00" };
state.settings.tvSchedule.hideMealsEnabled = true;
state.settings.tvSchedule.prepHorizonDays ??= 7;
// Older builds shipped with 000000. Remove that inherited credential so every
// restaurant creates its own PIN. Preserve any PIN the owner already changed.
if (state.settings.adminPinHash === LEGACY_DEFAULT_ADMIN_PIN_HASH) state.settings.adminPinHash = "";
state.settings.adminPinHash ??= "";
state.settings.display ||= { font: "system", scale: 1, brightness: 1, weight: 700, underline: false, letterSpacing: 0, lineHeight: 1.25, highContrast: false };
state.settings.license ||= { trialStartedAt: new Date().toISOString(), lastSeenAt: new Date().toISOString(), unlocked: false };
state.settings.license.trialStartedAt ||= new Date().toISOString();
state.menuCatalog ||= Object.entries(MENU_CATALOG).flatMap(([category, names]) => names.map((name) => ({ category, name, price: "", unit: "" })));
state.equipmentCatalog ||= EQUIPMENT_CATALOG;
const demoOnly=state.orders.length>0&&state.orders.every((order)=>["patel","horizon","maya"].includes(order.id)||String(order.id).startsWith("demo-today-")||String(order.id).startsWith("demo-week-"));
const staleDemo=demoOnly&&state.orders.some((order)=>String(order.date||"")<today());
const legacyPortionDemo=demoOnly&&state.orders.some((order)=>(order.items||[]).some(([qty,size])=>/oz/i.test(String(size))&&Number(qty)>50));
if(!state.orders.length||staleDemo||legacyPortionDemo){state.orders=seed;state.date=today();localStorage.setItem("caterings-log-state",JSON.stringify(state));}
state.orders.forEach((order) => { order.equipment ||= []; });
state.orders.forEach((order) => { const wasMissing=!order.diet;normalizeDietOrder(order);if(wasMissing&&order.id==="demo-today-1")order.diet={onion:false,garlic:false};if(wasMissing&&order.id==="demo-today-7"&&order.items[0])order.items[0][4]={onion:false,garlic:false};order.totalCents ??= Math.round(order.items.reduce((sum, [qty]) => sum + Number(qty || 0) * 1.25, 0) * 100); order.amountPaidCents ??= order.payment === "paid" ? order.totalCents : 0; normalizePayment(order); });
state.reportRange ||= "day";
let bridgeStatus = "Not connected";
let settingsOpen = false;
let adminPinOpen = false;
let displayOpen = false;
let importOpen = new URLSearchParams(location.search).get("shared") === "1";
let importText = new URLSearchParams(location.search).get("text") || "";
let lastTvWindowSignature = "";
const APP_VERSION = __APP_VERSION__;
const UPDATE_MANIFEST = "https://caterings-log-live.vigilantsnipe4.chatgpt.site/version.json";
function versionParts(value){return String(value||"0").split(".").map((part)=>Number(part)||0);}
function newerVersion(remote,local){const a=versionParts(remote),b=versionParts(local);for(let i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0);}return false;}
function showUpdateAvailable(info){if(document.querySelector("#app-update"))return;const native=window.Capacitor?.isNativePlatform?.()||navigator.userAgent.includes("Electron");const banner=document.createElement("aside");banner.id="app-update";banner.className="app-update";banner.innerHTML=`<div><b>Update ${info.version} available</b><span>Your active orders stay saved. Install when the kitchen is ready.</span></div><button id="apply-app-update">${native?"Download installer":"Update now"}</button><button id="dismiss-app-update" aria-label="Dismiss update">Later</button>`;document.body.append(banner);banner.querySelector("#dismiss-app-update").onclick=()=>banner.remove();banner.querySelector("#apply-app-update").onclick=async()=>{if(native){window.open(info.releaseUrl||"https://github.com/SriMurukutla/caterings-log/releases/latest","_blank");return;}const registration=await navigator.serviceWorker?.getRegistration();await registration?.update();location.reload();};}
async function checkForUpdates(){try{const response=await fetch(`${UPDATE_MANIFEST}?t=${Date.now()}`,{cache:"no-store"});if(!response.ok)return;const info=await response.json();if(newerVersion(info.version,APP_VERSION))showUpdateAvailable(info);}catch{}}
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
function normalizeDietOrder(order) {
  order.diet ||= { onion: true, garlic: true };
  order.diet.onion ??= true;
  order.diet.garlic ??= true;
  order.items = (order.items || []).map((item) => { item[4] ||= { onion: null, garlic: null }; return item; });
  return order;
}
function itemDiet(order, item) {
  normalizeDietOrder(order);
  return { onion: item[4].onion ?? order.diet.onion, garlic: item[4].garlic ?? order.diet.garlic };
}
function dietaryLabel(order) {
  const values = order.items.map((item) => itemDiet(order, item));
  const allFree = values.every((item) => !item.onion && !item.garlic);
  const allIncluded = values.every((item) => item.onion || item.garlic);
  return allFree ? { className: "diet-free", text: "NO ONION · NO GARLIC" } : allIncluded ? { className: "diet-alert", text: "ONION / GARLIC INCLUDED" } : { className: "diet-mixed", text: "MIXED DIETARY PREPARATION" };
}
function dateKey(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: state.settings.timezone || "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
function addDays(key, amount) {
  const date = new Date(`${key}T12:00:00`);
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}
function kitchenHour() {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: state.settings.timezone || "America/Chicago", hour: "2-digit", hourCycle: "h23" }).format(kitchenNow()));
}
function kitchenMinutes() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: state.settings.timezone || "America/Chicago", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(kitchenNow());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return Number(value.hour) * 60 + Number(value.minute);
}
function minutesFromClock(value, fallback) {
  const match=String(value||"").match(/^(\d{1,2}):(\d{2})$/);return match?Number(match[1])*60+Number(match[2]):fallback;
}
function visibleOnKitchenTV(order) {
  const current = today();
  if (order.date !== current && order.date !== addDays(current, 1)) return false;
  if (order.date !== current) return true;
  const meal=String(order.meal||"").toLowerCase();
  const fallback={breakfast:600,brunch:720,lunch:840,snacks:1020,dinner:1380}[meal];
  if(fallback==null)return true;
  return kitchenMinutes()<minutesFromClock(state.settings.tvSchedule[meal],fallback);
}
function visibleOnActiveBoard(order) {
  if (String(order.date||"") < today()) return false;
  if (order.date === today()) return visibleOnKitchenTV(order);
  return true;
}
function tvWindowSignature() {
  return `${today()}|${state.orders.filter(visibleOnKitchenTV).map((order) => order.id).join(",")}`;
}
function visiblePreparationDates() {
  const current = today();
  return [current, addDays(current, 1)];
}
function startOfKitchenWeek() {
  const current = new Date(`${today()}T12:00:00`);
  const weekday = current.getDay();
  current.setDate(current.getDate() - (weekday === 0 ? 6 : weekday - 1));
  return dateKey(current);
}
function weekOrders() {
  const start = today();
  const configuredDays = Math.min(7, Math.max(2, Number(state.settings.tvSchedule.prepHorizonDays || 7)));
  const end = addDays(start, configuredDays - 1);
  return state.orders.filter((order) => order.date >= start && order.date <= end);
}
function dayLabel(key) {
  const current = today();
  const relation = key === current ? "TODAY" : key === addDays(current, 1) ? "TOMORROW PREP" : "SERVICE DAY";
  const full = new Date(`${key}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  return { relation, full };
}
async function syncInternetClock() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const zone = encodeURIComponent(state.settings.timezone || "America/Chicago");
    const response = await fetch(`https://worldtimeapi.org/api/timezone/${zone}`, { cache: "no-store", signal: controller.signal });
    clearTimeout(timer);
    if (!response.ok) throw new Error("time service unavailable");
    const payload = await response.json();
    const serverTime = Date.parse(payload.datetime);
    if (Number.isFinite(serverTime)) internetClockOffsetMs = serverTime - Date.now();
  } catch { internetClockOffsetMs = 0; }
  updateKitchenClock();
}
function updateKitchenClock() {
  const clock = document.querySelector("#internet-clock");
  const date = document.querySelector("#internet-date");
  if (clock) clock.textContent = new Intl.DateTimeFormat("en-US", { timeZone: state.settings.timezone || "America/Chicago", hour: "numeric", minute: "2-digit", second: "2-digit" }).format(kitchenNow());
  if (date) date.textContent = new Intl.DateTimeFormat("en-US", { timeZone: state.settings.timezone || "America/Chicago", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(kitchenNow());
}
function normalizePayment(order) { order.totalCents=Math.max(0,Number(order.totalCents||0));order.amountPaidCents=Math.max(0,Math.min(order.totalCents,Number(order.amountPaidCents||0)));order.payment=order.totalCents>0&&order.amountPaidCents>=order.totalCents?"paid":order.amountPaidCents>0?"partial":"unpaid";return order; }
function paymentLabel(order){normalizePayment(order);const balance=Math.max(0,order.totalCents-order.amountPaidCents);if(order.payment==="paid")return "Payment complete";if(order.payment==="partial")return `Remaining balance ${money(balance/100)}`;return `Unpaid · ${money(order.totalCents/100)}`;}
function reportOrders(range){const now=new Date(`${today()}T12:00:00`);return state.orders.filter(order=>{const date=new Date(`${order.date}T12:00:00`);if(Number.isNaN(date.getTime()))return false;if(range==="day")return order.date===today();if(range==="month")return order.date.slice(0,7)===today().slice(0,7);if(range==="year")return date.getFullYear()===now.getFullYear();const quarter=Math.floor(now.getMonth()/3),orderQuarter=Math.floor(date.getMonth()/3);return date.getFullYear()===now.getFullYear()&&orderQuarter===Number(range.slice(1))-1;});}
function trialEndsAt(){const started=Date.parse(state.settings.license.trialStartedAt);return new Date((Number.isFinite(started)?started:Date.now())+TRIAL_DAYS*24*60*60*1000);}
function ownerSpaceUnlimited(){return OWNER_SPACE_HOSTS.has(location.hostname);}
function licenseLocked(){const license=state.settings.license;const localTest=["127.0.0.1","localhost"].includes(location.hostname)&&new URLSearchParams(location.search).get("license-test")==="1";if(localTest)return true;if(ownerSpaceUnlimited()||license.unlocked)return false;const now=Date.now(),lastSeen=Date.parse(license.lastSeenAt||0);const rollback=Number.isFinite(lastSeen)&&now+300000<lastSeen;license.lastSeenAt=new Date(Math.max(now,Number.isFinite(lastSeen)?lastSeen:0)).toISOString();save();return rollback||now>=trialEndsAt().getTime();}
async function licenseKeyHash(value){const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(value).trim().toLowerCase()));return [...new Uint8Array(bytes)].map((byte)=>byte.toString(16).padStart(2,"0")).join("");}
function renderLicenseGate(){const end=trialEndsAt().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});document.querySelector("#app").innerHTML=`<main class="license-gate"><section><span>CATERINGS LOG LICENSE</span><h1>Activation required</h1><p>This installation's 90-day free trial ended on ${end}. Protected order intake, editing, reports, and administration are now locked. Request an activation key from:</p><a class="license-contact" href="mailto:${LICENSE_CONTACT}?subject=Caterings%20Log%20activation%20key">${LICENSE_CONTACT}</a><label>128-bit activation key<input id="owner-license-key" type="password" inputmode="text" autocomplete="off" placeholder="32-character activation key"></label><p id="license-error" class="pin-error"></p><button id="unlock-license" class="primary">Activate this device</button><small>The private key is not stored in the application. Public builds contain only a one-way verification hash.</small></section></main>`;document.querySelector("#unlock-license").onclick=async()=>{const value=document.querySelector("#owner-license-key").value,error=document.querySelector("#license-error");if(!/^[a-f0-9]{32}$/i.test(value)){error.textContent="Enter the complete 32-character activation key.";return;}if(await licenseKeyHash(value)!==OWNER_LICENSE_HASH){error.textContent="Activation key is incorrect.";return;}state.settings.license.unlocked=true;state.settings.license.activatedAt=new Date().toISOString();save();render();};}
const MEAL_SORT_ORDER = { breakfast:0, brunch:1, lunch:2, snack:3, snacks:3, dinner:4, other:5 };
function mealSortRank(meal){return MEAL_SORT_ORDER[String(meal||"other").trim().toLowerCase()]??99;}
function compareMealTickets(a,b){const dateDifference=String(a.date||"").localeCompare(String(b.date||""));if(dateDifference)return dateDifference;const aTime=new Date(`${a.date} ${a.time}`).getTime(),bTime=new Date(`${b.date} ${b.time}`).getTime();if(Number.isFinite(aTime)&&Number.isFinite(bTime)&&aTime!==bTime)return aTime-bTime;const mealDifference=mealSortRank(a.meal)-mealSortRank(b.meal);if(mealDifference)return mealDifference;return Number(a.orderSequence||0)-Number(b.orderSequence||0)||String(a.customer||"").localeCompare(String(b.customer||""));}
function render() {
  if(licenseLocked()){renderLicenseGate();return;}
  const staff = state.role === "staff",
    displayDate = staff ? today() : state.date,
    orders = state.orders.filter((o) => displayDate ? o.date === displayDate && visibleOnActiveBoard(o) : visibleOnActiveBoard(o)).sort(compareMealTickets),
    totals = prep(orders),
    currentMonth = today().slice(0, 7),
    monthlyOrders = state.orders.filter((order) => String(order.date).startsWith(currentMonth)).length,
    deliveredTotal = state.orders.filter((order) => order.status === "Delivered").length;
  if (staff) {
    const view=state.settings.display;
    const preparationOrders=state.orders.filter(visibleOnKitchenTV).sort(compareMealTickets).slice(0,20), todayOrders=preparationOrders.filter((order)=>order.date===today()), tomorrowOrders=preparationOrders.filter((order)=>order.date===addDays(today(),1)), prepDays=Math.min(7,Math.max(2,Number(state.settings.tvSchedule.prepHorizonDays||7))), weekly=prep(weekOrders()), daily=prep(todayOrders), prepStart=today(), prepEnd=addDays(prepStart,prepDays-1), ticketCount=Math.max(1,preparationOrders.length), targetRows=ticketCount<=5?1:ticketCount<=10?2:ticketCount<=15?3:4, ticketColumns=Math.ceil(ticketCount/targetRows), ticketRows=Math.max(1,Math.ceil(ticketCount/ticketColumns)), maxItems=Math.max(1,...preparationOrders.map((order)=>order.items.length)), countScale=Math.min(1,Math.sqrt(5/ticketCount)), contentScale=Math.min(1,3/maxItems), widthScale=Math.min(1,Math.max(.36,(window.innerWidth-48)/(ticketColumns*300))), autoScale=Math.max(.36,Math.min(countScale,contentScale,widthScale)), density=ticketCount>12?"density-ultra":autoScale<.72?"density-tight":autoScale<.9||ticketCount>=4?"density-compact":"density-normal";
    const daySections=preparationOrders.length?`<section class="kds-day-section kds-all-orders"><header><div><span>TODAY + TOMORROW ONLY</span><h2>${new Date(`${today()}T12:00:00`).toLocaleDateString("en-US",{month:"short",day:"numeric"})} – ${new Date(`${addDays(today(),1)}T12:00:00`).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</h2></div><b>${todayOrders.length} today · ${tomorrowOrders.length} tomorrow</b></header><div class="orders">${preparationOrders.map((order)=>ticket(order,true)).join("")}</div></section>`:`<section class="kds-day-section"><div class="empty-kds"><h2>No orders for today or tomorrow</h2><p>Confirmed orders will appear automatically.</p></div></section>`;
    const dailySummary=`<section class="daily-consolidated"><header><span>TOTALS TO COOK · TODAY</span><b>${daily.length} preparation lines</b></header><div>${daily.map((x)=>`<article><b>${itemQuantityLabel(x.qty,x.parts[1],x.parts[0])}</b><span>${x.parts[0]}<small>${x.parts[1]}</small></span></article>`).join("")||`<p>No preparation items remaining today.</p>`}</div></section>`;
    document.querySelector("#app").innerHTML = `<main class="kds-screen ${density} ${view.highContrast?"display-high-contrast":""}" style="--display-scale:${view.scale*autoScale};--ticket-cols:${ticketColumns};--ticket-rows:${ticketRows};--display-brightness:${view.brightness};--display-weight:${view.weight};--display-letter:${view.letterSpacing}px;--display-line:${view.lineHeight};--display-font:${displayFont(view.font)}"><header class="kds-day-title"><div><span>KITCHEN DISPLAY · INTERNET TIME</span><h1 id="internet-date"></h1></div><div class="tv-page-status">${todayOrders.length} TODAY · ${tomorrowOrders.length} TOMORROW · NOTHING ELSE</div><div class="kds-header-actions"><div class="live-clock"><b id="internet-clock"></b><span>No old or later tickets</span></div><button id="open-display">Display</button><button id="open-admin-pin">Admin</button></div></header><div class="layout kds-layout"><section class="board kds-days">${daySections}</section><aside class="weekly-prep totals-to-cook">${dailySummary}</aside></div></main>${adminPinOpen ? adminPinPanel() : ""}${displayOpen ? displayPanel() : ""}`;
    lastTvWindowSignature=tvWindowSignature();
    updateKitchenClock();
    bind();
    return;
  }
  const reportSet=reportOrders(state.reportRange),reportTotal=reportSet.reduce((sum,o)=>sum+Number(o.totalCents||0),0),reportPaid=reportSet.reduce((sum,o)=>sum+Number(o.amountPaidCents||0),0),reportBalance=Math.max(0,reportTotal-reportPaid);
  document.querySelector("#app").innerHTML = `<main>
  <header class="hero"><div><span>LIVE CATERING OPERATIONS</span><h1>${state.restaurant}</h1><p>Today’s orders appear automatically on every signed-in kitchen screen.</p></div><div class="hero-actions"><button id="install">Install app</button><button id="share">Share client view</button><button id="import">Import message</button><button id="settings">Settings & connections</button><button id="role">Lock staff display</button></div></header>
  <nav><button data-date="" class="${!state.date ? "active" : ""}">Upcoming</button><button data-date="${today()}" class="${state.date === today() ? "active" : ""}">Today</button><input id="date" type="date" value="${state.date}"><button id="refresh">Refresh</button></nav>
  <section class="summary"><article><b>${orders.length}</b><span>orders shown</span></article><article><b>${monthlyOrders}</b><span>orders this month</span></article><article><b>${deliveredTotal}</b><span>delivered so far</span></article><article><b>${totals.length}</b><span>prep lines</span></article><article><b>${orders.filter((o) => o.payment === "paid").length}</b><span>paid</span></article><article><b>${orders.filter((o) => o.service === "delivery").length}</b><span>deliveries</span></article></section>
  <section class="income-report"><header><div><span>INCOME & RECEIVABLES</span><h2>Financial snapshot</h2></div><select id="report-range"><option value="day" ${state.reportRange==="day"?"selected":""}>Today</option><option value="month" ${state.reportRange==="month"?"selected":""}>This month</option><option value="q1" ${state.reportRange==="q1"?"selected":""}>Q1</option><option value="q2" ${state.reportRange==="q2"?"selected":""}>Q2</option><option value="q3" ${state.reportRange==="q3"?"selected":""}>Q3</option><option value="q4" ${state.reportRange==="q4"?"selected":""}>Q4</option><option value="year" ${state.reportRange==="year"?"selected":""}>This year</option></select></header><div><article><span>Order value</span><b>${money(reportTotal/100)}</b></article><article><span>Income registered</span><b>${money(reportPaid/100)}</b></article><article><span>Balance pending</span><b>${money(reportBalance/100)}</b></article><article><span>Orders</span><b>${reportSet.length}</b></article></div></section>
  <div class="layout"><section class="board"><div class="section-head"><div><span>SERVICE BOARD</span><h2>${state.date ? new Date(state.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "Upcoming orders"}</h2></div>${staff ? "" : `<button id="restaurant">Edit restaurant</button>`}</div><div class="orders">${orders.map((o) => ticket(o, staff)).join("") || "<p>No orders for this date.</p>"}</div></section>
  <aside><span>TOTAL PREP</span><h2>Kitchen quantities</h2><p>Combined automatically across the visible tickets.</p>${totals.map((x) => `<article><b>${x.qty}</b><span>${x.parts[0]}<small>${x.parts[1]} · ${x.parts[2]}</small></span></article>`).join("")}</aside></div>
 </main>${settingsOpen ? settingsPanel() : ""}${importOpen ? importPanel() : ""}`;
  bind();
}
function settingsPanel() {
  return `<div class="overlay"><section class="settings-panel"><header><div><span>RESTAURANT CONTROL CENTER</span><h2>Settings & automatic intake</h2><p>Connect once. New messages are extracted, deduplicated and synchronized automatically.</p></div><button id="close-settings" aria-label="Close settings">×</button></header><div class="settings-grid">
  <article><b>Restaurant profile</b><label>Display name<input id="restaurant-name" value="${state.restaurant}"></label><label>Kitchen timezone<input id="timezone" value="${state.settings.timezone}"></label><label>Delivery preparation buffer (minutes)<input id="delivery-buffer" type="number" min="0" max="360" value="${state.settings.deliveryBufferMinutes}"></label><button id="save-profile">Save profile</button></article>
  <article><b>Kitchen TV schedule</b><p>The ticket board rolls forward automatically. Expired service tickets disappear from the kitchen screen but remain available in admin history and reports.</p><label>Preparation totals horizon<select id="prep-horizon">${[2,3,4,5,6,7].map((days)=>`<option value="${days}" ${Number(state.settings.tvSchedule.prepHorizonDays)===days?"selected":""}>${days} days</option>`).join("")}</select></label><div class="meal-cutoff-grid"><label>Breakfast disappears<input id="hide-breakfast" type="time" value="${state.settings.tvSchedule.breakfast}"></label><label>Brunch disappears<input id="hide-brunch" type="time" value="${state.settings.tvSchedule.brunch}"></label><label>Lunch disappears<input id="hide-lunch" type="time" value="${state.settings.tvSchedule.lunch}"></label><label>Snacks disappear<input id="hide-snacks" type="time" value="${state.settings.tvSchedule.snacks}"></label><label>Dinner disappears<input id="hide-dinner" type="time" value="${state.settings.tvSchedule.dinner}"></label></div><small>Meal cutoffs apply automatically every day. Yesterday’s tickets never appear on the kitchen screen.</small><button id="save-tv-schedule">Save TV schedule</button></article>
  <article><b>Admin security</b><p>Your admin PIN is private to this installation. Caterings Log never supplies or stores a default PIN.</p><label>Current PIN<input id="current-admin-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password"></label><label>New six-digit PIN<input id="new-admin-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><label>Confirm new PIN<input id="confirm-admin-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><small id="pin-settings-error" class="settings-error" role="alert"></small><button id="change-admin-pin">Change admin PIN</button><button id="regenerate-demo">Generate 2 sample orders per day for 7 days</button></article>
  <article><b>Menu catalog</b><p>${state.menuCatalog.length} verified public menu items are loaded. Import your private curries and pricing from Excel.</p><label class="file-button">Import Excel / CSV<input id="menu-import" type="file" accept=".xlsx,.xls,.csv"></label><small>Columns: Category, Item, Price, Unit. Matching names are updated.</small><button id="export-menu">Download catalog template</button></article>
  <article><b>Automatic Order Bridge</b><p>Runs continuously on your restaurant server or MURUDEV SSD. Secrets remain there, never on kitchen screens.</p><label>Bridge address<input id="bridge-url" placeholder="https://orders.restaurant.com" value="${state.settings.bridgeUrl}"></label><label>Device access key<input id="bridge-key" type="password" value="${state.settings.bridgeKey}"></label><label class="toggle"><input id="auto-intake" type="checkbox" ${state.settings.autoIntake ? "checked" : ""}>Automatically sync new orders</label><div><button id="save-bridge">Save & test</button><span class="status ${bridgeStatus.startsWith("Connected") ? "ready" : ""}">${bridgeStatus}</span></div></article>
  <article class="whatsapp-api-card"><b>WhatsApp Business API</b><p>Connect the restaurant’s official Meta WhatsApp Business number. Credentials are sent to the restaurant-owned Order Bridge and never shown on kitchen screens.</p><label>Connection method<select id="whatsapp-mode"><option value="cloud" ${state.settings.whatsappMode === "cloud" ? "selected" : ""}>Meta WhatsApp Business Cloud · automatic</option><option value="provider" ${state.settings.whatsappMode === "provider" ? "selected" : ""}>Existing Business provider · automatic</option><option value="share" ${state.settings.whatsappMode === "share" ? "selected" : ""}>Share message to app · free fallback</option><option value="web" ${state.settings.whatsappMode === "web" ? "selected" : ""}>WhatsApp Web · replies only</option></select></label><div class="api-fields"><label>WhatsApp Business account ID<input id="whatsapp-business-id" placeholder="Business account ID" value="${state.settings.whatsappBusinessId}"></label><label>Phone number ID<input id="whatsapp-phone-id" placeholder="Phone number ID" value="${state.settings.whatsappPhoneId}"></label><label>Permanent access token<input id="whatsapp-access-token" type="password" autocomplete="new-password" placeholder="Stored encrypted on Order Bridge"></label><label>Webhook verification token<input id="whatsapp-verify-token" type="password" autocomplete="new-password" placeholder="Create a private verification token"></label></div><div class="webhook-readout"><small>Webhook URL</small><code>${state.settings.bridgeUrl ? `${state.settings.bridgeUrl.replace(/\/$/,"")}/webhooks/whatsapp` : "Connect the Order Bridge to reveal the webhook URL"}</code></div><div class="connection-actions"><button id="save-whatsapp-api">Save & test WhatsApp API</button><span id="whatsapp-api-status" class="status">Not tested</span></div><details><summary>Other connection choices</summary><div class="connection-list"><span>Provider webhook supports an existing restaurant business number.</span><span>Phone Share sends a selected message into Caterings Log without copying.</span><span>Personal QR/session scraping is not supported because it risks account suspension.</span></div></details></article>
  <article><b>Telegram</b><p>Telegram Bot API messages are collected automatically by the Order Bridge.</p><label>Bot username<input id="telegram" placeholder="@restaurant_orders_bot" value="${state.settings.telegram}"></label><button id="save-telegram">Save bot identity</button></article>
  <article><b>Email intake</b><p>Unread messages in the dedicated order mailbox are extracted automatically.</p><label>Order mailbox<input id="intake-email" type="email" placeholder="orders@restaurant.com" value="${state.settings.intakeEmail}"></label><button id="save-email">Save mailbox</button></article>
  <article><b>Connection safety</b><p>Passwords, WhatsApp tokens, email credentials and Telegram bot tokens stay encrypted on the restaurant-owned bridge.</p><span class="status">No copy and paste required</span></article></div></section></div>`;
}
function adminPinPanel() { const setup=!state.settings.adminPinHash;return `<div class="overlay pin-overlay"><section class="pin-panel"><button id="close-admin-pin" aria-label="Close admin PIN">×</button><span>SECURE ADMIN ACCESS</span><h2>${setup ? "Create your admin PIN" : "Enter admin PIN"}</h2><p>${setup ? "Choose and confirm a six-digit PIN. There is no default PIN." : "Enter your six-digit PIN to leave the kitchen display."}</p><input id="admin-pin" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="new-password" aria-label="Six-digit admin PIN" placeholder="Create 6-digit PIN">${setup ? `<input id="admin-pin-confirm" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="new-password" aria-label="Confirm six-digit admin PIN" placeholder="Confirm 6-digit PIN">` : ""}<small id="pin-error" role="alert"></small><button class="primary" id="unlock-admin">${setup ? "Create PIN & open admin" : "Unlock admin"}</button></section></div>`; }
function displayFont(value){return {system:'system-ui,-apple-system,"Segoe UI",sans-serif',humanist:'"Trebuchet MS","Segoe UI",sans-serif',rounded:'ui-rounded,"Arial Rounded MT Bold",sans-serif',classic:'Georgia,serif',mono:'ui-monospace,"SFMono-Regular",monospace'}[value]||'system-ui,sans-serif';}
function displayPanel(){const d=state.settings.display;return `<div class="overlay display-overlay"><section class="display-panel"><header><div><span>40-INCH TV READABILITY</span><h2>Kitchen display appearance</h2><p>Changes apply immediately and stay on this screen.</p></div><button id="close-display" aria-label="Close display settings">×</button></header><div class="display-controls"><label>Font<select id="display-font"><option value="system" ${d.font==='system'?'selected':''}>Clear system</option><option value="humanist" ${d.font==='humanist'?'selected':''}>Humanist</option><option value="rounded" ${d.font==='rounded'?'selected':''}>Rounded</option><option value="classic" ${d.font==='classic'?'selected':''}>Classic serif</option><option value="mono" ${d.font==='mono'?'selected':''}>Monospace</option></select></label><label>Text size <output>${Math.round(d.scale*100)}%</output><input id="display-scale" type="range" min="0.85" max="1.5" step="0.05" value="${d.scale}"></label><label>Brightness <output>${Math.round(d.brightness*100)}%</output><input id="display-brightness" type="range" min="0.75" max="1.3" step="0.05" value="${d.brightness}"></label><label>Line spacing <output>${d.lineHeight}</output><input id="display-line" type="range" min="1" max="1.8" step="0.05" value="${d.lineHeight}"></label><label>Letter spacing <output>${d.letterSpacing}px</output><input id="display-letter" type="range" min="0" max="3" step="0.25" value="${d.letterSpacing}"></label><label class="display-toggle"><input id="display-bold" type="checkbox" ${d.weight>=800?'checked':''}><span><b>Extra bold text</b><small>Stronger strokes for distant viewing</small></span></label><label class="display-toggle"><input id="display-underline" type="checkbox" ${d.underline?'checked':''}><span><b>Underline key labels</b><small>Emphasizes times, totals, and status</small></span></label><label class="display-toggle"><input id="display-contrast" type="checkbox" ${d.highContrast?'checked':''}><span><b>High contrast</b><small>Pure white cards and darker lettering</small></span></label></div><footer><button id="display-reset">Reset</button><button id="display-visible">Maximum visibility</button><button id="display-fullscreen" class="primary">Full screen TV</button></footer></section></div>`;}
async function pinHash(pin) { const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(pin));return [...new Uint8Array(bytes)].map((byte)=>byte.toString(16).padStart(2,"0")).join(""); }

async function syncFromBridge(showError = false) {
  const base = state.settings.bridgeUrl?.replace(/\/$/, "");
  if (!base || !state.settings.autoIntake) return;
  try {
    const response = await fetch(`${base}/api/orders`, { headers: state.settings.bridgeKey ? { "x-caterings-key": state.settings.bridgeKey } : {} });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const incoming = (await response.json()).orders || [];
    const ids = new Set(state.orders.map((order) => order.id));
    const fresh = incoming.filter((order) => !ids.has(order.id)).map((order) => normalizeDietOrder({ ...order, equipment: order.equipment || [] }));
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
  return `<div class="overlay"><section class="settings-panel import-panel"><header><div><span>FREE MESSAGE INTAKE</span><h2>Import an order message</h2><p>Paste or share a structured WhatsApp, Telegram, SMS or email order.</p></div><button id="close-import" aria-label="Close import">×</button></header><textarea id="import-text" rows="12" placeholder="Customer: Rao Family&#10;Phone: +1 312 555 0199&#10;Date: ${today()}&#10;Time: 6:30 PM&#10;Service: Delivery&#10;Address: Grand Hall&#10;Items: 100 Poori (no onion, no garlic), 2 full tray Paneer curry&#10;Dietary: No onion, no garlic for entire order&#10;Equipment: 4 Chafing dish, 6 Serving spoon">${importText}</textarea><footer><button id="cancel-import">Cancel</button><button id="create-order">Extract & add order</button></footer></section></div>`;
}
function addImportedOrder(text) {
  const field = (name) => text.match(new RegExp(`(?:^|\\n)${name}\\s*:\\s*(.+)`, "i"))?.[1]?.trim() || "";
  const itemsText = field("Items");
  const itemParts = itemsText.split(/,(?![^()]*\))/).map((part) => part.trim()).filter(Boolean);
  const items = itemParts.map((part) => { const match=part.match(/^(\d+(?:\.\d+)?)\s+(?:(8\s*oz|16\s*oz|32\s*oz|gallons?|gal|cups?|shallow\s+half\s+tray|shallow\s+full\s+tray|half\s+tray|full\s+tray|pieces?|pcs?)\s+)?(.*)$/i);const instruction=match?.[3]||part;const onion=/\b(?:no|without)\s+onion\b/i.test(instruction)?false:/\bwith\s+onion\b/i.test(instruction)?true:null;const garlic=/\b(?:no|without)\s+garlic\b/i.test(instruction)?false:/\bwith\s+garlic\b/i.test(instruction)?true:null;const size=(match?.[2]||"pieces").toLowerCase().replace(/\s+/g," ");return [Number(match?.[1]||1),size,instruction.replace(/\s*\([^)]*(?:onion|garlic)[^)]*\)\s*/ig," ").trim(),"Unassigned",{onion,garlic}] });
  const customer=field("Customer")||field("Customer name"); if(!customer||!field("Date")||!items.length){alert("Include Customer, Date and Items fields.");return false}
  const equipment = parseEquipment(field("Equipment"));
  const dietary = field("Dietary") || field("Diet") || "";
  const diet = { onion: !/\b(?:no|without)\s+onion\b/i.test(dietary), garlic: !/\b(?:no|without)\s+garlic\b/i.test(dietary) };
  const totalCents=Math.round(Number((field("Total")||field("Order total")||"0").replace(/[$,]/g,""))*100)||Math.round(items.reduce((sum,[qty])=>sum+Number(qty||0)*1.25,0)*100);const amountPaidCents=Math.round(Number((field("Paid")||field("Amount paid")||"0").replace(/[$,]/g,""))*100)||0;
  const order={id:crypto.randomUUID(),customer,phone:field("Phone")||field("Contact"),date:field("Date"),time:field("Time")||"Time pending",meal:field("Meal")||"Other",service:(field("Service")||"pickup").toLowerCase()==="delivery"?"delivery":"pickup",address:field("Address")||field("Location"),payment:"unpaid",totalCents,amountPaidCents,status:"Confirmed",note:field("Notes")||field("Description"),items,equipment,diet};normalizeDietOrder(order);normalizePayment(order);state.orders.push(order);state.date=field("Date");save();return true;
}
function parseEquipment(text) { return text.split(/[,;]/).map((entry) => entry.trim()).filter(Boolean).map((entry) => { const match = entry.match(/^(\d+)\s*[x×]?\s*(.+)$/i); return { name: match?.[2] || entry, qty: Number(match?.[1] || 1) }; }); }
async function refreshWhatsAppConnectionStatus(){const status=document.querySelector("#whatsapp-api-status"),base=state.settings.bridgeUrl?.replace(/\/$/,"");if(!status)return;if(!base){status.textContent="Order Bridge not connected";return;}try{const response=await fetch(`${base}/api/connections/whatsapp`,{headers:state.settings.bridgeKey?{"x-caterings-key":state.settings.bridgeKey}:{}}),body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||`Bridge returned ${response.status}`);status.textContent=body.configured?`Connected · ${body.verifiedName||body.displayPhone||"WhatsApp Business"}`:"Bridge ready · WhatsApp not configured";status.classList.toggle("ready",Boolean(body.configured));}catch(error){status.textContent=`Connection unavailable: ${error.message}`;}}
function itemQuantityLabel(quantity, size, name="") {
  const qty = Number(quantity || 0);
  const normalized = String(size || "pieces").trim().toLowerCase().replace(/\s+/g, " ");
  const units = { "full tray":"FT", "half tray":"HT", "shallow full tray":"SFT", "shallow half tray":"SHT", piece:"PCS", pieces:"PCS", pc:"PCS", pcs:"PCS" };
  if (units[normalized]) return `${qty} ${units[normalized]}`;
  const ounces = normalized.match(/^(8|16|32)\s*(?:oz|ounce|ounces)$/);
  const liquid=/\b(chai|coffee|tea|lassi|butter\s*milk|buttermilk|milk|juice|water|soda|beverage|drink|punch)\b/i.test(String(name));
  let gallons=null,headcount=null;
  if (ounces) { gallons=qty*Number(ounces[1])/128;headcount=qty; }
  else if (/^(?:gal|gallon|gallons)$/.test(normalized)) { gallons=qty;headcount=Math.round(qty*16); }
  else if (/^(?:cup|cups)$/.test(normalized)) { gallons=qty/16;headcount=qty; }
  else if (liquid) { gallons=qty/16;headcount=qty; }
  if (gallons!==null) { const gallonLabel=Number.isInteger(gallons)?String(gallons):gallons.toFixed(1);return `${gallonLabel} GAL / ${headcount} HC`; }
  return `${qty} ${normalized.toUpperCase()}`;
}
function ticket(o, staff) {
  normalizeDietOrder(o);
  const ticketNumber = monthlyOrderNumber(o);
  const due = dueLabel(o), deadline = deadlineLabel(o);
  const tone = o.status === "Delivered" ? "done" : o.status === "Ready" ? "ready" : due.tone;
  const dietSummary = dietaryLabel(o);
  return `<article class="ticket ${tone} ${staff ? "staff-ticket" : "admin-ticket"}">
    <header class="kds-head"><div><span class="order-number ${staff?"customer-ticket-name":""}">${staff?o.customer:ticketNumber}</span><span class="meal-tag">${o.meal}</span></div><div class="due"><small>${due.label}</small><b>${deadline}</b><em>Customer ${o.time}</em></div></header>
    <section class="ticket-customer"><div class="customer-identity">${staff?"":`<h3>${o.customer}</h3>`}<a href="tel:${o.phone || ""}">${o.phone || "No phone provided"}</a><p>${o.service === "delivery" ? `<b>DELIVERY</b><span>${o.address || "Address required"}</span>` : `<b>PICKUP</b><span>Customer pickup</span>`}</p></div><div class="badges"><i>${o.service}</i><i class="${o.payment}">${paymentLabel(o)}</i></div></section>
    <div class="ticket-meta"><span>${o.date} · ${o.time}</span><strong>${o.status}</strong></div>
    ${staff ? "" : `<div class="admin payment-admin"><select data-id="${o.id}" data-field="service"><option ${o.service === "pickup" ? "selected" : ""}>pickup</option><option ${o.service === "delivery" ? "selected" : ""}>delivery</option></select><label>Total<input data-money="totalCents" data-id="${o.id}" type="number" min="0" step="0.01" value="${(o.totalCents/100).toFixed(2)}"></label><label>Paid<input data-money="amountPaidCents" data-id="${o.id}" type="number" min="0" step="0.01" value="${(o.amountPaidCents/100).toFixed(2)}"></label></div>`}
    ${staff ? "" : `<section class="dietary-summary ${dietSummary.className}"><b>${dietSummary.text}</b><span>Whole order:</span><label><input type="checkbox" data-order-diet="onion" data-id="${o.id}" ${o.diet.onion?"checked":""}>Onion</label><label><input type="checkbox" data-order-diet="garlic" data-id="${o.id}" ${o.diet.garlic?"checked":""}>Garlic</label></section>`}
    <ol class="kds-items">${o.items.map(([q, s, n, c], index) => {const diet=itemDiet(o,o.items[index]),alert=diet.onion||diet.garlic;return `<li class="${alert?"contains-aromatics":"no-aromatics"}"><span class="item-index">${index + 1}</span><b class="quantity-value">${itemQuantityLabel(q,s,n)}</b><div><strong>${n}</strong>${staff?"":`<small>${s}${c ? ` · ${c}` : ""}</small><span class="item-diet-edit"><label><input type="checkbox" data-item-diet="onion" data-id="${o.id}" data-item-index="${index}" ${diet.onion?"checked":""}>Onion</label><label><input type="checkbox" data-item-diet="garlic" data-id="${o.id}" data-item-index="${index}" ${diet.garlic?"checked":""}>Garlic</label></span>`}</div>${staff ? "" : `<em>${money(q * 1.25)}</em>`}</li>`}).join("")}</ol>
    ${o.note ? `<p class="note"><b>NOTE</b>${o.note}</p>` : ""}
    ${o.equipment.length || !staff ? `<section class="equipment"><div><b>EQUIPMENT & SERVICEWARE</b><span>${o.equipment.length ? `${o.equipment.reduce((sum, item) => sum + item.qty, 0)} selected` : "None requested"}</span></div>${o.equipment.length ? `<ul>${o.equipment.map((item) => `<li><strong>${item.qty}×</strong>${item.name}</li>`).join("")}</ul>` : ""}${staff ? "" : `<details><summary>Add or change for this order</summary><div class="equipment-picker">${state.equipmentCatalog.map((name) => { const selected = o.equipment.find((item) => item.name === name); return `<label><input type="checkbox" data-equipment="${name}" data-id="${o.id}" ${selected ? "checked" : ""}><span>${name}</span><input type="number" min="1" max="999" data-equipment-qty="${name}" data-id="${o.id}" value="${selected?.qty || 1}" ${selected ? "" : "disabled"}></label>`; }).join("")}</div></details>`}</section>` : ""}
    ${staff ? "" : `<div class="kds-actions">${o.status === "Confirmed" ? `<button data-order-action="Preparing" data-id="${o.id}">Start order</button>` : ""}${o.status === "Preparing" ? `<button class="primary" data-order-action="Ready" data-id="${o.id}">Mark ready</button>` : ""}${o.status === "Ready" ? `<button class="primary" data-order-action="Delivered" data-id="${o.id}">Complete</button>` : ""}${o.status === "Delivered" ? `<span class="complete-mark">✓ Completed</span>` : ""}<a href="sms:${o.phone}" aria-label="Text customer">SMS</a><a href="https://wa.me/${o.phone.replace(/\D/g, "")}" target="_blank" aria-label="Message customer on WhatsApp">WhatsApp</a></div>`}
  </article>`;
}
function monthlyOrderNumber(order) { const month = String(order.date || today()).slice(0, 7); const monthOrders = state.orders.filter((item) => String(item.date).startsWith(month)); const sequence = monthOrders.findIndex((item) => item.id === order.id) + 1; const label = new Date(`${month}-01T12:00:00`).toLocaleDateString("en-US", { month: "short" }).toUpperCase(); return `${label}-${String(Math.max(sequence, 1)).padStart(3, "0")}`; }
function dueLabel(order) {
  const parsed = deadlineDate(order);
  if (Number.isNaN(parsed.getTime())) return { label: "PROMISED", tone: "normal" };
  const minutes = Math.round((parsed.getTime() - Date.now()) / 60000);
  if (minutes < -180) return { label: "OVERDUE", tone: "late" };
  if (minutes < -15) return { label: `${Math.abs(minutes)} MIN LATE`, tone: "late" };
  if (minutes < 0) return { label: "DUE NOW", tone: "warning" };
  if (minutes <= 30) return { label: `DUE IN ${minutes} MIN`, tone: "warning" };
  if (minutes < 180) return { label: `DUE IN ${Math.round(minutes / 5) * 5} MIN`, tone: "normal" };
  return { label: new Date(`${order.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase(), tone: "normal" };
}
function deadlineDate(order) { const promised = new Date(`${order.date} ${order.time}`); if (Number.isNaN(promised.getTime())) return promised; if (order.service === "delivery") promised.setMinutes(promised.getMinutes() - Number(state.settings.deliveryBufferMinutes || 0)); return promised; }
function deadlineLabel(order) { const date = deadlineDate(order); return Number.isNaN(date.getTime()) ? order.time : date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
let installPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
});
function bind() {
  if (state.role === "staff") {
    document.querySelector("#open-display")?.addEventListener("click",()=>{displayOpen=true;render();});
    document.querySelector("#close-display")?.addEventListener("click",()=>{displayOpen=false;render();});
    const updateDisplay=()=>{const d=state.settings.display;d.font=document.querySelector("#display-font")?.value||d.font;d.scale=Number(document.querySelector("#display-scale")?.value||d.scale);d.brightness=Number(document.querySelector("#display-brightness")?.value||d.brightness);d.lineHeight=Number(document.querySelector("#display-line")?.value||d.lineHeight);d.letterSpacing=Number(document.querySelector("#display-letter")?.value||d.letterSpacing);d.weight=document.querySelector("#display-bold")?.checked?850:700;d.underline=Boolean(document.querySelector("#display-underline")?.checked);d.highContrast=Boolean(document.querySelector("#display-contrast")?.checked);save();render();};
    document.querySelectorAll("#display-font,#display-scale,#display-brightness,#display-line,#display-letter,#display-bold,#display-underline,#display-contrast").forEach(control=>control.addEventListener("change",updateDisplay));
    document.querySelector("#display-reset")?.addEventListener("click",()=>{state.settings.display={font:"system",scale:1,brightness:1,weight:700,underline:false,letterSpacing:0,lineHeight:1.25,highContrast:false};save();render();});
    document.querySelector("#display-visible")?.addEventListener("click",()=>{state.settings.display={font:"humanist",scale:1.25,brightness:1.1,weight:850,underline:true,letterSpacing:.5,lineHeight:1.4,highContrast:true};save();render();});
    document.querySelector("#display-fullscreen")?.addEventListener("click",async()=>{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.();else await document.exitFullscreen?.();});
    document.querySelector("#open-admin-pin")?.addEventListener("click",()=>{adminPinOpen=true;render();setTimeout(()=>document.querySelector("#admin-pin")?.focus(),0);});
    document.querySelector("#close-admin-pin")?.addEventListener("click",()=>{adminPinOpen=false;render();});
    document.querySelector("#unlock-admin")?.addEventListener("click", unlockAdmin);
    document.querySelector("#admin-pin")?.addEventListener("keydown",(event)=>{if(event.key==="Enter")unlockAdmin();});
    document.querySelectorAll("[data-order-action]").forEach((button) => button.addEventListener("click", () => { const order=state.orders.find((item)=>item.id===button.dataset.id);if(order){order.status=button.dataset.orderAction;save();render();} }));
    return;
  }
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
  document.querySelector("#report-range")?.addEventListener("change",event=>{state.reportRange=event.target.value;save();render()});
  document.querySelector("#settings").onclick = () => { settingsOpen = true; render(); refreshWhatsAppConnectionStatus(); };
  document.querySelector("#import").onclick = () => { importOpen = true; render(); };
  document.querySelector("#close-settings")?.addEventListener("click",()=>{settingsOpen=false;render()});
  document.querySelector("#close-import")?.addEventListener("click",()=>{importOpen=false;render()});
  document.querySelector("#cancel-import")?.addEventListener("click",()=>{importOpen=false;render()});
  document.querySelector("#save-profile")?.addEventListener("click",()=>{state.restaurant=document.querySelector("#restaurant-name").value.trim()||state.restaurant;state.settings.timezone=document.querySelector("#timezone").value.trim()||state.settings.timezone;state.settings.deliveryBufferMinutes=Number(document.querySelector("#delivery-buffer").value||60);save();settingsOpen=false;render()});
  document.querySelector("#save-tv-schedule")?.addEventListener("click",()=>{const schedule=state.settings.tvSchedule;schedule.prepHorizonDays=Number(document.querySelector("#prep-horizon").value||7);schedule.hideMealsEnabled=true;for(const meal of ["breakfast","brunch","lunch","snacks","dinner"])schedule[meal]=document.querySelector(`#hide-${meal}`).value||schedule[meal];save();settingsOpen=false;render();});
  document.querySelector("#change-admin-pin")?.addEventListener("click",async()=>{const current=document.querySelector("#current-admin-pin").value,newPin=document.querySelector("#new-admin-pin").value,confirm=document.querySelector("#confirm-admin-pin").value,error=document.querySelector("#pin-settings-error");if(await pinHash(current)!==state.settings.adminPinHash){error.textContent="Current PIN is incorrect.";return;}if(!/^\d{6}$/.test(newPin)){error.textContent="New PIN must contain exactly six digits.";return;}if(newPin!==confirm){error.textContent="New PINs do not match.";return;}state.settings.adminPinHash=await pinHash(newPin);save();error.classList.add("success");error.textContent="PIN changed successfully.";document.querySelector("#current-admin-pin").value="";document.querySelector("#new-admin-pin").value="";document.querySelector("#confirm-admin-pin").value="";});
  document.querySelector("#regenerate-demo")?.addEventListener("click",()=>{state.orders=demoWeekOrders();state.date=today();save();settingsOpen=false;render();});
  document.querySelector("#save-telegram")?.addEventListener("click",()=>{state.settings.telegram=document.querySelector("#telegram").value.trim();save();render()});
  document.querySelector("#save-email")?.addEventListener("click",()=>{state.settings.intakeEmail=document.querySelector("#intake-email").value.trim();save();render()});
  document.querySelector("#save-sms")?.addEventListener("click",()=>{state.settings.smsNumber=document.querySelector("#sms-number").value.trim();save();render()});
  document.querySelector("#save-bridge")?.addEventListener("click",async()=>{state.settings.bridgeUrl=document.querySelector("#bridge-url").value.trim();state.settings.bridgeKey=document.querySelector("#bridge-key").value;state.settings.autoIntake=document.querySelector("#auto-intake").checked;save();await syncFromBridge(true);render()});
  document.querySelector("#save-whatsapp-api")?.addEventListener("click",async()=>{const status=document.querySelector("#whatsapp-api-status"),base=state.settings.bridgeUrl?.replace(/\/$/,"");state.settings.whatsappMode=document.querySelector("#whatsapp-mode").value;state.settings.whatsappBusinessId=document.querySelector("#whatsapp-business-id").value.trim();state.settings.whatsappPhoneId=document.querySelector("#whatsapp-phone-id").value.trim();save();if(!base){status.textContent="Connect the Order Bridge first";return;}status.textContent="Verifying directly with Meta…";try{const response=await fetch(`${base}/api/connections/whatsapp`,{method:"POST",headers:{"content-type":"application/json",...(state.settings.bridgeKey?{"x-caterings-key":state.settings.bridgeKey}:{})},body:JSON.stringify({businessId:state.settings.whatsappBusinessId,phoneId:state.settings.whatsappPhoneId,accessToken:document.querySelector("#whatsapp-access-token").value,verifyToken:document.querySelector("#whatsapp-verify-token").value})}),body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||`Bridge returned ${response.status}`);status.textContent=`Connected · ${body.verifiedName||body.displayPhone||"WhatsApp Business verified by Meta"}`;status.classList.add("ready");}catch(error){status.textContent=`Connection failed: ${error.message}`;status.classList.remove("ready");}});
  document.querySelector("#menu-import")?.addEventListener("change", importMenuFile);
  document.querySelector("#export-menu")?.addEventListener("click", exportMenuTemplate);
  document.querySelector("#copy-template")?.addEventListener("click",async()=>{await navigator.clipboard.writeText(`Customer:\nPhone:\nDate: ${today()}\nTime:\nMeal:\nService: Pickup or Delivery\nAddress:\nItems:\nDietary: Onion and garlic, or no onion/no garlic for entire order\nNotes:`);alert("Order template copied.")});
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
  document.querySelectorAll("[data-money]").forEach(input=>input.addEventListener("change",()=>{const order=state.orders.find(item=>item.id===input.dataset.id);if(!order)return;order[input.dataset.money]=Math.round(Math.max(0,Number(input.value||0))*100);normalizePayment(order);save();render();}));
  document.querySelectorAll("[data-order-diet]").forEach((input)=>input.addEventListener("change",()=>{const order=state.orders.find((item)=>item.id===input.dataset.id);if(!order)return;normalizeDietOrder(order);order.diet[input.dataset.orderDiet]=input.checked;order.items.forEach((item)=>{item[4][input.dataset.orderDiet]=null;});save();render();}));
  document.querySelectorAll("[data-item-diet]").forEach((input)=>input.addEventListener("change",()=>{const order=state.orders.find((item)=>item.id===input.dataset.id);if(!order)return;normalizeDietOrder(order);const item=order.items[Number(input.dataset.itemIndex)];if(!item)return;item[4][input.dataset.itemDiet]=input.checked;save();render();}));
  document.querySelectorAll("[data-order-action]").forEach((button) => button.addEventListener("click", () => {
    const order = state.orders.find((item) => item.id === button.dataset.id);
    if (order) { order.status = button.dataset.orderAction; save(); render(); }
  }));
  document.querySelectorAll("[data-equipment]").forEach((checkbox) => checkbox.addEventListener("change", () => {
    const order = state.orders.find((item) => item.id === checkbox.dataset.id); if (!order) return;
    const qtyInput = document.querySelector(`[data-equipment-qty="${CSS.escape(checkbox.dataset.equipment)}"][data-id="${checkbox.dataset.id}"]`);
    if (checkbox.checked) order.equipment.push({ name: checkbox.dataset.equipment, qty: Number(qtyInput.value || 1) });
    else order.equipment = order.equipment.filter((item) => item.name !== checkbox.dataset.equipment);
    save(); render();
  }));
  document.querySelectorAll("[data-equipment-qty]").forEach((input) => input.addEventListener("change", () => {
    const order=state.orders.find((item)=>item.id===input.dataset.id); const item=order?.equipment.find((entry)=>entry.name===input.dataset.equipmentQty);
    if(item){item.qty=Math.max(1,Number(input.value||1));save();render();}
  }));
}
async function unlockAdmin(){const pin=document.querySelector("#admin-pin")?.value||"";const error=document.querySelector("#pin-error");if(!/^\d{6}$/.test(pin)){error.textContent="Enter exactly six digits.";return;}if(!state.settings.adminPinHash){const confirm=document.querySelector("#admin-pin-confirm")?.value||"";if(pin!==confirm){error.textContent="PINs do not match.";return;}state.settings.adminPinHash=await pinHash(pin);}else if(await pinHash(pin)!==state.settings.adminPinHash){error.textContent="Incorrect PIN.";document.querySelector("#admin-pin").value="";return;}state.role="admin";adminPinOpen=false;save();render();}
async function importMenuFile(event) { const file=event.target.files?.[0]; if(!file)return; let matrix;if(file.name.toLowerCase().endsWith(".csv")){matrix=(await file.text()).split(/\r?\n/).filter(Boolean).map((line)=>line.split(",").map((cell)=>cell.trim()));}else matrix=await readXlsxFile(file);const headers=(matrix.shift()||[]).map((cell)=>String(cell).toLowerCase());let count=0;for(const cells of matrix){const row=Object.fromEntries(headers.map((header,index)=>[header,cells[index]??""]));const name=String(row.item||row.name||"").trim();if(!name)continue;const next={category:String(row.category||"Custom").trim()||"Custom",name,price:String(row.price||"").trim(),unit:String(row.unit||"").trim()};const index=state.menuCatalog.findIndex((item)=>item.name.toLowerCase()===name.toLowerCase());if(index>=0)state.menuCatalog[index]={...state.menuCatalog[index],...next};else state.menuCatalog.push(next);count++;}save();alert(`${count} menu rows imported.`);render(); }
function exportMenuTemplate(){const escape=(value)=>`"${String(value??"").replaceAll('"','""')}"`;const csv=[["Category","Item","Price","Unit"],...state.menuCatalog.map((item)=>[item.category,item.name,item.price,item.unit])].map((row)=>row.map(escape).join(",")).join("\n");const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));link.download="Sree-Shankara-Vilas-menu-template.csv";link.click();URL.revokeObjectURL(link.href);}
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
syncInternetClock();
setInterval(updateKitchenClock, 1000);
setInterval(() => { if (state.role === "staff" && tvWindowSignature() !== lastTvWindowSignature) render(); }, 30000);
setInterval(syncInternetClock, 60 * 60 * 1000);
setInterval(() => {
  if (document.visibilityState === "visible") syncFromBridge();
}, 30000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { syncFromBridge(); syncInternetClock(); } });
syncFromBridge();
checkForUpdates();
setInterval(checkForUpdates,6*60*60*1000);

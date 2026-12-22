import {
  createIcons,
  AudioLines,
  LayoutDashboard,
  CalendarDays,
  Users,
  Mail,
  Wallet,
  ArrowRight,
  ChevronRight,
  Plus,
  Clock,
  TriangleAlert,
  Mic,
  RotateCcw,
  X,
  Check,
  CalendarCheck,
  MapPin,
} from "lucide";
import { roles, split, parse } from "./core.js";
const icons = () =>
  createIcons({
    icons: {
      AudioLines,
      LayoutDashboard,
      CalendarDays,
      Users,
      Mail,
      Wallet,
      ArrowRight,
      ChevronRight,
      Plus,
      Clock,
      TriangleAlert,
      Mic,
      RotateCcw,
      X,
      Check,
      CalendarCheck,
      MapPin,
    },
  });
const $ = (s) => document.querySelector(s),
  dlg = $("dialog"),
  ic = (n) => (n ? '<i data-lucide="' + n + '"></i>' : ""),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;"),
  btn = (a, t, i = "", c = "") =>
    `<button type="button" class="${c}" data-action="${a}">${ic(i)}${t}</button>`,
  day = (n) => {
    let d = new Date();
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString("sv-SE");
  },
  fmt = (d) =>
    new Date(d + "T12:00").toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  money = (x) => "£" + (x / 100).toFixed(2);
const bands = ["Throwback", "The Satellites"],
  pages = ["Overview", "Gigs", "Musicians", "Drafts", "Payments"],
  symbols = ["layout-dashboard", "calendar-days", "users", "mail", "wallet"];
const names = [
  "Mia Cole,Jess Ford,Ruby King",
  "Olly,Leon West,Joe Hall",
  "Dan Bell,Alex Rose,Nick Moss",
  "Sam Lane,Ryan Fox,Kim Hart",
  "Ella Ray,Max Chen,Lee Hill",
].map((s) => s.split(","));
function make(venue, date, band = 0, state = "Enquiry", filled = 0) {
  return {
    id: crypto.randomUUID(),
    venue,
    date,
    band,
    state,
    slots: roles.map((r, i) => ({
      name: names[i][0],
      status:
        i < filled ? "Yes" : state === "Booked" || i < 2 ? "Waiting" : "Idle",
      skip: [],
      count: 0,
    })),
    drafts: [],
    f: {
      base: 24900,
      budget: 0,
      travel: roles.map(() => 0),
      extras: [0, 22500, 0, 0, 0],
    },
    notes: "",
    format: 2,
  };
}
function seed() {
  const gigs = [
    "Lains Barn",
    "Landwades Hall",
    "The Old Brewery",
    "Oakley Court",
    "The Glasshouse",
    "Briarwood Manor",
  ].map((v, i) =>
    make(
      v,
      day([5, 13, 19, 27, 39, -10][i]),
      [0, 0, 1, 0, 1, 0][i],
      i === 1 ? "Enquiry" : "Booked",
      [5, 1, 2, 4, 5, 5][i],
    ),
  );
  gigs[2].slots[2].status = "Declined";
  gigs[0].notes =
    "Arrival 18:00 · Setup by 19:30 · Curfew 23:45\nLive sets at 19:30 and 21:00. Confirm access by 18:00 for a 90-minute setup.\nFirst dance live. Bring PA and lighting.";
  return { gigs, pools: bands.map(() => structuredClone(names)) };
}
let db =
    (window.offlineDemo && JSON.parse(localStorage.getItem("bl1") || "null")) ||
    seed(),
  page = 0,
  filter = -1,
  g,
  tab = 0,
  timer;

function notify(t) {
  clearTimeout(timer);
  $("#toast").textContent = t;
  timer = setTimeout(() => ($("#toast").textContent = ""), 3000);
}
const yes = (x) => x.status === "Yes",
  count = (a) => a.slots.filter(yes).length,
  held = (a) => a.slots.slice(0, 2).every(yes),
  active = (a) => (a.state === "Booked" ? a.slots : a.slots.slice(0, 2));
function status(a) {
  if (a.state === "Released" || a.date < day(0))
    return ["grey", a.state === "Released" ? "Released" : "Past"];
  if (active(a).some((x) => x.status === "Declined"))
    return ["red", "Action needed"];
  if (a.state === "Enquiry") return ["yellow", held(a) ? "On hold" : "Enquiry"];
  return count(a) === 5 ? ["green", "Ready"] : ["yellow", "Pending"];
}
const badge = (a) =>
  `<span class="pill ${status(a)[0]}">${status(a)[1]}</span>`;
function table(arr, title) {
  return `<section><div class="row pad"><h2>${title}</h2>${page === 0 ? btn("page1", "View all gigs " + ic("arrow-right"), "", "link") : ""}</div><div class="scroll"><table><thead><tr><th>Date</th><th>Venue</th><th>Band</th><th>Line-up</th><th>Status</th><th></th></tr></thead><tbody>${arr.map((a) => `<tr data-action="open${a.id}"><td>${fmt(a.date).replace(/ \d{4}$/, "")}<small>${a.date.slice(0, 4)}</small></td><td><b>${esc(a.venue)}</b></td><td><span class="dot" style="background:${a.band ? "#ec8a61" : "#8060ee"}"></span>${bands[a.band]}</td><td>${a.slots.map((x) => '<span class="dash ' + (yes(x) ? "done" : "") + '"></span>').join("")} &nbsp;${count(a)}/5</td><td>${badge(a)}</td><td>${btn("open" + a.id, ic("chevron-right"), "", "link")}</td></tr>`).join("")}</tbody></table></div>${arr.length ? "" : '<p class="pad">No gigs here yet.</p>'}</section>`;
}
function dashboard(up) {
  const next = up.find((a) => a.state === "Booked"),
    tasks = up
      .filter((a) => status(a)[0] !== "green")
      .sort((a, b) => status(a)[0].localeCompare(status(b)[0]));
  return (
    `<div class="grid"><article><svg viewBox="0 0 500 230" preserveAspectRatio="none">${Array.from({ length: 52 }, (_, i) => `<path d="M-10 ${180 + i * 2} C140 ${270 - i * 3} 240 ${40 + i * 5} 350 ${130 + i} S455 ${-120 + i * 6} 565 ${40 + i * 4}" fill="none" stroke="hsl(${248 + i},96%,77%)" opacity=".55"/>`).join("")}</svg><div class="flex eyebrow">${ic("calendar-days")} Next gig</div>${next ? `<h1>${esc(next.venue)}</h1><p>${bands[next.band]} &nbsp; · &nbsp; ${fmt(next.date)}</p><div class="flex">${btn("open" + next.id, "Open gig " + ic("arrow-right"))} &nbsp; ${ic("users")} ${count(next)}/5 confirmed</div>` : "<h1>No bookings yet</h1>"}</article><section class="pad"><h2>Needs attention &nbsp;<span class="avatar" style="display:inline-grid;width:25px;height:25px">${tasks.length}</span></h2>${
      tasks
        .slice(0, 3)
        .map((a) => {
          let urgent = status(a)[0] === "red",
            i = active(a).findIndex((x) => x.status === "Declined");
          return btn(
            "open" + a.id,
            `<span class="tile ${urgent ? "red" : a.state === "Booked" ? "yellow" : ""}">${ic(urgent ? "triangle-alert" : a.state === "Booked" ? "clock" : "mic")}</span><span>${urgent ? "Find cover for " + roles[i] : a.state === "Booked" ? "Awaiting " + (5 - count(a)) + (count(a) === 4 ? " reply" : " replies") : held(a) ? "Review date hold" : "Check key members"}<small>${esc(a.venue)} · ${fmt(a.date).slice(0, -5)}</small></span>${ic("chevron-right")}`,
            "",
            "task",
          );
        })
        .join("") || '<p class="sp">All caught up.</p>'
    }</section></div>` + table(up.slice(0, 5), "Upcoming gigs")
  );
}
function drafts(arr) {
  return (
    arr
      .flatMap((a) =>
        a.drafts.map(
          (s, i) =>
            `<section class="pad sp"><div class="row"><b>${esc(a.venue)} · ${fmt(a.date)}</b>${btn("copy" + a.id + ":" + i, "Copy")}</div><pre>${esc(s)}</pre></section>`,
        ),
      )
      .join("") ||
    '<p class="sp">No drafts yet. Start an enquiry or prepare a payment breakdown.</p>'
  );
}
function render() {
  const arr = db.gigs
      .filter((a) => filter < 0 || a.band === filter)
      .sort((a, b) => a.date.localeCompare(b.date)),
    up = arr.filter((a) => a.date >= day(0) && a.state !== "Released");
  $("aside").innerHTML =
    `<div class="brand"><span class="logo">${ic("audio-lines")}</span>Band Leader</div><select aria-label="Band" id="filter">${["All bands", ...bands].map((b, i) => `<option value="${i - 1}" ${filter === i - 1 ? "selected" : ""}>${b}</option>`).join("")}</select><nav>${pages.map((p, i) => btn("page" + i, p, symbols[i], page === i ? "selected" : "")).join("")}${btn("reset", "Reset demo", "rotate-ccw")}</nav><footer><div class="flex"><span class="avatar">OB</span><div><b>Olly</b><small>Band leader</small></div></div></footer>`;
  $("#filter").onchange = (e) => {
    filter = +e.target.value;
    render();
  };
  $("main").innerHTML =
    `<div class="row"><div><h1>${pages[page]}</h1><p class="muted">Demo workspace · Drafts only</p></div>${btn("add", "New gig", "plus", "primary")}</div><div class="sp">${[
      () => dashboard(up),
      () => table([...up, ...arr.filter((a) => !up.includes(a))], "Gig roster"),
      () =>
        db.pools
          .map((pool, b) =>
            filter >= 0 && filter !== b
              ? ""
              : `<section class="pad sp"><h2>${bands[b]}</h2><p class="muted">Regular first, then deps in priority order. Separate names with commas.</p>${pool.map((p, i) => `<label>${roles[i]}<input id="p${b}${i}" value="${esc(p.join(", "))}"></label>`).join("")}${btn("pool" + b, "Save roster", "", "primary")}</section>`,
          )
          .join(""),
      () => drafts(arr),
      () =>
        table(
          arr.filter((a) => a.state === "Booked"),
          "Select a gig to calculate splits",
        ),
    ][page]()}</div>`;
  icons();
  save();
}
function modal(title, body) {
  dlg.innerHTML = `<div class="row"><h2>${esc(title)}</h2>${btn("close", "Close", "x", "link")}</div>${body}`;
  if (!dlg.open) dlg.showModal();
  icons();
}
function add() {
  modal(
    "New gig",
    `<label>Agency enquiry (optional)<textarea rows="4" id="email" placeholder="Throwback Enquiry - Sunday 24th May 2026, Landwades Hall, Newmarket"></textarea></label>${btn("read", "Extract date and venue")}<label>Band<select id="band">${bands.map((b, i) => `<option value="${i}" ${filter === i ? "selected" : ""}>${b}</option>`).join("")}</select></label><label>Venue<input id="venue"></label><label>Date<input type="date" id="date"></label><p class="muted sp">Check the shared calendar manually. Only vocals and PA will be asked to hold the date.</p>${btn("create", "Create enquiry", "", "primary")}`,
  );
}
const draft = (to, msg) =>
  g.drafts.unshift(
    "To " +
      to +
      " · " +
      bands[g.band] +
      " · " +
      fmt(g.date) +
      " · " +
      g.venue +
      "\n\n" +
      msg,
  );
function invite(x) {
  draft(
    x.name,
    g.state === "Enquiry"
      ? "Are you available? Please hold the date until I confirm or release it."
      : "The booking is confirmed. Can you play this one?",
  );
}
const conflict = (x) =>
  db.gigs.some(
    (a) =>
      a.id !== g.id &&
      a.date === g.date &&
      a.state !== "Released" &&
      active(a).some(
        (y) => yes(y) && y.name.toLowerCase() === x.name.toLowerCase(),
      ),
  );
function lineup() {
  return `<p class="muted sp">${g.state === "Enquiry" ? "Check vocals and PA against the shared calendar. Mark available to hold." : "Record replies below. Reminders and dep invitations go to Drafts."}</p>${g.slots.map((x, i) => `<div class="row item"><div><b>${roles[i]}</b> · ${esc(x.name)}<small>${yes(x) ? (g.state === "Enquiry" ? "Held" : "Confirmed") : x.status === "Idle" ? "After booking" : x.status}${conflict(x) ? " · Calendar clash" : ""}</small></div><div class="flex">${g.state === "Released" || x.status === "Idle" ? "" : x.status === "Declined" ? btn("dep" + i, "Next dep", "", "primary") : yes(x) ? btn("no" + i, "Withdraw") : btn("yes" + i, "Available", "check", "primary") + btn("no" + i, "Decline") + btn(x.count < 2 ? "chase" + i : "dep" + i, x.count < 2 ? "Chase " + x.count + "/2" : "Next dep")}</div></div>`).join("")}${g.state === "Enquiry" ? `<div class="flex sp">${held(g) ? btn("book", "Confirm booking", "", "primary") + btn("agency", "Draft agency reply") : ""}${btn("release", "Release date")}</div>` : ""}`;
}
function finance() {
  const f = g.f,
    s = split(f),
    input = (id, v) =>
      `<input aria-label="${id}" type="number" step=".01" min="0" id="${id}" value="${v / 100}">`;
  return `<div class="flex"><label>Fee each £ ${input("base", f.base)}</label><label>Travel budget £ ${input("budget", f.budget)}</label></div><div class="scroll"><table><tr><th>Player</th><th>Travel £</th><th>Extras £</th><th>Total</th></tr>${s.map((v, i) => `<tr><td>${esc(g.slots[i].name)}</td><td>${input("travel" + i, f.travel[i])}</td><td>${input("extras" + i, f.extras[i])}</td><td>${money(v)}</td></tr>`).join("")}</table></div><p class="sp">Travel balance shared equally <b>${money(f.budget - f.travel.reduce((a, b) => a + b, 0))}</b><br>Agency total <b>${money(s.reduce((a, b) => a + b, 0))}</b></p><p class="muted sp">Extras include management, PA and duo fees. Enter zero for no travel. Save to recalculate.</p><div class="flex">${btn("calc", "Save & recalculate", "", "primary")}${btn("pay", "Draft breakdown")}</div>`;
}
function sets() {
  return (
    '<p class="muted">One song per line with its live duration, including transitions. For example, Valerie 3:45. Keep medleys on a single line.</p>' +
    Array.from(
      { length: g.format },
      (_, i) =>
        `<label>Set ${i + 1} · ${120 / g.format} min<textarea rows="4" id="songs${i}" placeholder="Valerie 3:45">${esc(g.songs?.[i] || "")}</textarea></label><b id="time${i}"></b>`,
    ).join("") +
    '<div class="sp">' +
    btn("saveSets", "Save setlist", "", "primary") +
    "</div>"
  );
}
function timing() {
  for (let i = 0; i < g.format; i++) {
    const lines = $("#songs" + i)
        .value.split("\n")
        .filter((s) => s.trim()),
      dur = lines.map((s) => s.trim().match(/.+\s(\d+):([0-5]\d)$/)),
      total = dur.reduce(
        (t, m) => t + (m ? Number(m[1]) * 60 + Number(m[2]) : 0),
        0,
      ),
      difference = total - 7200 / g.format,
      mm = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    $("#time" + i).textContent = dur.includes(null)
      ? "Check missing timings"
      : mm(total) +
        " · " +
        (difference
          ? mm(Math.abs(difference)) + (difference > 0 ? " over" : " remaining")
          : "On time");
  }
}
function show() {
  modal(
    g.venue,
    `<div class="flex">${bands[g.band]} · ${fmt(g.date)} ${badge(g)}</div><div class="tabs">${["Line-up", "Itinerary", "Payments", "Drafts", "Setlist"].map((t, i) => btn("tab" + i, t, "", tab === i ? "selected" : "")).join("")}</div>${[lineup, () => `<label>Live sets<select id="format"><option value="2">2 × 60 minutes</option><option value="3" ${g.format === 3 ? "selected" : ""}>3 × 40 minutes</option></select></label><label>Handover, requests and setlist<textarea id="notes" rows="8">${esc(g.notes)}</textarea></label>${btn("notes", "Save details")} ${btn("itinerary", "Draft itinerary", "", "primary")}`, finance, () => drafts([g]), sets][tab]()}`,
  );
  if (tab === 4) {
    timing();
    dlg.oninput = timing;
  } else dlg.oninput = null;
}
document.addEventListener("click", async (e) => {
  const a = e.target.closest("[data-action]")?.dataset.action;
  if (!a) return;
  const i = +a.slice(-1);
  if (a === "close") return dlg.close();
  if (a === "reset") {
    if (confirm("Replace all changes with sample gigs?")) {
      db = seed();
      filter = -1;
      page = 0;
      render();
    }
    return;
  }
  if (a.startsWith("page")) {
    page = i;
    return render();
  }
  if (a.startsWith("pool")) {
    const pool = roles.map((_, j) => [
      ...new Set(
        $("#p" + i + j)
          .value.split(",")
          .map((n) => n.trim())
          .filter(Boolean),
      ),
    ]);
    if (pool.some((p) => !p.length))
      return alert("Each position needs a regular.");
    db.pools[i] = pool;
    notify("Saved for future gigs and dep searches");
    return render();
  }
  if (a.startsWith("copy")) {
    const [id, k] = a.slice(4).split(":");
    try {
      await navigator.clipboard.writeText(
        db.gigs.find((x) => x.id === id).drafts[k],
      );
      e.target.textContent = "Copied";
    } catch {
      alert("Select the draft text and copy it manually.");
    }
    return;
  }
  if (a === "add") return add();
  if (a === "read") {
    const r = parse($("#email").value);
    $("#venue").value = r.venue;
    $("#date").value = r.date;
    return;
  }
  if (a === "create") {
    const v = $("#venue").value.trim(),
      d = $("#date").value,
      b = +$("#band").value;
    if (!v || !d) return alert("Enter venue and date.");
    if (
      db.gigs.some(
        (x) => x.band === b && x.date === d && x.state !== "Released",
      )
    )
      return alert("This band already has a booking or enquiry that day.");
    g = make(v, d, b);
    g.slots.forEach((x, j) => (x.name = db.pools[b][j][0]));
    db.gigs.push(g);
    active(g).forEach((x) => {
      if (conflict(x)) x.status = "Declined";
      else invite(x);
    });
    filter = b;
    tab = 0;
  }
  if (a.startsWith("open")) {
    g = db.gigs.find((x) => x.id === a.slice(4));
    tab = page === 4 ? 2 : 0;
  }
  if (a.startsWith("tab")) tab = i;
  const x = g.slots[i];
  if (a.startsWith("yes")) {
    if (conflict(x)) return alert("Already held or booked in another band.");
    x.status = "Yes";
  }
  if (a.startsWith("no")) {
    x.status = "Declined";
    if (g.state === "Enquiry") draft(x.name, "Please release this date.");
  }
  if (a.startsWith("dep")) {
    const skip = [...x.skip, x.name],
      name = db.pools[g.band][i].find(
        (n) =>
          !skip.includes(n) &&
          !conflict({ name: n }) &&
          !g.slots.some((y) => y.name === n),
      );
    if (!name) return alert("No dep left. Add another in Musicians.");
    Object.assign(x, { skip, name, status: "Waiting", count: 0 });
    invite(x);
  }
  if (a.startsWith("chase")) {
    x.count++;
    draft(
      x.name,
      "Reminder " + x.count + " — could you confirm your availability?",
    );
  }
  if (a === "agency") {
    draft(
      "Agency",
      "Yes, we’re available. Please let us know if the booking goes ahead.",
    );
    tab = 3;
  }
  if (a === "book") {
    g.state = "Booked";
    g.slots.slice(2).forEach((y) => {
      y.status = conflict(y) ? "Declined" : "Waiting";
      if (!conflict(y)) invite(y);
    });
  }
  if (a === "release") {
    if (!confirm("Release this date and prepare release drafts?")) return;
    active(g)
      .filter((y) => y.status !== "Declined")
      .forEach((y) =>
        draft(
          y.name,
          "Please release this date. The enquiry hasn’t gone ahead.",
        ),
      );
    g.state = "Released";
    g.slots.forEach((y) => (y.status = "Released"));
    tab = 3;
  }
  if (a === "saveSets") {
    g.songs = Array.from({ length: g.format }, (_, i) => $("#songs" + i).value);
    tab = 1;
  }
  if (a === "notes" || a === "itinerary") {
    g.notes = $("#notes").value;
    g.format = +$("#format").value;
    if (a === "itinerary") {
      if (count(g) !== 5) return alert("Fill all five positions first.");
      draft(
        g.slots.map((y) => y.name).join(", "),
        g.format +
          " × " +
          120 / g.format +
          " minutes\n" +
          g.notes +
          (g.songs || [])
            .slice(0, g.format)
            .map((s, j) => "\n\nSet " + (j + 1) + "\n" + s)
            .join(""),
      );
      tab = 3;
    }
  }
  if (a === "calc" || a === "pay") {
    const val = (id) => Math.round(+$("#" + id).value * 100);
    if (
      [...dlg.querySelectorAll("input")].some(
        (el) => !el.value || !el.validity.valid || +el.value > 1000000,
      )
    )
      return alert("Check all amounts.");
    g.f = {
      base: val("base"),
      budget: val("budget"),
      travel: roles.map((_, j) => val("travel" + j)),
      extras: roles.map((_, j) => val("extras" + j)),
    };
    if (a === "pay") {
      const s = split(g.f);
      if (count(g) !== 5 || s.some((v) => v < 0))
        return alert("Check the line-up and totals first.");
      draft(
        "Agency",
        s.map((v, j) => g.slots[j].name + " — " + money(v)).join("\n") +
          "\nTotal " +
          money(s.reduce((a, b) => a + b, 0)),
      );
      tab = 3;
    }
  }
  render();
  show();
});
let rev = 0,
  queue = Promise.resolve(),
  stopped = false,
  previous = "",
  local = window.offlineDemo || location.protocol === "file:";
const headers = { "X-Pilot": "band-leader" };
function save() {
  const data = JSON.stringify(db);
  if (data === previous) return;
  previous = data;
  if (local) localStorage.setItem("bl1", data);
  if (local || stopped) return;
  queue = queue
    .then(async () => {
      if (stopped) return;
      const r = await fetch("/api/demo", {
        method: "PUT",
        headers: { ...headers, "If-Match": String(rev) },
        body: data,
        keepalive: data.length < 15000,
      });
      if (!r.ok) throw Error();
      rev++;
    })
    .catch(failed);
}
function failed() {
  stopped = true;
  alert(
    "D1 sync paused. Another tab may have edited this demo. Unsaved changes in this tab will be lost on reload. Copy them before reloading.",
  );
}
async function start() {
  if (!local)
    try {
      const r = await fetch("/api/demo", { headers });
      if (!r.ok) throw Error();
      const saved = await r.json();
      if (saved) {
        db = JSON.parse(saved.payload);
        rev = saved.rev;
        previous = saved.payload;
      }
    } catch {
      document.querySelector("main").textContent =
        "Unable to load your workspace. Please reload to retry.";
      return;
    }
  render();
}
start();

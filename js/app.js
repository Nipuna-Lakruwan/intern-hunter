"use strict";

const $ = (id) => document.getElementById(id);
const PAGE = 40;
let JOBS = [], filtered = [], shown = 0;

/* ---- tabs ---- */
function openTab(name) {
  document.querySelectorAll(".tab").forEach((t) => {
    const on = t.dataset.tab === name;
    t.classList.toggle("active", on);
    t.setAttribute("aria-pressed", String(on));
    $(t.dataset.tab).classList.toggle("active", on);
  });
  window.scrollTo(0, 0);
}
document.querySelectorAll(".tab").forEach((t) => {
  t.onclick = () => { openTab(t.dataset.tab); history.replaceState(null, "", t.dataset.tab === "cv" ? "#cv" : location.pathname); };
});
if (location.hash === "#cv") openTab("cv");

/* ---- board ---- */
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

const daysAgo = (d) => Math.max(0, Math.round((Date.now() - Date.parse(d + "T00:00:00Z")) / 864e5 - 0.5));
const ago = (d) => { const n = daysAgo(d); return n === 0 ? "Found today" : n === 1 ? "Found yesterday" : `Found ${n} days ago`; };

function applyFilters() {
  const words = $("search").value.toLowerCase().split(/\s+/).filter(Boolean);
  const type = $("fType").value, loc = $("fLoc").value;
  filtered = JOBS.filter((j) => {
    if (type === "intern" && !j.intern) return false;
    if (loc !== "all" && j.area !== loc) return false;
    const text = (j.title + " " + j.company).toLowerCase();
    return words.every((w) => text.includes(w));
  });
  shown = 0;
  $("list").innerHTML = "";
  renderMore();
  if (!filtered.length) $("list").innerHTML = '<p class="empty">No jobs match. Try a shorter search, or switch to "All jobs" or "Everywhere".</p>';
  $("remoteNote").classList.toggle("hidden", loc === "lk");
  $("count").textContent = filtered.length.toLocaleString() + " job" + (filtered.length === 1 ? "" : "s");
}

const jobLink = (j) => /^https:\/\/itpro\.lk\/job\/\d+\/[a-z0-9-]*\/?$/.test(j.url || "")
  ? { href: j.url, site: "ITPro.lk" }
  : { href: `https://www.linkedin.com/jobs/view/${encodeURIComponent(j.id)}/`, site: "LinkedIn" };

function renderMore() {
  const slice = filtered.slice(shown, shown + PAGE);
  const html = slice.map((j) => {
    const tag = j.intern && $("fType").value === "all" ? '<span class="tag">Internship</span>' : "";
    const { href, site } = jobLink(j);
    return `<a class="job" href="${href}" target="_blank" rel="noopener noreferrer">
      <div class="job-main">
        <div class="job-title">${esc(j.title)} ${tag}</div>
        <div class="job-meta">${esc(j.company)} · ${j.area === "lk" ? "Sri Lanka" : "Overseas remote"} · ${site}</div>
      </div>
      <div class="job-side"><span class="job-date">${ago(j.date)}</span><span class="apply">View job →</span></div>
    </a>`;
  }).join("");
  $("list").insertAdjacentHTML("beforeend", html);
  shown += slice.length;
  $("more").classList.toggle("hidden", shown >= filtered.length);
}

/* ---- cv tailor ---- */
function renderCV() {
  const cv = $("cvText").value.trim(), jd = $("jdText").value.trim();
  const r = window.analyzeCV(cv, jd);
  const problem = !cv ? "Paste your CV text first." : !jd ? "Paste the job description too."
    : !r.jdCount ? "No known skills were found in that job description. Paste the full requirements section and try again." : "";
  $("cvError").textContent = problem;
  $("cvError").classList.toggle("hidden", !problem);
  $("cvResult").classList.toggle("hidden", !!problem);
  if (problem) return;
  $("matchRing").style.setProperty("--pct", r.score + "%");
  $("matchPct").textContent = r.score + "%";
  $("matchLine").textContent = `You match ${r.matched.length} of ${r.jdCount} skill${r.jdCount === 1 ? "" : "s"}`;
  $("matchMsg").textContent = r.msg;
  const chips = (arr, cls) => arr.length ? arr.map((s) => `<span class="chip ${cls}">${esc(s)}</span>`).join("") : '<span class="chip-none">None</span>';
  $("matched").innerHTML = chips(r.matched, "chip-good");
  $("missing").innerHTML = chips(r.missing, "chip-miss");
  $("tips").innerHTML = r.tips.map((t) => `<li>${esc(t)}</li>`).join("");
  $("cvResult").focus({ preventScroll: true });
  $("cvResult").scrollIntoView({ block: "start" });
}

/* ---- boot ---- */
$("search").addEventListener("input", debounce(applyFilters, 180));
$("fType").onchange = applyFilters;
$("fLoc").onchange = applyFilters;
$("more").onclick = renderMore;
$("analyze").onclick = renderCV;
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

fetch("data/jobs.json")
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((d) => {
    JOBS = d.jobs;
    applyFilters();
    $("dataNote").textContent = `Last updated ${d.updated}. Shows public listings from LinkedIn and ITPro.lk found in the ${d.days} days before that. Some may already be closed.`;
    if (daysAgo(d.updated) > 14) {
      $("staleNote").textContent = `This list was last updated ${daysAgo(d.updated)} days ago, so many of these jobs may be closed.`;
      $("staleNote").classList.remove("hidden");
    }
  })
  .catch(() => { $("list").innerHTML = '<p class="data-note">Could not load the job board. Please refresh.</p>'; });

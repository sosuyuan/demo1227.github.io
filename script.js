const SUBJECT_COLORS = {
  "數學": "#38bdf8",
  "物理": "#a78bfa",
  "化學": "#34d399",
  "生物": "#f472b6",
  "地球科學": "#fbbf24",
  "資訊": "#22d3ee",
};
const SUBJECT_ORDER = ["數學", "物理", "化學", "生物", "地球科學", "資訊"];

function subjectColor(subject) {
  return SUBJECT_COLORS[subject] || "#22d3ee";
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function projectCard(p) {
  const poster = p.poster
    ? `<img class="card-poster" src="${esc(p.poster)}" alt="${esc(p.title)} 海報" loading="lazy">`
    : `<div class="card-poster card-poster-placeholder" style="--sc:${subjectColor(p.subject)}"></div>`;
  return `
    <a class="project-card" href="project.html?id=${encodeURIComponent(p.id)}">
      ${poster}
      <div class="card-body">
        <span class="card-subject" style="color:${subjectColor(p.subject)}">${esc(p.subject)}</span>
        <h3 class="card-title">${esc(p.title)}</h3>
        <p class="card-members">${esc(p.members.join("、"))}</p>
        <p class="card-abstract">${esc(p.abstract)}</p>
        <span class="card-session">${esc(p.session)}</span>
      </div>
    </a>`;
}

async function loadData() {
  const res = await fetch("projects.json");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* ===== 首頁 ===== */
function renderHero(ev) {
  document.title = `${ev.edition}專題成果發表會 — ${ev.class_name}`;
  setText("hero-school", `${ev.school} · ${ev.class_name}`);
  setText("hero-title", `${ev.edition}專題成果發表會`);
  setText("hero-theme", ev.theme ? `「${ev.theme}」` : "");
  setText("hero-tagline", ev.tagline || "");
  setText("hero-tagline-zh", ev.tagline_zh || "");
  if (ev.mission) setText("mission-text", ev.mission);
  if (ev.notice) {
    const n = document.getElementById("info-notice");
    if (n) n.textContent = ev.notice;
  }
  setText("hero-date", ev.date || "");
  setText("hero-time", ev.time || "");
  setText("hero-venue", ev.venue || "");
  setText("footer-text", `© ${ev.edition} ${ev.school} ${ev.class_name} 專題成果發表會`);
}

function renderPreview(projects) {
  const el = document.getElementById("project-preview");
  if (!el) return;
  const top = [...projects].sort((a, b) => a.order - b.order).slice(0, 6);
  el.innerHTML = top.map(projectCard).join("");
}

function renderContacts(c) {
  const el = document.getElementById("contact-grid");
  if (!el || !c) return;
  const items = [
    ["活動窗口", c.general],
    ["公關聯絡", c.pr],
    ["Instagram", c.instagram],
    ["Email", c.email],
  ].filter(([, v]) => v);
  el.innerHTML = items
    .map(([label, val]) => `<div class="contact-item"><span class="contact-label">${esc(label)}</span><span class="contact-value">${esc(val)}</span></div>`)
    .join("");
}

/* ===== 專題總覽頁 ===== */
function renderProjectFilters(projects) {
  const el = document.getElementById("subject-filters");
  if (!el) return;
  const subjects = SUBJECT_ORDER.filter((s) => projects.some((p) => p.subject === s));
  el.innerHTML = [`<button class="filter-btn active" data-subject="all">全部</button>`]
    .concat(subjects.map((s) =>
      `<button class="filter-btn" data-subject="${esc(s)}" style="--sc:${subjectColor(s)}">${esc(s)}</button>`))
    .join("");

  el.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    el.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderProjectGrid(projects, btn.dataset.subject);
  });
  renderProjectGrid(projects, "all");
}

function renderProjectGrid(projects, subject) {
  const el = document.getElementById("project-grid");
  if (!el) return;
  const filtered = subject === "all" ? projects : projects.filter((p) => p.subject === subject);
  const sorted = [...filtered].sort((a, b) =>
    SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject) || a.order - b.order);
  el.innerHTML = sorted.length
    ? sorted.map(projectCard).join("")
    : `<p class="empty-note">此科別暫無專題資料。</p>`;
}

/* ===== 議程頁 ===== */
function renderSchedule(schedule) {
  const body = document.getElementById("schedule-body");
  if (!body || !Array.isArray(schedule)) return;
  body.innerHTML = schedule.map((s) => `
    <tr>
      <td class="sched-time">${esc(s.time)}</td>
      <td>${esc(s.day1)}</td>
      <td>${esc(s.day2)}</td>
    </tr>`).join("");
}

/* ===== 活動資訊頁 ===== */
function renderInfo(ev) {
  setText("info-date", ev.date || "");
  setText("info-time", ev.time || "");
  setText("info-venue", ev.venue || "");
  setText("info-address", ev.address || "");
  setText("info-deadline", ev.signup_deadline || "");

  const mapLink = document.getElementById("info-map-link");
  if (mapLink && ev.map_url) mapLink.href = ev.map_url;
  const signupLink = document.getElementById("info-signup-link");
  if (signupLink && ev.signup_url) signupLink.href = ev.signup_url;

  renderContacts(ev.contacts);
}

/* ===== 專題詳情頁 ===== */
function renderProjectDetail(projects) {
  const el = document.getElementById("project-detail");
  if (!el) return;
  const id = new URLSearchParams(location.search).get("id");
  const p = projects.find((x) => x.id === id);
  if (!p) {
    el.innerHTML = `<p class="empty-note">找不到此專題，<a href="projects.html">返回專題總覽</a>。</p>`;
    return;
  }
  document.title = `${p.title} — ${p.subject}`;

  const posterHtml = p.poster
    ? `<img class="detail-poster" src="${esc(p.poster)}" alt="${esc(p.title)} 海報">`
    : `<div class="detail-poster poster-placeholder" style="--sc:${subjectColor(p.subject)}"></div>`;

  const mentors = (p.mentors || []).length ? `<p class="detail-mentors">指導老師：${esc(p.mentors.join("、"))}</p>` : "";
  const tags = (p.tags || []).length
    ? `<div class="detail-tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>`
    : "";
  const video = p.video_url
    ? `<a class="btn btn-primary" href="${esc(p.video_url)}" target="_blank" rel="noopener">觀看報告影片</a>`
    : "";

  el.innerHTML = `
    <a class="back-link" href="projects.html">← 返回專題總覽</a>
    <div class="detail-layout">
      <div class="detail-poster-wrap">${posterHtml}</div>
      <div class="detail-info">
        <span class="card-subject" style="color:${subjectColor(p.subject)}">${esc(p.subject)}</span>
        <h1 class="detail-title">${esc(p.title)}</h1>
        <p class="detail-meta">場次：${esc(p.session)} ｜ 順序：第 ${esc(p.order)} 組</p>
        <p class="detail-members">組員：${esc(p.members.join("、"))}</p>
        ${mentors}
        ${tags}
        <div class="detail-actions">${video}</div>
      </div>
    </div>
    <section class="detail-abstract">
      <h2>研究摘要</h2>
      <p>${esc(p.abstract)}</p>
    </section>`;
}

/* ===== 進入點 ===== */
async function init() {
  const page = location.pathname.split("/").pop() || "index.html";
  try {
    const data = await loadData();
    const ev = data.event || {};

    if (ev.school) {
      const school = document.getElementById("nav-school");
      if (school) school.textContent = ev.school;
    }

    if (page === "index.html") {
      if (ev.edition) renderHero(ev);
      if (Array.isArray(data.projects)) renderPreview(data.projects);
      if (ev.contacts) renderContacts(ev.contacts);
    } else if (page === "projects.html") {
      if (Array.isArray(data.projects)) renderProjectFilters(data.projects);
      if (ev.contacts) renderContacts(ev.contacts);
    } else if (page === "schedule.html") {
      renderSchedule(data.schedule);
      setText("sched-date", ev.date || "");
      if (ev.contacts) renderContacts(ev.contacts);
    } else if (page === "info.html") {
      renderInfo(ev);
    } else if (page === "project.html") {
      if (Array.isArray(data.projects)) renderProjectDetail(data.projects);
    }
  } catch (err) {
    console.error("載入 projects.json 失敗：", err);
  }
}

document.addEventListener("DOMContentLoaded", init);

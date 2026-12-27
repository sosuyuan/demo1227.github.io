const SUBJECT_COLORS = {
  "數學": "#38bdf8",
  "物理": "#a78bfa",
  "化學": "#34d399",
  "生物": "#f472b6",
  "地球科學": "#fbbf24",
  "資訊": "#22d3ee",
};

function subjectColor(subject) {
  return SUBJECT_COLORS[subject] || "#22d3ee";
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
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

function renderHero(ev) {
  document.title = `${ev.edition}專題成果發表會 — ${ev.class_name}`;
  setText("hero-school", `${ev.school} · ${ev.class_name}`);
  setText("hero-title", `${ev.edition}專題成果發表會`);
  setText("hero-theme", ev.theme ? `「${ev.theme}」` : "");
  setText("hero-tagline", ev.tagline || "");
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

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const data = await loadData();
    if (data.event) {
      renderHero(data.event);
      renderContacts(data.event.contacts);
    }
    if (Array.isArray(data.projects)) renderPreview(data.projects);
  } catch (err) {
    console.error("載入 projects.json 失敗：", err);
  }
});

// Theme toggle: dark by default until the visitor picks one
const root = document.documentElement;

function currentTheme() {
  return root.getAttribute("data-theme") || "dark";
}
root.setAttribute("data-theme", currentTheme());

document.getElementById("themeToggle").addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Fade sections in as they scroll into view
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// Highlight the nav link of the section on screen
const navLinks = document.querySelectorAll(".nav-links a");
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => navObserver.observe(s));

// Live GitHub repositories
const GITHUB_USER = "KodaliNavya-dev";
// Repositories never shown in the list (lowercase names)
const HIDDEN_REPOS = ["portfolio", "technicalbatch2"];
const reposEl = document.getElementById("repos");

function timeAgo(dateStr) {
  const days = Math.floor((Date.now() - new Date(dateStr)) / 86400000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return days + " days ago";
  const months = Math.floor(days / 30);
  if (months < 12) return months + (months === 1 ? " month ago" : " months ago");
  const years = Math.floor(months / 12);
  return years + (years === 1 ? " year ago" : " years ago");
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

async function loadRepos() {
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=20`);
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json())
      .filter((r) => !r.fork && !HIDDEN_REPOS.includes(r.name.toLowerCase()))
      .slice(0, 6);

    if (!repos.length) {
      reposEl.innerHTML = '<p class="muted">New repositories will appear here automatically.</p>';
      return;
    }

    reposEl.innerHTML = repos.map((r) => `
      <a class="repo" href="${r.html_url}" target="_blank" rel="noopener">
        <div class="repo-name">${escapeHtml(r.name)}</div>
        ${r.description ? `<p class="repo-desc">${escapeHtml(r.description)}</p>` : ""}
        <div class="repo-meta">
          ${r.language ? `<span>${escapeHtml(r.language)}</span>` : ""}
          ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ""}
          <span>Updated ${timeAgo(r.pushed_at)}</span>
        </div>
      </a>`).join("");
  } catch {
    reposEl.innerHTML = `<p class="muted">Couldn't load repositories right now. <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener" style="color:var(--accent)">View them on GitHub</a>.</p>`;
  }
}
loadRepos();

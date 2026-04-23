function injectLayout() {
  const headerTarget = document.querySelector("[data-header]");
  const footerTarget = document.querySelector("[data-footer]");
  const currentPath = window.location.pathname.split("/").pop() || "index.html";

  if (headerTarget) {
    headerTarget.innerHTML = `
      <header class="site-header">
        <div class="container nav-wrap">
          <a class="brand" href="index.html" aria-label="Knowledge Collective home">
            <span class="brand-mark">KC</span>
            <div>
              <strong>Knowledge Collective</strong>
              <p>Collective learning community</p>
            </div>
          </a>

          <div class="nav-actions">
            <button class="nav-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="primary-nav">
              Menu
            </button>
            <button class="theme-toggle" type="button" aria-label="Toggle dark mode">Theme</button>
          </div>

          <nav id="primary-nav" class="site-nav" aria-label="Primary navigation">
            <ul class="nav-links">
              ${[
                ["index.html", "Home"],
                ["experiments.html", "Experiments"],
                ["research.html", "Research"],
                ["tools.html", "Tools"],
                ["contributors.html", "Contributors"]
              ]
                .map(
                  ([href, label]) =>
                    `<li><a class="${currentPath === href ? "active" : ""}" href="${href}">${label}</a></li>`
                )
                .join("")}
            </ul>
          </nav>
        </div>
      </header>
    `;
  }

  if (footerTarget) {
    footerTarget.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div>
            <h2>Knowledge Collective</h2>
            <p>Built for shared research, reproducible experiments, and meaningful discovery.</p>
          </div>
          <div>
            <h3>Quick Links</h3>
            <ul>
              <li><a href="research.html">Research Library</a></li>
              <li><a href="experiments.html">Experiment Archive</a></li>
              <li><a href="tools.html">Tools Index</a></li>
            </ul>
          </div>
        </div>
      </footer>
    `;
  }
}

function setupResponsiveNav() {
  const nav = document.querySelector(".site-nav");
  const navToggle = document.querySelector(".nav-toggle");

  if (!nav || !navToggle) return;

  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupThemeToggle() {
  const root = document.documentElement;
  const button = document.querySelector(".theme-toggle");
  const storedTheme = localStorage.getItem("kc-theme");

  if (storedTheme) {
    root.setAttribute("data-theme", storedTheme);
  }

  if (!button) return;

  button.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", current);
    localStorage.setItem("kc-theme", current);
  });
}

function renderHome() {
  const latestResearch = document.querySelector("#latest-research");
  const latestExperiments = document.querySelector("#latest-experiments");
  const latestTools = document.querySelector("#latest-tools");

  if (latestResearch) {
    latestResearch.innerHTML = knowledgeData.research
      .slice(0, 2)
      .map(
        (item) => `
          <article class="card">
            <h3>${item.title}</h3>
            <p>${item.abstract}</p>
            <p class="meta">Authors: ${item.authors.join(", ")}</p>
          </article>`
      )
      .join("");
  }

  if (latestExperiments) {
    latestExperiments.innerHTML = knowledgeData.experiments
      .slice(0, 2)
      .map(
        (item) => `
          <article class="card">
            <h3>${item.title}</h3>
            <p>${item.objective}</p>
            <p class="meta">Contributors: ${item.contributors.join(", ")}</p>
          </article>`
      )
      .join("");
  }

  if (latestTools) {
    latestTools.innerHTML = knowledgeData.tools
      .slice(0, 3)
      .map(
        (tool) => `
          <article class="card compact">
            <h3>${tool.name}</h3>
            <p>${tool.description}</p>
            <span class="pill">${tool.category}</span>
          </article>`
      )
      .join("");
  }
}

function renderExperiments() {
  const container = document.querySelector("#experiments-list");
  if (!container) return;

  container.innerHTML = knowledgeData.experiments
    .map(
      (exp) => `
        <article class="card detail-card">
          <h2>${exp.title}</h2>
          <p><strong>Objective:</strong> ${exp.objective}</p>
          <div class="detail-grid">
            <section>
              <h3>Materials / Tools</h3>
              <ul>${exp.materials.map((item) => `<li>${item}</li>`).join("")}</ul>
            </section>
            <section>
              <h3>Procedure</h3>
              <ol>${exp.steps.map((step) => `<li>${step}</li>`).join("")}</ol>
            </section>
            <section>
              <h3>Observations</h3>
              <ul>${exp.observations.map((obs) => `<li>${obs}</li>`).join("")}</ul>
            </section>
          </div>
          <p><strong>Results:</strong> ${exp.results}</p>
          <p><strong>Conclusion:</strong> ${exp.conclusion}</p>
          <p class="meta">Contributors: ${exp.contributors.join(", ")}</p>
        </article>`
    )
    .join("");
}

function renderResearch() {
  const container = document.querySelector("#research-list");
  if (!container) return;

  container.innerHTML = knowledgeData.research
    .map(
      (paper) => `
        <article class="card detail-card">
          <h2>${paper.title}</h2>
          <p><strong>Abstract:</strong> ${paper.abstract}</p>
          <h3>Key Findings</h3>
          <ul>${paper.findings.map((finding) => `<li>${finding}</li>`).join("")}</ul>
          <p><strong>Why it matters:</strong> ${paper.impact}</p>
          <h3>References</h3>
          <ul>
            ${paper.references
              .map((ref) => `<li><a href="${ref.url}" target="_blank" rel="noopener noreferrer">${ref.label}</a></li>`)
              .join("")}
          </ul>
          <p class="meta">Authors: ${paper.authors.join(", ")}</p>
        </article>`
    )
    .join("");
}

function renderTools() {
  const container = document.querySelector("#tools-list");
  if (!container) return;

  container.innerHTML = knowledgeData.tools
    .map(
      (tool) => `
        <article class="card">
          <div class="title-row">
            <h2>${tool.name}</h2>
            <span class="pill">${tool.category}</span>
          </div>
          <p>${tool.description}</p>
          <p><strong>Why useful:</strong> ${tool.usefulness}</p>
          <a class="inline-link" href="${tool.link}" target="_blank" rel="noopener noreferrer">Visit resource</a>
        </article>`
    )
    .join("");
}

function renderContributors() {
  const container = document.querySelector("#contributors-list");
  if (!container) return;

  container.innerHTML = knowledgeData.contributors
    .map(
      (person) => `
        <article class="card compact">
          <h2>${person.name}</h2>
          <p><strong>Interests:</strong> ${person.interests.join(", ")}</p>
          <p><strong>Contributions:</strong> ${person.contributions}</p>
        </article>`
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  injectLayout();
  setupResponsiveNav();
  setupThemeToggle();
  renderHome();
  renderExperiments();
  renderResearch();
  renderTools();
  renderContributors();
});

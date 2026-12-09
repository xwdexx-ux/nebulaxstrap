let lang = "en";
let gIdx = 0;
let plat = "Windows";
let mIdx = 0;

function t(k, vars = {}) {
  let s = (STR[lang] && STR[lang][k]) || STR.en[k] || k;
  Object.entries(vars).forEach(([a, b]) => { s = s.replace(`{${a}}`, String(b)); });
  return s;
}

function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  document.getElementById("l-en").classList.toggle("active", l === "en");
  document.getElementById("l-ru").classList.toggle("active", l === "ru");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (STR[l][key]) el.textContent = STR[l][key];
  });
}

function art(g, mini = false) {
  const w = mini ? 30 : 416;
  const h = mini ? 30 : 178;
  return `
    <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g_${g.id}_${mini ? "m" : "b"}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${g.c1}" />
          <stop offset="55%" stop-color="${g.c2}" />
          <stop offset="100%" stop-color="#070a12" />
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#g_${g.id}_${mini ? "m" : "b"})" />
      ${mini ? `
        <circle cx="15" cy="15" r="9" fill="rgba(255,255,255,0.14)" />
        <text x="15" y="19" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">${g.name.slice(0,2).toUpperCase()}</text>
      ` : `
        <circle cx="312" cy="40" r="80" fill="rgba(255,255,255,0.06)" />
        <rect x="146" y="28" width="124" height="98" rx="14" fill="rgba(3,4,8,0.4)" stroke="rgba(255,255,255,0.18)" />
        <circle cx="208" cy="58" r="14" fill="rgba(255,255,255,0.22)" />
        <rect x="194" y="76" width="28" height="32" rx="6" fill="rgba(255,255,255,0.16)" />
        <line x1="170" y1="88" x2="192" y2="82" stroke="#93c5fd" stroke-width="3" stroke-linecap="round" />
        <line x1="224" y1="82" x2="246" y2="88" stroke="#c4b5fd" stroke-width="3" stroke-linecap="round" />
      `}
    </svg>
  `;
}

function drawStage() {
  const g = GAMES[gIdx];
  document.getElementById("pName").textContent = g.name;
  document.getElementById("pCount").textContent = `${String(gIdx + 1).padStart(2, "0")} / ${String(GAMES.length).padStart(2, "0")}`;
  document.getElementById("stageEl").innerHTML = `
    ${art(g, false)}
    <span class="stage-pill">${g.name} · Preset</span>
    <button class="arr l" onclick="shiftGame(-1)" aria-label="Previous">‹</button>
    <div class="stage-foot">
      <div>
        <div class="stage-title">${g.name}</div>
        <div class="stage-meta">Place ${g.place} · ${g.mode}</div>
      </div>
      <span class="stage-meta">${String(gIdx + 1).padStart(2, "0")} / ${String(GAMES.length).padStart(2, "0")}</span>
    </div>
    <button class="arr r" onclick="shiftGame(1)" aria-label="Next">›</button>
  `;
}

function drawGames() {
  document.getElementById("gamesGridEl").innerHTML = GAMES.map((g, i) => `
    <button class="game-btn ${i === gIdx ? "active" : ""}" onclick="selectGame(${i})">
      <span class="game-thumb">${art(g, true)}</span>
      <span>
        <span class="g-name" style="display:block;">${g.name}</span>
        <span class="g-place" style="display:block;">${g.place}</span>
      </span>
    </button>
  `).join("");
}

function selectGame(i) {
  gIdx = (i + GAMES.length) % GAMES.length;
  drawStage();
  drawGames();
  if (mIdx === 2) drawMod();
}

function shiftGame(d) { selectGame(gIdx + d); }

function choosePlat(p, el) {
  plat = p;
  document.querySelectorAll(".plat-card").forEach((b) => b.classList.remove("active"));
  if (el) el.classList.add("active");
}

function ping(kind) {
  const g = GAMES[gIdx];
  const out = document.getElementById("noteOut");
  if (kind === "plat") {
    const u = RELEASE_LINKS[plat];
    if (u && u.trim()) window.open(u, "_blank", "noopener");
    out.textContent = t("nPlat", { plat, game: g.name });
  } else if (kind === "dl") {
    out.textContent = t("nDl");
  } else {
    out.textContent = t("nChat");
  }
}

function pickMod(i) {
  mIdx = (i + MODS.length) % MODS.length;
  ["engine", "optimizer", "presets"].forEach((k, idx) => {
    document.getElementById("tab-" + k).classList.toggle("active", idx === mIdx);
  });
  drawMod();
}

function setFps(el) {
  const v = el.value || "240";
  const box = document.getElementById("fpsVal");
  if (box) box.textContent = v;
}

function drawMod() {
  const m = MODS[mIdx];
  const g = GAMES[gIdx];
  const box = document.getElementById("modStack");

  const rowsHtml = mIdx === 0 ? `
    <div class="setting-row"><span>Target FPS</span><input class="setting-inp" type="number" value="240" oninput="setFps(this)" /></div>
    <div class="setting-row"><span>CPU Lightning</span><span class="sw-on"></span></div>
    <div class="setting-row"><span>Network Trim</span><span class="sw-on"></span></div>
  ` : mIdx === 1 ? `
    <div class="setting-row"><span>Frame Pacing</span><span style="color:var(--ok); font-weight:700;">Tuned</span></div>
    <div class="setting-row"><span>Shadow Trim</span><span class="sw-on"></span></div>
    <div class="setting-row"><span>Texture Cap</span><span style="color:var(--warn); font-weight:700;">Balanced</span></div>
  ` : `
    <div class="setting-row"><span>Active Game</span><strong>${g.name}</strong></div>
    <div class="setting-row"><span>Profile Scope</span><span style="color:#93c5fd;">Per-Game</span></div>
    <div class="setting-row"><span>JSON Output</span><span style="color:var(--ok);">Ready</span></div>
  `;

  box.innerHTML = `
    <div class="app-frame">
      <div class="app-bar">
        <span>${m.step} · ${m.title}</span>
        <div class="dots-row">
          <button class="dot-ind ${mIdx === 0 ? "on" : ""}" onclick="pickMod(0)" aria-label="1"></button>
          <button class="dot-ind ${mIdx === 1 ? "on" : ""}" onclick="pickMod(1)" aria-label="2"></button>
          <button class="dot-ind ${mIdx === 2 ? "on" : ""}" onclick="pickMod(2)" aria-label="3"></button>
        </div>
      </div>
      <div class="app-body">
        <div class="app-side">
          <div class="side-item ${mIdx === 0 ? "on" : ""}">FastFlags</div>
          <div class="side-item ${mIdx === 1 ? "on" : ""}">Optimizer</div>
          <div class="side-item ${mIdx === 2 ? "on" : ""}">Presets</div>
          <div class="side-item">Export</div>
        </div>
        <div class="app-main">${rowsHtml}</div>
      </div>
    </div>

    <div class="mod-card">
      <div class="mod-num">
        <span class="mod-ico">${m.icon}</span>
        <span style="font-size:12px; font-weight:800; color:var(--muted);">${m.num}</span>
      </div>
      <div style="font-size:16px; font-weight:800; margin-bottom:5px;">${m.title}</div>
      <div style="font-size:12.5px; color:var(--muted);">${m.desc}</div>
      <div class="tags">
        ${m.tags.map((x) => `<span class="tag">${x}</span>`).join("")}
      </div>
    </div>
  `;
}

function toggleFaq(btn) {
  btn.parentElement.classList.toggle("open");
}

drawStage();
drawGames();
drawMod();

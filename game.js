(() => {
  "use strict";

  const SAVE_KEY = "kpl-manager-save-v1";

  /** @type {{myTeamId: string|null, budget: number, transfers: Record<string,string>}} */
  let state = {
    myTeamId: null,
    budget: STARTING_BUDGET,
    transfers: {}, // playerId -> new teamId ("FA" = free agent / released)
  };

  let marketFilter = { position: "ALL", team: "ALL", query: "" };

  // ---------- persistence ----------

  function save() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }

  function load() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.myTeamId) return false;
      state = Object.assign({ myTeamId: null, budget: STARTING_BUDGET, transfers: {} }, parsed);
      return true;
    } catch (e) {
      return false;
    }
  }

  function applyTransfers() {
    for (const p of PLAYERS) {
      if (Object.prototype.hasOwnProperty.call(state.transfers, p.id)) {
        p._teamId = state.transfers[p.id];
      } else {
        p._teamId = p.teamId;
      }
    }
  }

  function currentTeamOf(player) {
    return player._teamId;
  }

  // ---------- helpers ----------

  function fmtMoney(n) {
    return `${n.toLocaleString("zh-CN")}万`;
  }

  function teamById(id) {
    return TEAMS.find((t) => t.id === id);
  }

  function playersOfTeam(teamId) {
    return PLAYERS.filter((p) => currentTeamOf(p) === teamId);
  }

  function mySquad() {
    return playersOfTeam(state.myTeamId);
  }

  function squadRating(players) {
    if (players.length === 0) return 0;
    let total = 0;
    for (const pos of POSITIONS) {
      const best = players
        .filter((p) => p.position === pos)
        .sort((a, b) => b.overall - a.overall)[0];
      total += best ? best.overall : 50;
    }
    return Math.round(total / POSITIONS.length);
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 1800);
  }

  // ---------- picker screen ----------

  function renderPicker() {
    const grid = document.getElementById("team-grid");
    grid.innerHTML = "";
    for (const team of TEAMS) {
      const card = document.createElement("div");
      card.className = "team-card";
      card.innerHTML = `
        <span class="dot" style="background:${team.color}"></span>
        <span class="team-name">${team.name}</span>
        <span class="team-tier">档位 ${team.tier} · ${playersOfTeam(team.id).length} 名在册选手</span>
      `;
      card.addEventListener("click", () => chooseTeam(team.id));
      grid.appendChild(card);
    }
  }

  function chooseTeam(teamId) {
    state.myTeamId = teamId;
    state.budget = STARTING_BUDGET;
    state.transfers = {};
    save();
    showGameScreen();
  }

  function showGameScreen() {
    document.getElementById("picker-screen").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");
    renderTopBar();
    renderActiveTab();
  }

  // ---------- top bar ----------

  function renderTopBar() {
    const team = teamById(state.myTeamId);
    document.getElementById("my-team-name").textContent = team ? team.name : "—";
    document.getElementById("stat-budget").textContent = fmtMoney(state.budget);
    document.getElementById("stat-rating").textContent = squadRating(mySquad());
    document.getElementById("stat-count").textContent = mySquad().length;
  }

  // ---------- tabs ----------

  let activeTab = "squad";

  function renderActiveTab() {
    document.querySelectorAll(".tab-panel").forEach((el) => el.classList.add("hidden"));
    document.querySelectorAll(".tab-btn").forEach((el) => el.classList.remove("active"));
    document.getElementById(`tab-${activeTab}`).classList.remove("hidden");
    document.querySelector(`.tab-btn[data-tab="${activeTab}"]`).classList.add("active");

    if (activeTab === "squad") renderSquadTab();
    if (activeTab === "market") renderMarketTab();
    if (activeTab === "clubs") renderClubsTab();
  }

  function playerRow(p, { showTeam, actionLabel, actionClass, onAction, disabled }) {
    const team = teamById(currentTeamOf(p)) || { name: "自由球员" };
    const tr = document.createElement("tr");
    if (p.isPlaceholder) tr.className = "placeholder-row";
    tr.innerHTML = `
      <td>${p.name}${p.isPlaceholder ? " <small>(占位)</small>" : ""}</td>
      <td><span class="pos-badge">${POSITION_LABELS[p.position]}</span></td>
      ${showTeam ? `<td>${team.name}</td>` : ""}
      <td>${p.overall}</td>
      <td>${fmtMoney(p.value)}</td>
      <td></td>
    `;
    const actionCell = tr.lastElementChild;
    const btn = document.createElement("button");
    btn.className = `btn ${actionClass}`;
    btn.textContent = actionLabel;
    btn.disabled = !!disabled;
    btn.addEventListener("click", onAction);
    actionCell.appendChild(btn);
    return tr;
  }

  // ---------- squad tab ----------

  function renderSquadTab() {
    const panel = document.getElementById("tab-squad");
    const squad = mySquad().sort((a, b) => b.overall - a.overall);

    if (squad.length === 0) {
      panel.innerHTML = `<div class="empty-state">你的阵容空空如也，去转会市场签几名选手吧。</div>`;
      return;
    }

    panel.innerHTML = "";
    const table = document.createElement("table");
    table.innerHTML = `
      <thead><tr>
        <th>选手</th><th>位置</th><th>评分</th><th>身价</th><th></th>
      </tr></thead>
    `;
    const tbody = document.createElement("tbody");
    for (const p of squad) {
      tbody.appendChild(
        playerRow(p, {
          showTeam: false,
          actionLabel: "出售",
          actionClass: "btn-sell",
          onAction: () => sellPlayer(p),
        })
      );
    }
    table.appendChild(tbody);
    panel.appendChild(table);
  }

  function sellPlayer(p) {
    const refund = Math.round(p.value * 0.7);
    if (!confirm(`将 ${p.name} 出售给自由市场，获得 ${fmtMoney(refund)}？`)) return;
    state.transfers[p.id] = "FA";
    state.budget += refund;
    applyTransfers();
    save();
    renderTopBar();
    renderActiveTab();
    toast(`已出售 ${p.name}，入账 ${fmtMoney(refund)}`);
  }

  // ---------- market tab ----------

  function renderMarketTab() {
    const panel = document.getElementById("tab-market");
    panel.innerHTML = "";

    const filters = document.createElement("div");
    filters.className = "filters";
    filters.innerHTML = `
      <input id="mk-search" type="text" placeholder="搜索选手姓名..." value="${marketFilter.query}" />
      <select id="mk-pos">
        <option value="ALL">全部位置</option>
        ${POSITIONS.map((p) => `<option value="${p}" ${marketFilter.position === p ? "selected" : ""}>${POSITION_LABELS[p]}</option>`).join("")}
      </select>
      <select id="mk-team">
        <option value="ALL">全部俱乐部</option>
        <option value="FA" ${marketFilter.team === "FA" ? "selected" : ""}>自由球员</option>
        ${TEAMS.map((t) => `<option value="${t.id}" ${marketFilter.team === t.id ? "selected" : ""}>${t.name}</option>`).join("")}
      </select>
    `;
    panel.appendChild(filters);

    filters.querySelector("#mk-search").addEventListener("input", (e) => {
      marketFilter.query = e.target.value;
      renderMarketList();
    });
    filters.querySelector("#mk-pos").addEventListener("change", (e) => {
      marketFilter.position = e.target.value;
      renderMarketList();
    });
    filters.querySelector("#mk-team").addEventListener("change", (e) => {
      marketFilter.team = e.target.value;
      renderMarketList();
    });

    const listWrap = document.createElement("div");
    listWrap.id = "mk-list";
    panel.appendChild(listWrap);

    renderMarketList();
  }

  function renderMarketList() {
    const wrap = document.getElementById("mk-list");
    if (!wrap) return;

    let pool = PLAYERS.filter((p) => currentTeamOf(p) !== state.myTeamId);
    if (marketFilter.position !== "ALL") pool = pool.filter((p) => p.position === marketFilter.position);
    if (marketFilter.team !== "ALL") pool = pool.filter((p) => currentTeamOf(p) === marketFilter.team);
    if (marketFilter.query.trim()) {
      const q = marketFilter.query.trim();
      pool = pool.filter((p) => p.name.includes(q));
    }
    pool = pool.sort((a, b) => b.overall - a.overall);

    if (pool.length === 0) {
      wrap.innerHTML = `<div class="empty-state">没有符合条件的选手。</div>`;
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead><tr>
        <th>选手</th><th>位置</th><th>所属俱乐部</th><th>评分</th><th>身价</th><th></th>
      </tr></thead>
    `;
    const tbody = document.createElement("tbody");
    for (const p of pool) {
      const canAfford = state.budget >= p.value;
      tbody.appendChild(
        playerRow(p, {
          showTeam: true,
          actionLabel: canAfford ? "签下" : "预算不足",
          actionClass: "btn-buy",
          disabled: !canAfford,
          onAction: () => buyPlayer(p),
        })
      );
    }
    table.appendChild(tbody);
    wrap.innerHTML = "";
    wrap.appendChild(table);
  }

  function buyPlayer(p) {
    if (state.budget < p.value) return;
    if (!confirm(`签下 ${p.name}（${POSITION_LABELS[p.position]}），花费 ${fmtMoney(p.value)}？`)) return;
    state.transfers[p.id] = state.myTeamId;
    state.budget -= p.value;
    applyTransfers();
    save();
    renderTopBar();
    renderActiveTab();
    toast(`已签下 ${p.name}！`);
  }

  // ---------- clubs tab ----------

  function renderClubsTab() {
    const panel = document.getElementById("tab-clubs");
    panel.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "club-list";

    for (const team of TEAMS) {
      const roster = playersOfTeam(team.id);
      const card = document.createElement("div");
      card.className = "club-card";
      card.innerHTML = `
        <h3>${team.name}${team.id === state.myTeamId ? " ⭐" : ""}</h3>
        <div class="club-meta">档位 ${team.tier} · ${roster.length} 人 · 阵容评分 ${squadRating(roster)}</div>
      `;
      const btn = document.createElement("button");
      btn.className = "btn btn-ghost";
      btn.textContent = "查看该队选手";
      btn.addEventListener("click", () => {
        marketFilter.team = team.id;
        marketFilter.position = "ALL";
        marketFilter.query = "";
        activeTab = "market";
        renderActiveTab();
      });
      card.appendChild(btn);
      grid.appendChild(card);
    }
    panel.appendChild(grid);
  }

  // ---------- reset ----------

  function resetGame() {
    if (!confirm("确定要重新开始吗？当前存档将被清除。")) return;
    localStorage.removeItem(SAVE_KEY);
    state = { myTeamId: null, budget: STARTING_BUDGET, transfers: {} };
    applyTransfers();
    document.getElementById("game-screen").classList.add("hidden");
    document.getElementById("picker-screen").classList.remove("hidden");
    renderPicker();
  }

  // ---------- init ----------

  function init() {
    applyTransfers();
    renderPicker();

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        renderActiveTab();
      });
    });
    document.getElementById("reset-btn").addEventListener("click", resetGame);

    if (load()) {
      applyTransfers();
      showGameScreen();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();

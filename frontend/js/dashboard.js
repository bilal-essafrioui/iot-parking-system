const BASE_URL = "http://localhost:3000";

let previousData = {};
const activityLog = [];

async function fetchStatus() {
  try {
    const res = await fetch(`${BASE_URL}/api/parking/status`);
    if (!res.ok) throw new Error("API error");
    const data = await res.json();

    updateConnectionStatus(true);
    renderPlaces(data);
    updateStats(data);
    updateLastTime();
  } catch (err) {
    console.error("Error fetching status:", err);
    updateConnectionStatus(false);
  }
}

function renderPlaces(data) {
  const container = document.getElementById("parking-container");
  if (!container) return;
  container.innerHTML = "";

  data.forEach(place => {
    const prev = previousData[place.placeId];
    const changed = prev !== undefined && prev !== place.status;

    if (changed) addActivity(place.placeId, place.status);
    previousData[place.placeId] = place.status;

    const isFree = place.status === "free";
    const card = document.createElement("div");
    card.className = `place-card ${place.status}${changed ? " updating" : ""}`;

    card.innerHTML = `
      <div class="place-top">
        <span class="place-id">Place · ${String(place.placeId).padStart(2, "0")}</span>
        <div class="place-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="2"/>
            <path d="M16 8h4l3 5v3h-7V8z"/>
            <circle cx="5.5" cy="18.5" r="2.5"/>
            <circle cx="18.5" cy="18.5" r="2.5"/>
          </svg>
        </div>
      </div>
      <div class="place-info">
        <div class="place-status-text">${isFree ? "Disponible" : "Occupée"}</div>
        <div class="place-desc">${isFree ? "Cette place est libre" : "Place actuellement occupée"}</div>
      </div>
      <div class="place-bottom">
        <span class="badge ${place.status}">${isFree ? "Libre" : "Occupée"}</span>
      </div>
    `;

    container.appendChild(card);
  });
}

function updateStats(data) {
  const total = data.length;
  const free = data.filter(p => p.status === "free").length;
  const occupied = total - free;
  const pct = total > 0 ? Math.round((free / total) * 100) : 0;

  const elTotal = document.getElementById("stat-total");
  const elFree = document.getElementById("stat-free");
  const elOccupied = document.getElementById("stat-occupied");
  const elFill = document.getElementById("occupancy-fill");
  const elPct = document.getElementById("occ-pct");

  if (elTotal) elTotal.textContent = total;
  if (elFree) elFree.textContent = free;
  if (elOccupied) elOccupied.textContent = occupied;
  if (elPct) elPct.textContent = pct + "% disponibles";

  if (elFill) {
    elFill.style.width = pct + "%";
    elFill.className = "occupancy-fill";
    if (pct <= 30) elFill.classList.add("high");
    else if (pct <= 60) elFill.classList.add("medium");
  }
}

function updateLastTime() {
  const el = document.getElementById("last-update");
  if (el) el.textContent = new Date().toLocaleTimeString("fr-FR");
}

function updateConnectionStatus(online) {
  const dot = document.getElementById("conn-dot");
  const text = document.getElementById("conn-text");
  if (!dot || !text) return;

  if (online) {
    dot.className = "connection-dot";
    text.textContent = "Connecté au serveur";
    text.style.color = "var(--text-secondary)";
  } else {
    dot.className = "connection-dot offline";
    text.textContent = "Connexion perdue…";
    text.style.color = "var(--red)";
  }
}

function addActivity(placeId, status) {
  activityLog.unshift({
    placeId,
    status,
    time: new Date().toLocaleTimeString("fr-FR")
  });
  if (activityLog.length > 20) activityLog.pop();
  renderActivity();
}

function renderActivity() {
  const list = document.getElementById("activity-list");
  if (!list) return;

  if (activityLog.length === 0) {
    list.innerHTML = `<div style="text-align:center;padding:1.5rem;font-size:13px;color:var(--text-muted)">En attente de changements…</div>`;
    return;
  }

  list.innerHTML = "";
  activityLog.forEach(item => {
    const el = document.createElement("div");
    el.className = "activity-item";
    el.innerHTML = `
      <div class="activity-dot ${item.status}"></div>
      <div class="activity-text">
        <strong>Place ${item.placeId}</strong> est passée à
        <strong>${item.status === "free" ? "disponible" : "occupée"}</strong>
      </div>
      <div class="activity-time">${item.time}</div>
    `;
    list.appendChild(el);
  });
}

// Init
fetchStatus();
setInterval(fetchStatus, 2000);
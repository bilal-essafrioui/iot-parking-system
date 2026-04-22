const BASE_URL = "http://localhost:3000";

let allData = [];
let filteredData = [];
let currentFilter = "all";
let currentPage = 1;
const PER_PAGE = 12;
let chart = null;

async function fetchHistory() {
  try {
    const res = await fetch(`${BASE_URL}/api/parking/history`);
    if (!res.ok) throw new Error("API error");
    allData = await res.json();
    allData.reverse();
    applyFilter(currentFilter);
    renderChart();
    updateStats();
  } catch (err) {
    console.error("Error fetching history:", err);
    const tbody = document.getElementById("table-body");
    if (tbody) tbody.innerHTML = `<tr><td colspan="3" class="table-empty">Impossible de charger l'historique.</td></tr>`;
  }
}

function applyFilter(filter) {
  currentFilter = filter;
  currentPage = 1;

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });

  if (filter === "all") filteredData = [...allData];
  else if (filter === "free") filteredData = allData.filter(i => i.status === "free");
  else if (filter === "occupied") filteredData = allData.filter(i => i.status === "occupied");
  else if (filter === "place1") filteredData = allData.filter(i => String(i.placeId) === "1");
  else if (filter === "place2") filteredData = allData.filter(i => String(i.placeId) === "2");

  renderTable();
}

function renderTable() {
  const tbody = document.getElementById("table-body");
  if (!tbody) return;

  const start = (currentPage - 1) * PER_PAGE;
  const pageData = filteredData.slice(start, start + PER_PAGE);

  if (pageData.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" class="table-empty">Aucune entrée trouvée.</td></tr>`;
    const info = document.getElementById("pagination-info");
    const ctrl = document.getElementById("pagination-controls");
    if (info) info.textContent = "0 résultats";
    if (ctrl) ctrl.innerHTML = "";
    return;
  }

  tbody.innerHTML = "";
  pageData.forEach(item => {
    const tr = document.createElement("tr");
    const date = new Date(item.timestamp);
    const dateStr = date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
    const timeStr = date.toLocaleTimeString("fr-FR");

    tr.innerHTML = `
      <td>
        <div class="table-place">
          <div class="table-place-dot"></div>
          <span class="table-place-name">Place ${item.placeId}</span>
        </div>
      </td>
      <td><span class="badge ${item.status}">${item.status === "free" ? "Libre" : "Occupée"}</span></td>
      <td class="table-time">${dateStr} · ${timeStr}</td>
    `;
    tbody.appendChild(tr);
  });

  renderPagination();
}

function renderPagination() {
  const total = filteredData.length;
  const totalPages = Math.ceil(total / PER_PAGE);
  const start = (currentPage - 1) * PER_PAGE + 1;
  const end = Math.min(currentPage * PER_PAGE, total);

  const info = document.getElementById("pagination-info");
  const controls = document.getElementById("pagination-controls");
  if (!info || !controls) return;

  info.textContent = `${start}–${end} sur ${total} entrées`;
  controls.innerHTML = "";

  const prevBtn = document.createElement("button");
  prevBtn.className = "page-btn";
  prevBtn.textContent = "←";
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => { currentPage--; renderTable(); };
  controls.appendChild(prevBtn);

  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, startPage + 4);
  if (endPage - startPage < 4) startPage = Math.max(1, endPage - 4);

  for (let i = startPage; i <= endPage; i++) {
    const btn = document.createElement("button");
    btn.className = `page-btn${i === currentPage ? " active" : ""}`;
    btn.textContent = i;
    btn.onclick = () => { currentPage = i; renderTable(); };
    controls.appendChild(btn);
  }

  const nextBtn = document.createElement("button");
  nextBtn.className = "page-btn";
  nextBtn.textContent = "→";
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.onclick = () => { currentPage++; renderTable(); };
  controls.appendChild(nextBtn);
}

function updateStats() {
  const total = allData.length;
  const free = allData.filter(i => i.status === "free").length;
  const occupied = total - free;
  const pct = total > 0 ? Math.round((free / total) * 100) : 0;

  const elTotal = document.getElementById("hist-total");
  const elFree = document.getElementById("hist-free");
  const elOccupied = document.getElementById("hist-occupied");

  if (elTotal) elTotal.textContent = total;
  if (elFree) elFree.textContent = free;
  if (elOccupied) elOccupied.textContent = occupied;
}

function renderChart() {
  const ctx = document.getElementById("historyChart");
  if (!ctx) return;

  const last20 = [...allData].slice(0, 20).reverse();

  const labels = last20.map(item => {
    const d = new Date(item.timestamp);
    return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  });

  const values = last20.map(item => item.status === "free" ? 1 : 0);

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Disponibilité",
        data: values,
        borderColor: "#4f9cf9",
        backgroundColor: "rgba(79,156,249,0.08)",
        borderWidth: 2,
        pointBackgroundColor: values.map(v => v === 1 ? "#22d07a" : "#ff5f5f"),
        pointBorderColor: "transparent",
        pointRadius: 5,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#13161b",
          borderColor: "rgba(255,255,255,0.07)",
          borderWidth: 1,
          titleColor: "#8a919e",
          bodyColor: "#f0f2f5",
          callbacks: {
            label: ctx => ctx.parsed.y === 1 ? "Libre" : "Occupée"
          }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: { color: "#4a5160", font: { size: 11, family: "'DM Mono'" } }
        },
        y: {
          min: -0.2, max: 1.2,
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: {
            color: "#4a5160",
            font: { size: 11 },
            stepSize: 1,
            callback: v => v === 1 ? "Libre" : v === 0 ? "Occupée" : ""
          }
        }
      }
    }
  });
}

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
});

// Init
fetchHistory();
setInterval(fetchHistory, 5000);
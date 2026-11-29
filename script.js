const STORAGE_KEY = "kik-lkpd6-validasi-ide-v1";

const initialIdeas = [
  { id: 1, name: "Sistem stok real-time", feasibility: 5, impact: 5 },
  { id: 2, name: "Katalog digital + jumlah stok", feasibility: 5, impact: 5 },
  { id: 3, name: "Pencarian produk + cek stok", feasibility: 5, impact: 5 },
  { id: 4, name: "Notifikasi barang kembali tersedia", feasibility: 4, impact: 5 },
  { id: 5, name: "Update stok otomatis setelah transaksi", feasibility: 4, impact: 5 },
  { id: 6, name: "Status stok: Tersedia/Terbatas/Habis", feasibility: 5, impact: 5 },
  { id: 7, name: "Informasi lokasi rak barang", feasibility: 4, impact: 4 },
  { id: 8, name: "Rekomendasi produk alternatif", feasibility: 4, impact: 4 },
  { id: 9, name: "Cek stok sebelum datang ke toko", feasibility: 5, impact: 5 },
  { id: 10, name: "Integrasi informasi produk dengan WhatsApp", feasibility: 4, impact: 4 }
];

let ideas = loadIdeas();
let matrixChart = null;
let scoreChart = null;
const $ = (selector) => document.querySelector(selector);

function loadIdeas() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const valid = Array.isArray(parsed) &&
        parsed.length === initialIdeas.length &&
        parsed.every((idea) =>
          initialIdeas.some((item) => item.id === idea.id) &&
          Number.isInteger(idea.feasibility) && idea.feasibility >= 1 && idea.feasibility <= 5 &&
          Number.isInteger(idea.impact) && idea.impact >= 1 && idea.impact <= 5
        );
      if (valid) return parsed.map((idea) => ({
        ...initialIdeas.find((item) => item.id === idea.id),
        feasibility: idea.feasibility,
        impact: idea.impact
      }));
    }
  } catch (error) {
    console.warn("Saved data could not be loaded.", error);
  }
  return initialIdeas.map((idea) => ({ ...idea }));
}

function saveIdeas() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    $("#saveStatus").textContent = "Data berhasil disimpan di browser ini.";
  } catch (error) {
    $("#saveStatus").textContent = "Data tidak dapat disimpan. Periksa pengaturan browser.";
    console.error(error);
  }
}

function getTotal(idea) {
  return idea.feasibility + idea.impact;
}

function getQuadrant(idea) {
  const highFeasibility = idea.feasibility >= 4;
  const highImpact = idea.impact >= 4;
  if (highFeasibility && highImpact) return "Prioritas Utama";
  if (!highFeasibility && highImpact) return "Potensi";
  if (highFeasibility && !highImpact) return "Pertimbangkan";
  return "Tunda";
}

function renderTable() {
  const tbody = $("#ideaTable");
  tbody.replaceChildren();

  ideas.forEach((idea, index) => {
    const row = document.createElement("tr");
    const numberCell = document.createElement("td");
    numberCell.textContent = index + 1;

    const nameCell = document.createElement("td");
    nameCell.textContent = idea.name;

    const feasibilityCell = document.createElement("td");
    const feasibilitySelect = createScoreSelect(idea.feasibility, `Feasibility untuk ${idea.name}`);
    feasibilitySelect.addEventListener("change", () => {
      idea.feasibility = Number(feasibilitySelect.value);
      updateApp();
    });
    feasibilityCell.append(feasibilitySelect);

    const impactCell = document.createElement("td");
    const impactSelect = createScoreSelect(idea.impact, `Impact untuk ${idea.name}`);
    impactSelect.addEventListener("change", () => {
      idea.impact = Number(impactSelect.value);
      updateApp();
    });
    impactCell.append(impactSelect);

    const totalCell = document.createElement("td");
    totalCell.className = "score-total";
    totalCell.textContent = getTotal(idea);

    const quadrantCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "quadrant";
    badge.textContent = getQuadrant(idea);
    quadrantCell.append(badge);

    row.append(numberCell, nameCell, feasibilityCell, impactCell, totalCell, quadrantCell);
    tbody.append(row);
  });
}

function createScoreSelect(value, label) {
  const select = document.createElement("select");
  select.className = "score-select";
  select.setAttribute("aria-label", label);
  for (let score = 1; score <= 5; score++) {
    const option = document.createElement("option");
    option.value = score;
    option.textContent = score;
    option.selected = score === value;
    select.append(option);
  }
  return select;
}

function renderStats() {
  $("#ideaCount").textContent = ideas.length;
  $("#priorityCount").textContent = ideas.filter((idea) => getQuadrant(idea) === "Prioritas Utama").length;
  $("#highestScore").textContent = `${Math.max(...ideas.map(getTotal))}/10`;
}

function renderPriority() {
  const sorted = [...ideas].sort((a, b) =>
    getTotal(b) - getTotal(a) ||
    b.impact - a.impact ||
    b.feasibility - a.feasibility ||
    a.id - b.id
  );
  const best = sorted[0];
  const container = $("#priorityResult");
  container.replaceChildren();

  const card = document.createElement("div");
  card.className = "priority-card";
  const label = document.createElement("span");
  label.className = "quadrant";
  label.textContent = getQuadrant(best);
  const title = document.createElement("h3");
  title.textContent = best.name;
  const scores = document.createElement("p");
  scores.textContent = `Feasibility: ${best.feasibility}/5 · Impact: ${best.impact}/5 · Total: ${getTotal(best)}/10`;
  const explanation = document.createElement("p");
  explanation.textContent = "Ide ini berada di peringkat teratas berdasarkan total skor, dengan Impact dan Feasibility sebagai penentu jika terjadi seri. Ini adalah rekomendasi awal yang masih perlu diuji kepada calon pengguna.";
  card.append(label, title, scores, explanation);
  container.append(card);
}

function renderCharts() {
  if (typeof Chart === "undefined") {
    $("#saveStatus").textContent = "Chart.js belum tersedia. Periksa koneksi internet lalu muat ulang.";
    return;
  }
  if (matrixChart) matrixChart.destroy();
  if (scoreChart) scoreChart.destroy();

  const labels = ["Prioritas Utama", "Potensi", "Pertimbangkan", "Tunda"];
  const colors = {
    "Prioritas Utama": "#3157d5",
    "Potensi": "#d97706",
    "Pertimbangkan": "#0f8a75",
    "Tunda": "#8a94a6"
  };

  matrixChart = new Chart($("#matrixChart"), {
    type: "scatter",
    data: {
      datasets: labels.map((label) => ({
        label,
        data: ideas.filter((idea) => getQuadrant(idea) === label).map((idea) => ({
          x: idea.feasibility, y: idea.impact, ideaName: idea.name, total: getTotal(idea)
        })),
        backgroundColor: colors[label],
        pointRadius: 7,
        pointHoverRadius: 10
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        x: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: "Feasibility (Kelayakan)" } },
        y: { min: 1, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: "Impact (Dampak)" } }
      },
      plugins: {
        legend: { position: "bottom" },
        tooltip: { callbacks: { label(context) {
          const point = context.raw;
          return [`${point.ideaName}`, `Feasibility: ${point.x}`, `Impact: ${point.y}`, `Total: ${point.total}`];
        }}}
      }
    }
  });

  scoreChart = new Chart($("#scoreChart"), {
    type: "bar",
    data: {
      labels: ideas.map((idea) => idea.name),
      datasets: [{
        label: "Total Score",
        data: ideas.map(getTotal),
        backgroundColor: ideas.map((idea) => colors[getQuadrant(idea)]),
        borderRadius: 5
      }]
    },
    options: {
      indexAxis: "y", responsive: true, maintainAspectRatio: false,
      scales: {
        x: { min: 0, max: 10, ticks: { stepSize: 2 }, title: { display: true, text: "Total Score (maks. 10)" } },
        y: { ticks: { font: { size: 10 } } }
      },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label(context) { return `Total: ${context.raw}/10`; }}}
      }
    }
  });
}

function renderReport() {
  const totalIdeas = ideas.length;
  const average = (ideas.reduce((sum, idea) => sum + getTotal(idea), 0) / totalIdeas).toFixed(1);
  const highHigh = ideas.filter((idea) => getQuadrant(idea) === "Prioritas Utama").length;
  const bestScore = Math.max(...ideas.map(getTotal));
  const stats = [
    ["Jumlah ide", totalIdeas],
    ["Rata-rata total skor", `${average}/10`],
    ["Skor tertinggi", `${bestScore}/10`],
    ["Prioritas Utama", highHigh],
    ["Potensi", ideas.filter((idea) => getQuadrant(idea) === "Potensi").length],
    ["Pertimbangkan / Tunda", ideas.filter((idea) => ["Pertimbangkan", "Tunda"].includes(getQuadrant(idea))).length]
  ];

  const container = $("#reportSummary");
  container.replaceChildren();
  const grid = document.createElement("div");
  grid.className = "report-grid";
  stats.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "report-item";
    const labelElement = document.createElement("span");
    labelElement.textContent = label;
    const valueElement = document.createElement("strong");
    valueElement.textContent = value;
    item.append(labelElement, valueElement);
    grid.append(item);
  });
  container.append(grid);
}

function updateApp() {
  renderTable();
  renderStats();
  renderPriority();
  renderCharts();
  renderReport();
  saveIdeas();
}

function exportCSV() {
  const header = ["No", "Nama Ide", "Feasibility", "Impact", "Total Score", "Quadrant"];
  const rows = ideas.map((idea, index) => [index + 1, idea.name, idea.feasibility, idea.impact, getTotal(idea), getQuadrant(idea)]);
  const escapeCSV = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const csv = [header, ...rows].map((row) => row.map(escapeCSV).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "laporan-validasi-ide.csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("#csvBtn").addEventListener("click", exportCSV);
$("#printBtn").addEventListener("click", () => window.print());
$("#resetBtn").addEventListener("click", () => {
  if (!window.confirm("Kembalikan semua skor ke data awal LKPD 5?")) return;
  ideas = initialIdeas.map((idea) => ({ ...idea }));
  updateApp();
});

updateApp();

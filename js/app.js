// Constants
const DAILY_LIMIT = 200000; // IDR

const CATEGORIES = ["Food", "Transport", "Fun"];

const CHART_COLORS = {
  Food:      "#6C63FF",
  Transport: "#3B82F6",
  Fun:       "#EC4899"
};

const STORAGE_KEYS = {
  TRANSACTIONS: "evb_transactions",
  DARK_MODE:    "evb_dark_mode"
};

// In-memory state
let transactions = [];
let activeFilter = "All";
let chartInstance = null;

// Storage layer
function loadFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : null;
  } catch (e) {
    document.getElementById("storageBanner").removeAttribute("hidden");
    return null;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    document.getElementById("storageBanner").removeAttribute("hidden");
  }
}

// Utility functions
function formatIDR(amount) {
  return "Rp " + amount.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function todayISO() {
  return new Date().toLocaleDateString("sv");
}

function todaySpent() {
  const today = todayISO();
  return transactions
    .filter(t => t.date === today)
    .reduce((sum, t) => sum + t.amount, 0);
}

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString() + Math.random().toString(36).slice(2);
}

// Validation helpers
function showError(fieldId, message) {
  document.getElementById(fieldId + "Error").textContent = message;
}

function clearErrors() {
  showError("itemName", "");
  showError("amount", "");
  showError("category", "");
}

function validateForm(name, amount, category) {
  clearErrors();
  let valid = true;

  if (!name.trim()) {
    showError("itemName", "Item name is required");
    valid = false;
  }

  const numAmount = parseFloat(amount);
  if (amount === "" || isNaN(numAmount) || numAmount <= 0) {
    showError("amount", "Amount must be a positive number");
    valid = false;
  }

  if (!CATEGORIES.includes(category)) {
    showError("category", "Please select a category");
    valid = false;
  }

  return valid;
}

// Event handlers

function handleFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("itemName").value;
  const amountStr = document.getElementById("amount").value;
  const category = document.getElementById("category").value;

  if (!validateForm(name, amountStr, category)) return;

  const transaction = {
    id: generateId(),
    name: name.trim(),
    amount: parseFloat(amountStr),
    category,
    date: todayISO()
  };

  transactions.push(transaction);
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  renderAll();

  // Reset form fields
  document.getElementById("itemName").value = "";
  document.getElementById("amount").value = "";
  document.getElementById("category").value = "";
}

// Render functions

function renderBalance() {
  const sum = transactions.reduce((sum, t) => sum + t.amount, 0);
  document.getElementById("totalBalance").textContent = formatIDR(sum);
}

function renderMeter() {
  const spent = todaySpent();
  const ratio = Math.min(spent / DAILY_LIMIT, 1.0);
  const fill = document.getElementById("limitMeterFill");
  const warning = document.getElementById("limitWarning");

  fill.style.width = (ratio * 100) + "%";

  if (spent >= DAILY_LIMIT) {
    fill.classList.add("over-limit");
    warning.removeAttribute("hidden");
  } else {
    fill.classList.remove("over-limit");
    warning.setAttribute("hidden", "");
  }
}

function filterTransactions(filter) {
  if (filter === "All") return transactions;
  return transactions.filter(t => t.category === filter);
}

function renderList() {
  const filtered = filterTransactions(activeFilter);
  const container = document.getElementById("txListItems");
  container.innerHTML = "";

  if (filtered.length === 0) {
    container.innerHTML = '<p class="tx-empty">No transactions yet.</p>';
    return;
  }

  filtered.forEach(t => {
    const row = document.createElement("div");
    row.className = "tx-item";

    const info = document.createElement("div");
    info.className = "tx-info";
    info.innerHTML = `<span class="tx-name">${t.name}</span><span class="tx-amount">${formatIDR(t.amount)}</span>`;

    const badge = document.createElement("span");
    badge.className = `tx-badge ${t.category}`;
    badge.textContent = t.category;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "tx-delete";
    deleteBtn.dataset.id = t.id;
    deleteBtn.textContent = "✕";

    row.appendChild(info);
    row.appendChild(badge);
    row.appendChild(deleteBtn);
    container.appendChild(row);
  });
}

function handleDeleteClick(e) {
  if (!e.target.classList.contains("tx-delete")) return;
  const id = e.target.dataset.id;
  transactions = transactions.filter(t => t.id !== id);
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  renderAll();
}

function handleFilterChange(e) {
  activeFilter = e.target.value;
  renderList();
}

function renderAll() {
  renderBalance();
  renderMeter();
  renderList();
  renderChart();
}

// Chart data helper
function buildChartData(txArray) {
  if (!txArray || txArray.length === 0) return [0, 0, 0];
  return CATEGORIES.map(cat =>
    txArray
      .filter(t => t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0)
  );
}

// Chart render function
function renderChart() {
  try {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    const chartData = buildChartData(transactions);

    chartInstance = new Chart(document.getElementById("spendingChart"), {
      type: "doughnut",
      data: {
        labels: CATEGORIES,
        datasets: [{
          data: chartData,
          backgroundColor: [CHART_COLORS.Food, CHART_COLORS.Transport, CHART_COLORS.Fun],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "bottom" }
        }
      }
    });
  } catch (e) {
    console.warn("renderChart: failed to render chart", e);
  }
}

// Dark mode functions

function applyDarkMode(enabled) {
  if (enabled) {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
  saveToStorage(STORAGE_KEYS.DARK_MODE, enabled);
}

function toggleDarkMode() {
  const isDark = document.body.classList.contains("dark-mode");
  applyDarkMode(!isDark);
}

function init() {
  // 1. Apply dark mode preference before first render (prevents flash)
  const darkPref = loadFromStorage(STORAGE_KEYS.DARK_MODE);
  applyDarkMode(darkPref === true);

  // 2. Load transactions from localStorage
  const stored = loadFromStorage(STORAGE_KEYS.TRANSACTIONS);
  transactions = Array.isArray(stored) ? stored : [];

  // 3. Render all UI regions
  renderAll();

  // 4. Attach event listeners
  document.getElementById("txForm").addEventListener("submit", handleFormSubmit);
  document.getElementById("txList").addEventListener("click", handleDeleteClick);
  document.getElementById("filterSelect").addEventListener("change", handleFilterChange);
  document.getElementById("darkToggle").addEventListener("click", toggleDarkMode);
}

document.addEventListener("DOMContentLoaded", init);

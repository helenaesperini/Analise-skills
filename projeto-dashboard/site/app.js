const DATA_URL = "dados/vendas.json";
const cityFilter = document.querySelector("#city-filter");
const categoryFilter = document.querySelector("#category-filter");
const clearButton = document.querySelector("#clear-filters");
const salesBody = document.querySelector("#sales-body");
const emptyState = document.querySelector("#empty-state");
let allSales = [];

const formatNumber = value => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(value);
const formatValue = value => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const formatDate = date => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`)).replace(" de ", " ");
const escapeText = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

function populateFilter(select, values) {
  [...new Set(values)].sort((a, b) => a.localeCompare(b, "pt-BR")).forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}

function makeBarChart(target, rows) {
  const totals = new Map();
  rows.forEach(row => totals.set(row[target], (totals.get(row[target]) || 0) + Number(row.valor_venda)));
  const entries = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const container = document.querySelector(target === "categoria" ? "#category-chart" : "#city-chart");
  container.replaceChildren();
  if (!entries.length) {
    container.innerHTML = '<div class="no-chart" role="listitem" aria-label="Sem vendas para exibir">Sem vendas para exibir.</div>';
    return;
  }
  const max = Math.max(...entries.map(([, value]) => value), 0);
  entries.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "bar-row";
    row.setAttribute("role", "listitem");
    row.setAttribute("aria-label", `${label}: ${formatValue(value)}`);
    row.innerHTML = `<span class="bar-label" title="${escapeText(label)}">${escapeText(label)}</span><span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${max ? (value / max) * 100 : 0}%"></span></span><span class="bar-value">${formatValue(value)}</span>`;
    container.append(row);
  });
}

function renderTable(rows) {
  salesBody.replaceChildren();
  const fragment = document.createDocumentFragment();
  rows.forEach(row => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${formatDate(row.data)}</td><td>${escapeText(row.produto)}</td><td><span class="tag">${escapeText(row.categoria)}</span></td><td>${escapeText(row.cidade)}</td><td>${formatNumber(row.quantidade)}</td><td>${escapeText(row.forma_pagamento)}</td><td class="numeric">${formatValue(row.valor_venda)}</td>`;
    fragment.append(tr);
  });
  salesBody.append(fragment);
  emptyState.hidden = rows.length !== 0;
}

function updateDashboard() {
  const city = cityFilter.value;
  const category = categoryFilter.value;
  const filtered = allSales.filter(row => (!city || row.cidade === city) && (!category || row.categoria === category));
  const total = filtered.reduce((sum, row) => sum + Number(row.valor_venda), 0);
  document.querySelector("#total-value").textContent = formatValue(total);
  document.querySelector("#sale-count").textContent = formatNumber(filtered.length);
  document.querySelector("#average-ticket").textContent = formatValue(filtered.length ? total / filtered.length : 0);
  document.querySelector("#result-count").textContent = `${formatNumber(filtered.length)} ${filtered.length === 1 ? "venda" : "vendas"} exibidas`;
  document.querySelector("#table-summary").textContent = `${formatNumber(filtered.length)} registros`;
  makeBarChart("categoria", filtered);
  makeBarChart("cidade", filtered);
  renderTable(filtered);
}

async function start() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Falha ao carregar os dados (${response.status}).`);
    allSales = await response.json();
    populateFilter(cityFilter, allSales.map(row => row.cidade));
    populateFilter(categoryFilter, allSales.map(row => row.categoria));
    cityFilter.addEventListener("change", updateDashboard);
    categoryFilter.addEventListener("change", updateDashboard);
    clearButton.addEventListener("click", () => {
      cityFilter.value = "";
      categoryFilter.value = "";
      updateDashboard();
      cityFilter.focus();
    });
    updateDashboard();
  } catch (error) {
    document.querySelector("#result-count").textContent = "Não foi possível carregar os dados.";
    document.querySelector("#sales-body").innerHTML = `<tr><td colspan="7">${escapeText(error.message)} Abra o site por um servidor HTTP local.</td></tr>`;
  }
}

start();

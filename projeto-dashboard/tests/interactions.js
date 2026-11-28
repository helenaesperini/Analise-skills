// Executa app.js em um DOM mínimo para exercitar filtros e renderização sem navegador instalado.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const project = path.resolve(__dirname, "..");
const records = JSON.parse(fs.readFileSync(path.join(project, "site/dados/vendas.json"), "utf8"));

class Element {
  constructor(tag = "div", fragment = false) {
    this.tag = tag;
    this.fragment = fragment;
    this.children = [];
    this.options = [];
    this.listeners = {};
    this.attributes = {};
    this.value = "";
    this.textContent = "";
    this.html = "";
    this.hidden = false;
    this.focused = false;
  }
  set innerHTML(value) { this.html = String(value); }
  get innerHTML() { return this.html; }
  append(child) {
    if (child.fragment) this.children.push(...child.children);
    else this.children.push(child);
    if (this.tag === "select") this.options.push(child);
  }
  replaceChildren(...children) {
    this.children = [];
    this.html = "";
    children.forEach(child => this.append(child));
  }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  focus() { this.focused = true; }
}

const ids = [
  "#city-filter", "#category-filter", "#clear-filters", "#sales-body", "#empty-state",
  "#total-value", "#sale-count", "#average-ticket", "#result-count", "#table-summary",
  "#category-chart", "#city-chart",
];
const nodes = Object.fromEntries(ids.map(id => [id, new Element(id.includes("filter") ? "select" : "div")]));
nodes["#clear-filters"].tag = "button";
const document = {
  querySelector: selector => {
    assert.ok(nodes[selector], `seletor desconhecido usado pelo painel: ${selector}`);
    return nodes[selector];
  },
  createElement: tag => new Element(tag),
  createDocumentFragment: () => new Element("fragment", true),
};

const context = {
  document,
  Intl,
  Date,
  Map,
  Set,
  Number,
  String,
  fetch: async url => ({ ok: url === "dados/vendas.json", status: 200, json: async () => records }),
};
vm.runInNewContext(fs.readFileSync(path.join(project, "site/app.js"), "utf8"), context, { filename: "app.js" });

const money = n => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
const expected = rows => {
  const total = rows.reduce((sum, row) => sum + Number(row.valor_venda), 0);
  return { total: money(total), count: String(rows.length), average: money(rows.length ? total / rows.length : 0) };
};
const checkKpis = rows => {
  const want = expected(rows);
  assert.equal(nodes["#total-value"].textContent, want.total);
  assert.equal(nodes["#sale-count"].textContent, want.count);
  assert.equal(nodes["#average-ticket"].textContent, want.average);
  for (const node of [nodes["#total-value"], nodes["#sale-count"], nodes["#average-ticket"]]) {
    assert.ok(!/NaN|Infinity/.test(node.textContent));
  }
  assert.equal(nodes["#sales-body"].children.length, rows.length);
  assert.equal(nodes["#table-summary"].textContent, `${rows.length} registros`);
  rows.forEach(row => {
    const fields = [row.produto, row.categoria, row.cidade, row.forma_pagamento, money(Number(row.valor_venda))];
    const rendered = nodes["#sales-body"].children.find(element => fields.every(field => element.innerHTML.includes(field)));
    assert.ok(rendered, `a tabela deve apresentar a transação de ${row.produto} em ${row.cidade}`);
  });
  for (const [field, selector] of [["categoria", "#category-chart"], ["cidade", "#city-chart"]]) {
    const sums = new Map();
    rows.forEach(row => sums.set(field in row ? row[field] : "", (sums.get(row[field]) || 0) + Number(row.valor_venda)));
    const chart = nodes[selector];
    if (!sums.size) {
      assert.match(chart.innerHTML, /Sem vendas/);
      assert.match(chart.innerHTML, /role="listitem"/);
    } else {
      assert.equal(chart.children.length, sums.size);
      assert.ok(chart.children.every(element => element.attributes.role === "listitem"),
        `${selector} deve expor os itens do gráfico como listitem`);
      for (const [label, total] of sums) {
        assert.ok(chart.children.some(element => element.innerHTML.includes(label) && element.innerHTML.includes(money(total))),
          `${selector} deve apresentar ${label}: ${money(total)}`);
      }
    }
  }
};
const filtered = (city = "", category = "") => records.filter(row =>
  (!city || row.cidade === city) && (!category || row.categoria === category));

(async () => {
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(nodes["#city-filter"].options.map(option => option.value).sort(),
    [...new Set(records.map(row => row.cidade))].sort());
  assert.deepEqual(nodes["#category-filter"].options.map(option => option.value).sort(),
    [...new Set(records.map(row => row.categoria))].sort());
  checkKpis(records);
  assert.equal(nodes["#category-chart"].children.length, new Set(records.map(row => row.categoria)).size);
  assert.equal(nodes["#city-chart"].children.length, new Set(records.map(row => row.cidade)).size);

  const city = nodes["#city-filter"].options[0].value;
  nodes["#city-filter"].value = city;
  await nodes["#city-filter"].listeners.change();
  const byCity = filtered(city);
  checkKpis(byCity);
  assert.ok(nodes["#sales-body"].children.every(row => row.innerHTML.includes(city)));
  assert.equal(nodes["#category-chart"].children.length, new Set(byCity.map(row => row.categoria)).size);
  assert.equal(nodes["#city-chart"].children.length, 1);

  const category = nodes["#category-filter"].options.at(-1).value;
  nodes["#city-filter"].value = "";
  nodes["#category-filter"].value = category;
  await nodes["#category-filter"].listeners.change();
  const byCategory = filtered("", category);
  checkKpis(byCategory);
  assert.ok(nodes["#sales-body"].children.every(row => row.innerHTML.includes(category)));
  assert.equal(nodes["#category-chart"].children.length, 1);
  assert.equal(nodes["#city-chart"].children.length, new Set(byCategory.map(row => row.cidade)).size);

  // O CSV cobre todos os 9 pares cidade/categoria; simula um valor de filtro
  // sem correspondência para exercitar a proteção do estado vazio.
  const missingCity = "__cidade_sem_resultados__";
  nodes["#city-filter"].value = missingCity;
  nodes["#category-filter"].value = category;
  await nodes["#city-filter"].listeners.change();
  const noRows = filtered(missingCity, category);
  checkKpis(noRows);
  assert.equal(nodes["#empty-state"].hidden, false);
  assert.match(nodes["#category-chart"].innerHTML, /Sem vendas/);
  assert.match(nodes["#city-chart"].innerHTML, /Sem vendas/);
  assert.ok(!/NaN|Infinity/.test(JSON.stringify(nodes["#total-value"].textContent)));

  await nodes["#clear-filters"].listeners.click();
  assert.equal(nodes["#city-filter"].value, "");
  assert.equal(nodes["#category-filter"].value, "");
  assert.equal(nodes["#city-filter"].focused, true);
  assert.equal(nodes["#empty-state"].hidden, true);
  checkKpis(records);
  console.log("Interações simuladas: filtros isolados, combinados, sem resultados e limpar PASSARAM.");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

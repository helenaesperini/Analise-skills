// Browser integration check using Edge/Chrome DevTools Protocol and Node 22+ WebSocket.
// Start the static server and browser with a remote debugging port before running this file.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const debugBase = process.argv[2] || "http://127.0.0.1:9224";
const origin = process.argv[3] || "http://127.0.0.1:8765";
const evidenceDir = path.join(__dirname, "..", "relatorios", "rodada-02", "evidencias");
fs.mkdirSync(evidenceDir, { recursive: true });

async function main() {
  const targets = await (await fetch(`${debugBase}/json`)).json();
  const target = targets.find(item => item.type === "page" && item.url.startsWith(`${origin}/`));
  assert.ok(target, `Edge não tem página aberta em ${origin}`);

  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  let nextId = 0;
  const waiting = new Map();
  const requests = new Map();
  const localResponses = [];
  const localFailures = [];
  const jsExceptions = [];
  const consoleErrors = [];
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (message.id && waiting.has(message.id)) {
      const entry = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) entry.reject(new Error(`${entry.method}: ${message.error.message}`));
      else entry.resolve(message.result);
      return;
    }
    if (message.method === "Network.requestWillBeSent") {
      requests.set(message.params.requestId, message.params.request.url);
    } else if (message.method === "Network.responseReceived") {
      const url = message.params.response.url;
      if (url.startsWith(origin)) localResponses.push({ url, status: message.params.response.status });
    } else if (message.method === "Network.loadingFailed") {
      const url = requests.get(message.params.requestId) || "";
      if (url.startsWith(origin)) localFailures.push({ url, error: message.params.errorText });
    } else if (message.method === "Runtime.exceptionThrown") {
      jsExceptions.push(message.params.exceptionDetails.text);
    } else if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      consoleErrors.push(message.params.args.map(arg => arg.value || arg.description || "").join(" "));
    }
  });

  function send(method, params = {}) {
    const id = ++nextId;
    socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => waiting.set(id, { resolve, reject, method }));
  }
  async function evaluate(expression) {
    const response = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  }
  async function key(type, key, code, keyCode, modifiers = 0) {
    await send("Input.dispatchKeyEvent", {
      type,
      key,
      code,
      windowsVirtualKeyCode: keyCode,
      nativeVirtualKeyCode: keyCode,
      modifiers,
    });
  }
  async function press(keyName, code, keyCode, shift = false) {
    if (shift) {
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Shift", code: "ShiftLeft", windowsVirtualKeyCode: 16, nativeVirtualKeyCode: 16 });
    }
    await key("keyDown", keyName, code, keyCode, shift ? 8 : 0);
    await key("keyUp", keyName, code, keyCode, shift ? 8 : 0);
    if (shift) {
      await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Shift", code: "ShiftLeft", windowsVirtualKeyCode: 16, nativeVirtualKeyCode: 16 });
    }
    await new Promise(resolve => setTimeout(resolve, 120));
  }
  async function viewport(width, height, name) {
    await send("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: 1, mobile: false,
    });
    await new Promise(resolve => setTimeout(resolve, 300));
    const metrics = await evaluate(`(() => ({
      viewport: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      documentHeight: document.documentElement.scrollHeight,
      bodyWidth: document.body.scrollWidth,
      tableClient: document.querySelector('.table-wrap').clientWidth,
      tableScroll: document.querySelector('.table-wrap').scrollWidth,
      filters: [...document.querySelectorAll('.filter-field select')].map(e => ({id:e.id,width:e.getBoundingClientRect().width})),
      kpis: [...document.querySelectorAll('.kpi-card')].map(e => {const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}}),
      charts: [...document.querySelectorAll('.chart-card')].map(e => {const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width}}),
      barFills: [...document.querySelectorAll('.bar-fill')].map(e => ({width:e.getBoundingClientRect().width,display:getComputedStyle(e).display,style:e.getAttribute('style')})),
      barRatios: [...document.querySelectorAll('.chart')].map(chart => [...chart.querySelectorAll('.bar-row')].map(row => row.querySelector('.bar-fill').getBoundingClientRect().width / row.querySelector('.bar-track').getBoundingClientRect().width)),
      title: document.title
    }))()`);
    assert.ok(metrics.documentWidth <= metrics.viewport, `${name}: overflow horizontal no documento (${metrics.documentWidth} > ${metrics.viewport})`);
    assert.ok(metrics.filters.every(field => field.width > 0), `${name}: filtro sem largura utilizável`);
    assert.equal(metrics.kpis.length, 3);
    assert.equal(metrics.charts.length, 2);
    assert.ok(metrics.barFills.length > 0, `${name}: barras sem preenchimentos`);
    assert.ok(metrics.barFills.every(fill => fill.width > 0), `${name}: preenchimentos sem largura visual: ${JSON.stringify(metrics.barFills)}`);
    assert.ok(metrics.barRatios.every(group => group.length === 3 && Math.max(...group) > 0.99 && new Set(group).size === 3), `${name}: comprimentos não representam os totais: ${JSON.stringify(metrics.barRatios)}`);
    const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    fs.writeFileSync(path.join(evidenceDir, `${name}.png`), Buffer.from(screenshot.data, "base64"));
    return metrics;
  }

  try {
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Accessibility.enable");
    await send("Page.navigate", { url: `${origin}/` });
    await new Promise(resolve => setTimeout(resolve, 1300));

    const initial = await evaluate(`(() => ({
      total: document.querySelector('#total-value').textContent,
      count: document.querySelector('#sale-count').textContent,
      average: document.querySelector('#average-ticket').textContent,
      result: document.querySelector('#result-count').textContent,
      cityOptions: document.querySelector('#city-filter').options.length,
      categoryOptions: document.querySelector('#category-filter').options.length,
      rowCount: document.querySelectorAll('#sales-body tr').length,
      chartLists: [...document.querySelectorAll('.chart')].map(e => ({role:e.getAttribute('role'),name:e.getAttribute('aria-labelledby'),items:e.querySelectorAll('[role=listitem]').length})),
      emptyHidden: document.querySelector('#empty-state').hidden
    }))()`);
    assert.equal(initial.count, "180");
    assert.equal(initial.cityOptions, 4);
    assert.equal(initial.categoryOptions, 4);
    assert.equal(initial.rowCount, 180);
    assert.equal(initial.emptyHidden, true);
    assert.deepEqual(initial.chartLists.map(chart => chart.role), ["list", "list"]);
    assert.deepEqual(initial.chartLists.map(chart => chart.items), [3, 3]);

    const axTree = await send("Accessibility.getFullAXTree");
    const axRoles = axTree.nodes.map(node => node.role?.value);
    const axNames = axTree.nodes.filter(node => node.role?.value === "listitem").map(node => node.name?.value || "");
    const unnamedAxItems = axNames.filter(name => !/Campinas|Santos|Sorocaba|Livros|Papelaria|Acessórios/.test(name));
    assert.ok(axRoles.includes("list"), "árvore de acessibilidade deve expor gráficos como listas");
    assert.ok(axRoles.includes("listitem"), "árvore de acessibilidade deve expor barras como itens de lista");

    const desktop = await viewport(1440, 1000, "desktop");
    const mobile = await viewport(375, 812, "mobile");
    assert.ok(mobile.tableScroll >= mobile.tableClient, "a tabela precisa continuar rolável em viewport estreita");
    await evaluate(`document.querySelector('.charts-grid').scrollIntoView({block:'start'})`);
    await new Promise(resolve => setTimeout(resolve, 350));
    const mobileChartsShot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    fs.writeFileSync(path.join(evidenceDir, "mobile-charts.png"), Buffer.from(mobileChartsShot.data, "base64"));

    // Interação real por teclado nos selects: escolher cidade, categoria e limpar com Enter.
    await evaluate(`document.querySelector('#city-filter').focus()`);
    await press("ArrowDown", "ArrowDown", 40);
    await press("Enter", "Enter", 13);
    const cityState = await evaluate(`(() => ({id:document.activeElement.id,value:document.querySelector('#city-filter').value,count:document.querySelector('#sale-count').textContent}))()`);
    assert.equal(cityState.id, "city-filter");
    assert.ok(cityState.value);
    assert.ok(Number(cityState.count) > 0 && Number(cityState.count) < 180);

    await evaluate(`document.querySelector('#category-filter').focus()`);
    await press("ArrowDown", "ArrowDown", 40);
    await press("Enter", "Enter", 13);
    const combined = await evaluate(`(async() => {
      const city=document.querySelector('#city-filter').value, category=document.querySelector('#category-filter').value;
      const rows=await (await fetch('dados/vendas.json')).json();
      const selected=rows.filter(row=>row.cidade===city && row.categoria===category);
      const total=selected.reduce((s,row)=>s+Number(row.valor_venda),0);
      return {city,category,count:selected.length,screenCount:document.querySelector('#sale-count').textContent,
        screenTotal:document.querySelector('#total-value').textContent,tableRows:document.querySelectorAll('#sales-body tr').length,
        charts:[...document.querySelectorAll('.chart')].map(e=>e.querySelectorAll('[role=listitem]').length),totalFmt:new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(total)};
    })()`);
    assert.ok(combined.city && combined.category);
    assert.ok(combined.count > 0);
    assert.equal(combined.screenCount, String(combined.count));
    assert.equal(combined.screenTotal, combined.totalFmt);
    assert.equal(combined.tableRows, combined.count);
    assert.ok(combined.charts.every(count => count > 0));

    await press("Tab", "Tab", 9, true);
    await press("Tab", "Tab", 9, true);
    const clearFocus = await evaluate(`document.activeElement.id`);
    assert.equal(clearFocus, "clear-filters", `Shift+Tab deve levar ao botão limpar, foco atual: ${clearFocus}`);
    await evaluate(`window.__clearClicks=0; document.querySelector('#clear-filters').addEventListener('click',()=>window.__clearClicks++)`);
    await press("Enter", "Enter", 13);
    let clearActivation = await evaluate(`({clicks:window.__clearClicks,city:document.querySelector('#city-filter').value,category:document.querySelector('#category-filter').value,focus:document.activeElement.id})`);
    if (clearActivation.clicks === 0) {
      await evaluate(`document.querySelector('#clear-filters').focus()`);
      await press(" ", "Space", 32);
      clearActivation = await evaluate(`({clicks:window.__clearClicks,city:document.querySelector('#city-filter').value,category:document.querySelector('#category-filter').value,focus:document.activeElement.id})`);
    }
    const cleared = await evaluate(`({city:document.querySelector('#city-filter').value,category:document.querySelector('#category-filter').value,focus:document.activeElement.id,count:document.querySelector('#sale-count').textContent})`);
    assert.ok(clearActivation.clicks > 0, "botão Limpar deve ser ativável pelo teclado");
    assert.equal(cleared.city, "");
    assert.equal(cleared.category, "");
    assert.equal(cleared.focus, "city-filter");
    assert.equal(cleared.count, "180");

    // Testa o estado sem resultados com um valor sintético: todos os pares reais têm registros.
    await evaluate(`(() => { const select=document.querySelector('#city-filter'); const option=document.createElement('option'); option.value='__sem_resultado__'; option.textContent='Sem correspondência (teste)'; select.append(option); select.value=option.value; select.dispatchEvent(new Event('change',{bubbles:true})); })()`);
    const empty = await evaluate(`({count:document.querySelector('#sale-count').textContent,total:document.querySelector('#total-value').textContent,ticket:document.querySelector('#average-ticket').textContent,shown:!document.querySelector('#empty-state').hidden,lists:[...document.querySelectorAll('.chart')].map(e=>e.textContent.trim()),result:document.querySelector('#result-count').textContent})`);
    assert.equal(empty.count, "0");
    assert.equal(empty.total, "0,00");
    assert.equal(empty.ticket, "0,00");
    assert.equal(empty.shown, true);
    assert.ok(empty.lists.every(text => text.includes("Sem vendas")));
    assert.ok(!/NaN|Infinity/.test(JSON.stringify(empty)));

    await new Promise(resolve => setTimeout(resolve, 250));
    assert.deepEqual(jsExceptions, []);
    assert.deepEqual(localFailures, []);
    assert.ok(localResponses.some(row => row.url.endsWith("/app.js") && row.status === 200));
    assert.ok(localResponses.some(row => row.url.endsWith("/styles.css") && row.status === 200));
    assert.ok(localResponses.some(row => row.url.endsWith("/dados/vendas.json") && row.status === 200));

    console.log(JSON.stringify({
      browser: "Microsoft Edge headless",
      initial,
      axListItems: axNames,
      unnamedAxItems,
      desktop: { viewport: desktop.viewport, documentWidth: desktop.documentWidth, documentHeight: desktop.documentHeight, barRatios: desktop.barRatios },
      mobile: { viewport: mobile.viewport, documentWidth: mobile.documentWidth, documentHeight: mobile.documentHeight, tableClient: mobile.tableClient, tableScroll: mobile.tableScroll, barRatios: mobile.barRatios },
      cityKeyboard: cityState,
      combinedKeyboard: combined,
      clearActivation,
      clearKeyboard: cleared,
      empty,
      localResponses,
      localFailures,
      jsExceptions,
      consoleErrors,
      screenshots: ["desktop.png", "mobile.png", "mobile-charts.png"],
    }, null, 2));
    assert.equal(unnamedAxItems.length, 0, `itens acessíveis sem nome: ${JSON.stringify(axTree.nodes.filter(node => node.role?.value === "listitem"))}`);
  } finally {
    socket.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

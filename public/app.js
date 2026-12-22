const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
let rows = [];
const NS = "http://www.w3.org/2000/svg";
function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    el.setAttribute(key, String(value));
  if (text !== "") el.textContent = text;
  return el;
}
function renderTable(key) {
  tableBody.replaceChildren();
  for (const item of rows) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.month;
    const value = document.createElement("td");
    value.textContent = item[key];
    tr.append(name, value);
    tableBody.append(tr);
  }
}
function drawChart(key) {
  chart.replaceChildren();
  const values = rows.map(item => Number(item[key]) || 0);
  const highest = Math.max(0, ...values);
  const left = 40, top = 35, bottom = 310, plotWidth = 720;
  const step = plotWidth / (rows.length || 1), barWidth = step * 0.65;
  const scale = highest ? (bottom - top) / highest : 0;
  // TODO 3: в цикле создайте <rect> и <text> для каждого месяца через svgElement.
  // TODO 4: добавьте элементы в chart, не забыв подписи значений и ось X.
}
function updateDashboard() {
  const key = metric.value;
  // TODO 5: вызовите drawChart(key) и renderTable(key).
  // TODO 6: вычислите сумму и максимум, обновите sum, max, metricHeader.
}
async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";
    // TODO 7: вызовите updateDashboard.
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}
// TODO 8: подпишитесь на изменение metric и на кнопку reload.
loadMetrics();

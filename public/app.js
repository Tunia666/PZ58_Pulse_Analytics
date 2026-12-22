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
  chart.append(svgElement("line", { x1: left, y1: bottom, x2: left + plotWidth, y2: bottom, stroke: "#94a3b8" }));
  rows.forEach((item, index) => {
    const height = values[index] * scale;
    const x = left + index * step + (step - barWidth) / 2;
    const y = bottom - height;
    chart.append(svgElement("rect", { x, y, width: barWidth, height, rx: 4, fill: "#315ad4" }));
    chart.append(svgElement("text", { x: x + barWidth / 2, y: Math.max(18, y - 8), "text-anchor": "middle", fill: "#16243a", "font-size": 14 }, String(values[index])));
    chart.append(svgElement("text", { x: x + barWidth / 2, y: bottom + 24, "text-anchor": "middle", fill: "#475569", "font-size": 14 }, item.month));
  });
  const average = values.reduce((total, value) => total + value, 0) / (values.length || 1);
  const averageY = bottom - average * scale;
  chart.append(svgElement("line", { x1: left, y1: averageY, x2: left + plotWidth, y2: averageY, stroke: "#e36b2c", "stroke-width": 2, "stroke-dasharray": "6 4" }));
  chart.append(svgElement("text", { x: left + plotWidth, y: Math.max(16, averageY - 6), "text-anchor": "end", fill: "#a33c0c" }, "Среднее: " + average.toFixed(1)));
}
function updateDashboard() {
  const key = metric.value;
  drawChart(key);
  renderTable(key);
  const values = rows.map(item => Number(item[key]) || 0);
  sum.textContent = values.reduce((total, value) => total + value, 0);
  max.textContent = Math.max(0, ...values);
  metricHeader.textContent = metric.selectedOptions[0].textContent;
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
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}
metric.addEventListener("change", updateDashboard);
document.querySelector("#reload").addEventListener("click", loadMetrics);
loadMetrics();

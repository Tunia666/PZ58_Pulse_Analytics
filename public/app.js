const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
const reload = document.querySelector("#reload");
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
  const width = 800;
  const height = 360;
  const top = 40;
  const bottom = 50;
  const left = 50;
  const plotHeight = height - top - bottom;
  const maxValue = Math.max(1, ...rows.map((row) => Number(row[key]) || 0));
  const step = (width - left - 30) / Math.max(1, rows.length);
  const barWidth = Math.min(70, step * 0.6);
  chart.append(
    svgElement("line", {
      x1: left,
      y1: top,
      x2: width - 20,
      y2: top,
      stroke: "#c8d4e3",
    }),
    svgElement("line", {
      x1: left,
      y1: height - bottom,
      x2: width - 20,
      y2: height - bottom,
      stroke: "#64748b",
    }),
  );
  rows.forEach((row, index) => {
    const value = Number(row[key]) || 0;
    const barHeight = (value / maxValue) * plotHeight;
    const x = left + index * step + (step - barWidth) / 2;
    const y = height - bottom - barHeight;
    chart.append(
      svgElement("rect", {
        x,
        y,
        width: barWidth,
        height: barHeight,
        rx: 5,
        fill: "#3b82f6",
      }),
      svgElement(
        "text",
        {
          x: x + barWidth / 2,
          y: y - 8,
          "text-anchor": "middle",
          fill: "#1e293b",
          "font-size": 13,
        },
        String(value),
      ),
      svgElement(
        "text",
        {
          x: x + barWidth / 2,
          y: height - bottom + 24,
          "text-anchor": "middle",
          fill: "#475569",
          "font-size": 13,
        },
        row.month,
      ),
    );
  });
}
function updateDashboard() {
  const key = metric.value;
  drawChart(key);
  renderTable(key);
  const values = rows.map((row) => Number(row[key]) || 0);
  sum.textContent = String(values.reduce((a, b) => a + b, 0));
  max.textContent = String(Math.max(0, ...values));
  metricHeader.textContent =
    key === "visits" ? "Посещения" : "Заявки";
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
reload.addEventListener("click", loadMetrics);
loadMetrics();

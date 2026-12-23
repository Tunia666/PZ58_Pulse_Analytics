const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
const reload = document.querySelector("#reload");
let rows = [];
const NS = "http://w3.org";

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
  if (!rows.length) return;

  const viewBox = chart.getAttribute("viewBox");
  const parts = viewBox ? viewBox.trim().split(/\s+/).map(Number) : [];
  const width = parts[2] || 600;
  const height = parts[3] || 260;

  const padLeft = 24;
  const padRight = 24;
  const padTop = 28;
  const padBottom = 32;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const baselineY = height - padBottom;

  const maxValue = Math.max(...rows.map((item) => Number(item[key]) || 0), 1);
  const step = plotWidth / rows.length;
  const barWidth = Math.max(12, step * 0.6);

  const axis = svgElement("line", {
    x1: padLeft,
    y1: baselineY,
    x2: width - padRight,
    y2: baselineY,
    stroke: "#cbd5e1",
    "stroke-width": 1.5,
  });
  chart.append(axis);

  rows.forEach((item, index) => {
    const val = Number(item[key]) || 0;
    const barHeight = (val / maxValue) * plotHeight;
    const x = padLeft + index * step + (step - barWidth) / 2;
    const y = baselineY - barHeight;
    const centerX = x + barWidth / 2;

    const rect = svgElement("rect", {
      x: x.toFixed(1),
      y: y.toFixed(1),
      width: barWidth.toFixed(1),
      height: barHeight.toFixed(1),
      rx: 4,
      fill: "#4f46e5",
    });

    const valText = svgElement(
      "text",
      {
        x: centerX.toFixed(1),
        y: Math.max(14, y - 6).toFixed(1),
        "text-anchor": "middle",
        "font-size": "11",
        fill: "#334155",
      },
      String(val)
    );

    const monthText = svgElement(
      "text",
      {
        x: centerX.toFixed(1),
        y: (baselineY + 18).toFixed(1),
        "text-anchor": "middle",
        "font-size": "11",
        fill: "#64748b",
      },
      item.month
    );

    chart.append(rect, valText, monthText);
  });
}

function updateDashboard() {
  const key = metric.value;
  drawChart(key);
  renderTable(key);

  const values = rows.map((item) => Number(item[key]) || 0);
  const totalSum = values.reduce((acc, v) => acc + v, 0);
  const maxVal = values.length ? Math.max(...values) : 0;

  sum.textContent = totalSum;
  max.textContent = maxVal;
  const selectedOption = metric.options[metric.selectedIndex];
  if (metricHeader && selectedOption) {
    metricHeader.textContent = selectedOption.textContent;
  }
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
if (reload) {
  reload.addEventListener("click", loadMetrics);
}

loadMetrics();

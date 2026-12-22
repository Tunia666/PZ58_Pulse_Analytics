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
  for (const [key, value] of Object.entries(attributes)) {
    el.setAttribute(key, String(value));
  }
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
  if (rows.length === 0) return;

  const viewBox = (chart.getAttribute("viewBox") || "0 0 640 260").split(" ").map(Number);
  const width = viewBox[2] || 640;
  const height = viewBox[3] || 260;
  const padLeft = 24;
  const padRight = 24;
  const padTop = 32;
  const padBottom = 32;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const baselineY = height - padBottom;
  const values = rows.map((item) => Number(item[key]) || 0);
  const maxValue = Math.max(...values, 1);
  const step = plotWidth / rows.length;
  const barWidth = Math.max(12, step * 0.6);
  const scale = plotHeight / maxValue;
  const axisX = svgElement("line", {
    x1: padLeft,
    y1: baselineY,
    x2: width - padRight,
    y2: baselineY,
    stroke: "#cbd5e1",
    "stroke-width": 2,
  });
  chart.append(axisX);
  rows.forEach((item, index) => {
    const val = Number(item[key]) || 0;
    const barHeight = val * scale;
    const x = padLeft + index * step + (step - barWidth) / 2;
    const y = baselineY - barHeight;
    const centerX = x + barWidth / 2;

    const rect = svgElement("rect", {
      x,
      y,
      width: barWidth,
      height: barHeight,
      rx: 4,
      fill: "#4f46e5",
    });

    const valueLabel = svgElement(
      "text",
      {
        x: centerX,
        y: y - 6,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#1e293b",
      },
      String(val)
    );

    const monthLabel = svgElement(
      "text",
      {
        x: centerX,
        y: baselineY + 18,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#64748b",
      },
      item.month
    );

    chart.append(rect, valueLabel, monthLabel);
  });
}

function updateDashboard() {
  const key = metric.value;


  drawChart(key);
  renderTable(key);

  const values = rows.map((item) => Number(item[key]) || 0);
  const totalSum = values.reduce((acc, val) => acc + val, 0);
  const maxVal = values.length > 0 ? Math.max(...values) : 0;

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

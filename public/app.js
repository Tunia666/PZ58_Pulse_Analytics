const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
const reloadBtn = document.querySelector("#reload");

let rows = [];
const NS = "http://www.w3.org/2000/svg";

const METRIC_LABELS = {
  visits: "Посещения",
  applications: "Заявки"
};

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
  const viewBox = chart.viewBox.baseVal;
  const width = viewBox && viewBox.width ? viewBox.width : 720;
  const height = viewBox && viewBox.height ? viewBox.height : 280;
  const values = rows.map(item => Number(item[key]) || 0);
  const maxValue = Math.max(...values, 1); 
  const padLeft = 36;
  const padRight = 24;
  const padTop = 32;
  const padBottom = 38;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const bottomY = height - padBottom;

  const slotWidth = plotWidth / rows.length;
  const barWidth = Math.min(48, slotWidth * 0.62);
  chart.setAttribute("aria-label", `${METRIC_LABELS[key] || key} по месяцам`);
  const axisX = svgElement("line", {
    x1: padLeft,
    y1: bottomY,
    x2: width - padRight,
    y2: bottomY,
    stroke: "#cbd5e1",
    "stroke-width": 1.5
  });
  chart.append(axisX);

  rows.forEach((item, index) => {
    const val = Number(item[key]) || 0;
    const barHeight = (val / maxValue) * plotHeight;
    const x = padLeft + index * slotWidth + (slotWidth - barWidth) / 2;
    const y = bottomY - barHeight;
    const centerX = x + barWidth / 2;

    const rect = svgElement("rect", {
      x: x.toFixed(1),
      y: y.toFixed(1),
      width: barWidth.toFixed(1),
      height: barHeight.toFixed(1),
      rx: 6,
      fill: key === "visits" ? "#2563eb" : "#0d9488",
      class: "bar"
    });

    const valueLabel = svgElement("text", {
      x: centerX.toFixed(1),
      y: (y - 6).toFixed(1),
      "text-anchor": "middle",
      "font-size": "12",
      fill: "#1e293b",
      class: "bar-value"
    }, String(val));

    const monthLabel = svgElement("text", {
      x: centerX.toFixed(1),
      y: (bottomY + 20).toFixed(1),
      "text-anchor": "middle",
      "font-size": "12",
      fill: "#475569",
      class: "bar-label"
    }, item.month);

    chart.append(rect, valueLabel, monthLabel);
  });

  const totalValue = values.reduce((acc, n) => acc + n, 0);
  const avgValue = totalValue / values.length;
  const avgY = bottomY - (avgValue / maxValue) * plotHeight;

  const avgLine = svgElement("line", {
    x1: padLeft,
    y1: avgY.toFixed(1),
    x2: width - padRight,
    y2: avgY.toFixed(1),
    stroke: "#e11d48",
    "stroke-width": 1.5,
    "stroke-dasharray": "6 4"
  });

  const avgText = svgElement("text", {
    x: width - padRight,
    y: (avgY - 6).toFixed(1),
    "text-anchor": "end",
    "font-size": "12",
    "font-weight": "600",
    fill: "#e11d48"
  }, `Среднее: ${Math.round(avgValue)}`);

  chart.append(avgLine, avgText);
}

function updateDashboard() {
  const key = metric.value;
  drawChart(key);
  renderTable(key);

  const values = rows.map(item => Number(item[key]) || 0);
  const totalValue = values.reduce((acc, n) => acc + n, 0);
  const maxValue = values.length ? Math.max(...values) : 0;

  sum.textContent = totalValue.toLocaleString("ru-RU");
  max.textContent = maxValue.toLocaleString("ru-RU");
  metricHeader.textContent = METRIC_LABELS[key] || key;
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
if (reloadBtn) {
  reloadBtn.addEventListener("click", loadMetrics);
}

loadMetrics();

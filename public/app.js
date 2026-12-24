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
  if (!rows.length) return;

  const values = rows.map((item) => Number(item[key]) || 0);
  const maxVal = Math.max(...values, 1);

  const vb = chart.viewBox.baseVal;
  const svgWidth = vb && vb.width ? vb.width : 720;
  const svgHeight = vb && vb.height ? vb.height : 300;

  const padLeft = 24;
  const padRight = 24;
  const padTop = 32;
  const padBottom = 36;

  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const baselineY = padTop + plotHeight;

  const slotWidth = plotWidth / rows.length;
  const barWidth = Math.max(12, slotWidth * 0.62);
  const scaleY = plotHeight / maxVal;

  // Ось X (базовая линия)
  const axisX = svgElement("line", {
    x1: padLeft,
    y1: baselineY,
    x2: svgWidth - padRight,
    y2: baselineY,
    stroke: "#94a3b8",
    "stroke-width": 2,
  });
  chart.append(axisX);

  rows.forEach((item, index) => {
    const val = Number(item[key]) || 0;
    const barHeight = val * scaleY;
    const x = padLeft + index * slotWidth + (slotWidth - barWidth) / 2;
    const y = baselineY - barHeight;
    const centerX = x + barWidth / 2;

    const rect = svgElement("rect", {
      x: x.toFixed(1),
      y: y.toFixed(1),
      width: barWidth.toFixed(1),
      height: barHeight.toFixed(1),
      rx: 6,
      fill: "#5065eb",
    });

    const valueLabel = svgElement(
      "text",
      {
        x: centerX.toFixed(1),
        y: (y - 6).toFixed(1),
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 700,
        fill: "#14213b",
      },
      String(val)
    );

    const monthLabel = svgElement(
      "text",
      {
        x: centerX.toFixed(1),
        y: (baselineY + 20).toFixed(1),
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#697894",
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
  const totalSum = values.reduce((acc, num) => acc + num, 0);
  const maxVal = values.length ? Math.max(...values) : 0;

  sum.textContent = totalSum;
  max.textContent = maxVal;
  metricHeader.textContent =
    metric.options[metric.selectedIndex]?.textContent || key;
}

async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  if (reload) reload.disabled = true;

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
  } finally {
    if (reload) reload.disabled = false;
  }
}

metric.addEventListener("change", updateDashboard);
if (reload) {
  reload.addEventListener("click", loadMetrics);
}

loadMetrics();
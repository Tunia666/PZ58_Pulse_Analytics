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

  const values = rows.map((item) => Number(item[key]) || 0);
  const maxValue = Math.max(...values);

  const viewBox = chart.viewBox?.baseVal;
  const width = viewBox && viewBox.width > 0 ? viewBox.width : 640;
  const height = viewBox && viewBox.height > 0 ? viewBox.height : 280;

  const padLeft = 24;
  const padRight = 24;
  const padTop = 32;
  const padBottom = 36;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const baselineY = padTop + plotHeight;

  const step = plotWidth / rows.length;
  const barWidth = Math.max(8, step * 0.6);
  const scaleY = maxValue > 0 ? plotHeight / maxValue : 0;

  chart.append(
    svgElement("line", {
      x1: padLeft,
      y1: baselineY,
      x2: width - padRight,
      y2: baselineY,
      stroke: "#64748b",
      "stroke-width": 1.5,
    })
  );

  rows.forEach((item, index) => {
    const value = values[index];
    const barHeight = value * scaleY;
    const x = padLeft + index * step + (step - barWidth) / 2;
    const y = baselineY - barHeight;
    const centerX = x + barWidth / 2;

    const rect = svgElement("rect", {
      x,
      y,
      width: barWidth,
      height: barHeight,
      rx: 4,
      fill: "#2563eb",
    });

    const valueLabel = svgElement(
      "text",
      {
        x: centerX,
        y: Math.max(14, y - 6),
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#111827",
      },
      String(value)
    );

    const monthLabel = svgElement(
      "text",
      {
        x: centerX,
        y: baselineY + 20,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#374151",
      },
      item.month
    );

    chart.append(rect, valueLabel, monthLabel);
  });

  const average =
    values.reduce((acc, current) => acc + current, 0) / values.length;
  const averageY = baselineY - average * scaleY;
  const formattedAverage = Number.isInteger(average)
    ? String(average)
    : average.toFixed(1);

  chart.append(
    svgElement("line", {
      x1: padLeft,
      y1: averageY,
      x2: width - padRight,
      y2: averageY,
      stroke: "#dc2626",
      "stroke-width": 1.5,
      "stroke-dasharray": "6 4",
    }),
    svgElement(
      "text",
      {
        x: width - padRight,
        y: Math.max(14, averageY - 6),
        "text-anchor": "end",
        "font-size": 12,
        "font-weight": 700,
        fill: "#dc2626",
      },
      `Среднее: ${formattedAverage}`
    )
  );
}

function updateDashboard() {
  const key = metric.value;

  drawChart(key);
  renderTable(key);

  const values = rows.map((item) => Number(item[key]) || 0);
  const total = values.reduce((acc, current) => acc + current, 0);
  const peak = values.length > 0 ? Math.max(...values) : 0;

  sum.textContent = String(total);
  max.textContent = String(peak);

  const selectedOption = metric.options[metric.selectedIndex];
  if (metricHeader && selectedOption) {
    metricHeader.textContent = selectedOption.textContent;
  }
}

async function loadMetrics() {
  status.textContent = "Получаем показатели...";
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

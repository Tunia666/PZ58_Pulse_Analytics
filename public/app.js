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
  const maxValue = Math.max(...values);
  const safeMax = maxValue > 0 ? maxValue : 1;

  const vb = chart.viewBox.baseVal;
  const svgWidth = vb && vb.width ? vb.width : 640;
  const svgHeight = vb && vb.height ? vb.height : 260;

  const padLeft = 32;
  const padRight = 32;
  const padTop = 30;
  const padBottom = 36;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const baseY = svgHeight - padBottom;

  const step = plotWidth / rows.length;
  const barWidth = Math.min(48, step * 0.65);

  const axis = svgElement("line", {
    x1: padLeft,
    y1: baseY,
    x2: svgWidth - padRight,
    y2: baseY,
    stroke: "currentColor",
    "stroke-opacity": "0.25"
  });
  chart.append(axis);

  rows.forEach((item, index) => {
    const value = Number(item[key]) || 0;
    const barHeight = (value / safeMax) * plotHeight;
    const x = padLeft + index * step + (step - barWidth) / 2;
    const y = baseY - barHeight;

    const rect = svgElement("rect", {
      x,
      y,
      width: barWidth,
      height: barHeight,
      rx: 6
    });

    const valueLabel = svgElement(
      "text",
      {
        x: x + barWidth / 2,
        y: y - 8,
        "text-anchor": "middle"
      },
      String(value)
    );

    const monthLabel = svgElement(
      "text",
      {
        x: x + barWidth / 2,
        y: baseY + 20,
        "text-anchor": "middle"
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
  const totalValue = values.reduce((acc, n) => acc + n, 0);
  const maxValue = values.length ? Math.max(...values) : 0;

  sum.textContent = new Intl.NumberFormat("ru-RU").format(totalValue);
  max.textContent = new Intl.NumberFormat("ru-RU").format(maxValue);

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


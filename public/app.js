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

  const vb = chart.viewBox.baseVal;
  const width = vb && vb.width ? vb.width : 600;
  const height = vb && vb.height ? vb.height : 260;

  const padLeft = 24;
  const padRight = 24;
  const padTop = 30;
  const padBottom = 32;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const baseY = height - padBottom;

  // TODO 1: получите максимальное значение rows по ключу key.
  const maxVal = Math.max(...rows.map((item) => Number(item[key]) || 0), 1);

  // TODO 2: определите ширину столбца и масштаб по высоте.
  const step = plotWidth / rows.length;
  const barWidth = Math.max(12, step * 0.6);
  const scale = plotHeight / maxVal;

  // Ось X
  const axisX = svgElement("line", {
    x1: padLeft,
    y1: baseY,
    x2: width - padRight,
    y2: baseY,
    stroke: "#cbd5e1",
    "stroke-width": 2,
  });
  chart.append(axisX);

  // TODO 3 & 4: в цикле создайте <rect> и <text> и добавьте в chart.
  rows.forEach((item, index) => {
    const val = Number(item[key]) || 0;
    const barHeight = val * scale;
    const x = padLeft + index * step + (step - barWidth) / 2;
    const y = baseY - barHeight;
    const centerX = x + barWidth / 2;

    const rect = svgElement("rect", {
      x,
      y,
      width: barWidth,
      height: barHeight,
      rx: 6,
      fill: "#6555e8",
    });

    const valLabel = svgElement(
      "text",
      {
        x: centerX,
        y: y - 6,
        "text-anchor": "middle",
        "font-size": "12",
        fill: "#18223d",
      },
      val
    );

    const monthLabel = svgElement(
      "text",
      {
        x: centerX,
        y: baseY + 18,
        "text-anchor": "middle",
        "font-size": "12",
        fill: "#6d7892",
      },
      item.month
    );

    chart.append(rect, valLabel, monthLabel);
  });
}

function updateDashboard() {
  const key = metric.value;

  // TODO 5: вызовите drawChart(key) и renderTable(key).
  drawChart(key);
  renderTable(key);

  // TODO 6: вычислите сумму и максимум, обновите sum, max, metricHeader.
  const values = rows.map((item) => Number(item[key]) || 0);
  const totalSum = values.reduce((acc, v) => acc + v, 0);
  const maxVal = values.length ? Math.max(...values) : 0;

  sum.textContent = new Intl.NumberFormat("ru-RU").format(totalSum);
  max.textContent = new Intl.NumberFormat("ru-RU").format(maxVal);
  metricHeader.textContent =
    metric.options[metric.selectedIndex]?.textContent || key;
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
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}

// TODO 8: подпишитесь на изменение metric и на кнопку reload.
metric.addEventListener("change", updateDashboard);
if (reload) {
  reload.addEventListener("click", loadMetrics);
}

loadMetrics();
